// ─── Business Context Resolver (web side) ────────────────────────────────────
//
// Builds the immutable BusinessContext the pure engine runs against (Principles
// 1, 2, 3, 4). It scans the org's data sources, maps real document types to
// capabilities, picks the right tables for the period, and wires memoizing
// accessors backed by Prisma + the pure doc-parsers. The engine never sees
// Prisma — only the resolved context.

import { formatPeriodShort } from "./periods";
import { prisma } from "@aiql/db";
import { parseGstr2B, type Gstr2BRow } from "@aiql/doc-parsers";
import {
  Capability,
  type BusinessContext,
  type InvestigationPeriod,
  type GlAccessor,
  type ItcAccessor,
} from "@aiql/investigation-engine";
import { getDefaultProfile } from "@aiql/investigation-engine";

const STALENESS_DAYS = 45;
const GL_ROW_LIMIT  = 100_000;
const DOC_ROW_LIMIT = 50_000;

// A unified view of an uploaded data source (primary UploadedFile OR a
// supplemental WorkspaceDocument), so the resolver can treat them uniformly.
interface DataSource {
  connectionId: string;
  documentType: string;
  tableName:    string;
  periodStart:  Date | null;
  periodEnd:    Date | null;
  createdAt:    Date;
}

async function gatherDataSources(orgId: string): Promise<DataSource[]> {
  const connections = await prisma.erpConnection.findMany({
    where:   { orgId, status: "ACTIVE" },
    include: { uploadedFile: true, workspaceDocuments: true },
    orderBy: { createdAt: "desc" },
  });

  const sources: DataSource[] = [];
  for (const conn of connections) {
    if (conn.uploadedFile) {
      sources.push({
        connectionId: conn.id,
        documentType: conn.uploadedFile.documentType,
        tableName:    conn.uploadedFile.tableName,
        periodStart:  conn.uploadedFile.periodStart,
        periodEnd:    conn.uploadedFile.periodEnd,
        createdAt:    conn.uploadedFile.createdAt,
      });
    }
    for (const doc of conn.workspaceDocuments) {
      sources.push({
        connectionId: conn.id,
        documentType: doc.documentType,
        tableName:    doc.tableName,
        periodStart:  doc.periodStart,
        periodEnd:    doc.periodEnd,
        createdAt:    doc.createdAt,
      });
    }
  }
  return sources;
}

// ─── Which months a stored document covers ───────────────────────────────────
//
// periodStart / periodEnd are calendar days stored as timestamps, and the
// machine that wrote them is not always the one reading them. A laptop in
// India writes 1 Oct as `new Date(2026, 9, 1)` = 2026-09-30T18:30Z; the upload
// form writes it as 2026-10-01T00:00Z; a server in UTC then reads both. So the
// reader's own timezone must play no part here (no local getters, no bounds
// built with `new Date(y, m, d)`), and a bound can still be a day out.
//
// Two rules, both in whole-day numbers:
//   1. A stored bound is read as the calendar day whose UTC midnight is
//      nearest. That is the right day for a midnight written anywhere within
//      12 hours of UTC, India included.
//   2. One day at the edge of a range is not trusted. A document covers a
//      month only when at least two of that month's days are in its range, so
//      a range that is a day out (30 Sep to 30 Oct for October) still belongs
//      to October and never to September. A range of one or two days has no
//      spare day to give, so any overlap counts for it.

const MS_PER_DAY = 86_400_000;

function storedDay(d: Date): number {
  return Math.round(d.getTime() / MS_PER_DAY);
}

function coversMonth(s: DataSource, year: number, month: number): boolean {
  if (!s.periodStart) return false;
  const first = storedDay(s.periodStart);
  const last  = Math.max(first, storedDay(s.periodEnd ?? s.periodStart));
  const lo = Date.UTC(year, month - 1, 1) / MS_PER_DAY;
  const hi = Date.UTC(year, month, 0) / MS_PER_DAY; // day 0 of the next month = last day of this one
  const overlap = Math.min(last, hi) - Math.max(first, lo) + 1;
  const needed  = last - first + 1 > 2 ? 2 : 1;
  return overlap >= needed;
}

// The month a run defaults to: the last month the source covers. Taken from
// the end of its period, stepping back one month when the range only touches
// that month by a single day (an end bound that came out a day late).
function latestMonth(s: DataSource): { year: number; month: number } | null {
  const ref = s.periodEnd ?? s.periodStart;
  if (!ref) return null;
  const d = new Date(storedDay(ref) * MS_PER_DAY);
  let year = d.getUTCFullYear(), month = d.getUTCMonth() + 1;
  if (s.periodStart && !coversMonth(s, year, month)) {
    month -= 1;
    if (month < 1) { month = 12; year -= 1; }
  }
  return { year, month };
}

// Pick the best source for a document type: prefer one whose period covers the
// requested month; otherwise the most recently uploaded (sources are already
// sorted newest-first within each connection, but workspace docs interleave, so
// sort explicitly).
function pickSource(
  sources: DataSource[],
  documentType: string,
  period: { year: number; month: number } | null,
): DataSource | null {
  const candidates = sources
    .filter((s) => s.documentType === documentType)
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  if (candidates.length === 0) return null;

  if (period) {
    const covering = candidates.find((s) => coversMonth(s, period.year, period.month));
    if (covering) return covering;
  }
  return candidates[0];
}

/**
 * GSTR-2B sources covering the given month, across the WHOLE org — there is
 * no per-client link between a GL connection and its GSTR-2B connection yet,
 * so this can return 0 (nothing uploaded), 1 (safe, unambiguous) or 2+
 * (unsafe: two different clients' filings both cover this month and there is
 * no way to tell which belongs to the client being investigated). Callers
 * decide what "2+" means for their use case — the current period throws
 * (AmbiguousItcSourceError, a whole run is at stake); trailing-period history
 * just skips the month (a softer signal, degrading is fine).
 */
function itcSourcesForPeriod(sources: DataSource[], year: number, month: number): DataSource[] {
  return sources.filter((s) => s.documentType === "GSTR_2B" && coversMonth(s, year, month));
}

/**
 * The GSTR-2B to use for one client and month. A 2B attached to the client's
 * own book (a WorkspaceDocument on its GL connection) IS the explicit link the
 * org-wide search lacks, so it wins outright; re-uploads for the same month
 * resolve to the newest. Without one, only standalone 2B connections (holding
 * no GL book) are considered, never a document attached to another client's
 * book, and two or more of those is still ambiguous.
 */
function itcSourceForClient(
  sources:  DataSource[],
  year:     number,
  month:    number,
  clientId: string | undefined,
): { source: DataSource | null; ambiguous: string[] | null } {
  const all = itcSourcesForPeriod(sources, year, month);
  if (!clientId) {
    return all.length > 1 ? { source: null, ambiguous: all.map((s) => s.connectionId) } : { source: all[0] ?? null, ambiguous: null };
  }
  const own = all.filter((s) => s.connectionId === clientId);
  if (own.length > 0) {
    return { source: own.reduce((a, b) => (b.createdAt > a.createdAt ? b : a)), ambiguous: null };
  }
  const glBooks = new Set(sources.filter((s) => s.documentType === "GL").map((s) => s.connectionId));
  const standalone = all.filter((s) => !glBooks.has(s.connectionId));
  return standalone.length > 1
    ? { source: null, ambiguous: standalone.map((s) => s.connectionId) }
    : { source: standalone[0] ?? null, ambiguous: null };
}

// start / end are calendar days (first and last of the month, the last one
// included in full). The engine reads them with calendarDay(), so the same
// rows fall in the month whatever timezone this process runs in.
function toPeriod(year: number, month: number): InvestigationPeriod {
  const start = new Date(year, month - 1, 1);
  const end   = new Date(year, month, 0);
  const label = `${String(month).padStart(2, "0")}-${year}`;
  return { month, year, label, start, end };
}

function makeMemo<T>(loader: () => Promise<T>): () => Promise<T> {
  let cached: Promise<T> | null = null;
  return () => (cached ??= loader());
}

export interface ResolveParams {
  orgId:  string;
  // Which client book (GL connection) to investigate. Omit only for the
  // legacy single-business path — it then falls back to "the org's latest GL
  // connection", exactly as before practice mode. Never guessed when supplied.
  connectionId?: string;
  // Optional explicit period; if omitted, derived from the chosen GL source.
  year?:  number;
  month?: number;
}

/**
 * Thrown instead of silently pairing the wrong client's data. GL and GSTR-2B
 * uploads are always separate ErpConnection rows (every upload creates a new
 * one — see confirm-upload route), linked only by period overlap. That is
 * safe while an org has at most one GL connection, but once a firm has
 * multiple clients' GL books under one org, more than one GSTR-2B candidate
 * can cover the same period and there is currently no explicit link telling
 * the resolver which one belongs to which client. Guessing here would produce
 * a confidently wrong report attributed to the wrong business — worse than no
 * report at all — so this throws and the caller must resolve the ambiguity
 * (e.g. archive the stale connection) until explicit GL<->2B linking ships.
 */
export class AmbiguousItcSourceError extends Error {
  readonly candidateConnectionIds: string[];
  constructor(period: string, candidateConnectionIds: string[]) {
    super(
      `Multiple GSTR-2B files cover ${formatPeriodShort(period)} and AcctQAI cannot tell which client ` +
      `each one belongs to. Attach each month's GSTR-2B to its client, or remove the extra file, ` +
      `then run again.`
    );
    this.name = "AmbiguousItcSourceError";
    this.candidateConnectionIds = candidateConnectionIds; // for logs, not for the customer
  }
}

export async function buildBusinessContext(params: ResolveParams): Promise<BusinessContext> {
  const { orgId } = params;
  const sources = await gatherDataSources(orgId);

  // Pick the GL source: the requested client, or (legacy path) the org's most
  // recent GL of any client.
  const glSource = params.connectionId
    ? sources.find((s) => s.documentType === "GL" && s.connectionId === params.connectionId) ?? null
    : pickSource(sources, "GL", null);

  if (params.connectionId && !glSource) {
    throw new Error(`No GL upload found for connection ${params.connectionId}.`);
  }

  // Determine the period: explicit, else the chosen GL source's period, else now.
  let year  = params.year;
  let month = params.month;
  if ((!year || !month)) {
    const latest = glSource ? latestMonth(glSource) : null;
    if (latest) { year = latest.year; month = latest.month; }
    else { const now = new Date(); year = now.getFullYear(); month = now.getMonth() + 1; }
  }
  const period = toPeriod(year!, month!);

  // GSTR-2B: candidates covering this period, across the WHOLE org (there is
  // no per-client link yet — see AmbiguousItcSourceError above). Zero is
  // fine (no ITC capability); exactly one is safe and matches today's
  // single-business behaviour; two or more is unsafe to guess between.
  const picked = itcSourceForClient(sources, year!, month!, params.connectionId);
  if (picked.ambiguous) {
    throw new AmbiguousItcSourceError(period.label, picked.ambiguous);
  }
  // Zero period-covering candidates: only the legacy (no explicit client)
  // path falls back to "most recent GSTR-2B of any period" — safe there
  // because a single-business org has nothing else it could be. Once a
  // client is explicitly selected, reaching for some OTHER client's stale
  // 2B data would be silently wrong, so this run simply has no ITC
  // capability for the period instead of guessing.
  const itcSource = picked.source
    ?? (params.connectionId ? null : pickSource(sources, "GSTR_2B", { year: year!, month: month! }));

  const capabilities = new Set<Capability>();
  if (glSource)  capabilities.add(Capability.GENERAL_LEDGER);
  if (itcSource) capabilities.add(Capability.INPUT_TAX_CREDIT);

  const hasVendorHistory = glSource
    ? (await prisma.vendorComplianceRecord.count({ where: { connectionId: glSource.connectionId } })) > 0
    : false;
  if (hasVendorHistory) capabilities.add(Capability.VENDOR_COMPLIANCE_HISTORY);

  // ── Accessors (memoized — snapshot isolation, Principle 4) ──
  const gl: GlAccessor | null = glSource ? {
    getRawRows: makeMemo(() =>
      prisma.$queryRawUnsafe<Record<string, unknown>[]>(
        `SELECT * FROM "${glSource.tableName}" ORDER BY ctid LIMIT ${GL_ROW_LIMIT}`,
      ),
    ),
    getConnectionId: () => glSource.connectionId,
    getPeriodStart:  () => glSource.periodStart,
    getPeriodEnd:    () => glSource.periodEnd,
  } : null;

  const trailingRowsCache = new Map<number, Promise<Gstr2BRow[]>>();

  const itc: ItcAccessor | null = itcSource ? {
    getRows: makeMemo(async () => {
      const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
        `SELECT * FROM "${itcSource.tableName}" ORDER BY ctid LIMIT ${DOC_ROW_LIMIT}`,
      );
      return parseGstr2B(rows);
    }),
    getConnectionId: () => itcSource.connectionId,

    // Up to `periods` prior months' GSTR-2B, oldest first, excluding the
    // current period. Only months with an UNAMBIGUOUS source (see
    // itcSourcesForPeriod) are included — an ambiguous month (two clients'
    // filings both covering it) is silently skipped rather than guessed,
    // exactly like the current-period resolution above but non-fatal, since
    // this only feeds an optional secondary signal (filing-pattern
    // intelligence), not the investigation's core capability check.
    getTrailingRows: (periods: number) => {
      const cached = trailingRowsCache.get(periods);
      if (cached) return cached;

      const promise = (async () => {
        const monthSources: DataSource[] = [];
        let y = year!, m = month!;
        for (let i = 0; i < periods; i++) {
          m -= 1;
          if (m < 1) { m = 12; y -= 1; }
          const prior = itcSourceForClient(sources, y, m, params.connectionId);
          if (prior.source) monthSources.push(prior.source);
          // Nothing uploaded for that month: skip.
          // Ambiguous across clients: skip rather than guess.
        }
        monthSources.reverse(); // oldest first

        const allRows: Gstr2BRow[] = [];
        for (const src of monthSources) {
          const rows = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(
            `SELECT * FROM "${src.tableName}" ORDER BY ctid LIMIT ${DOC_ROW_LIMIT}`,
          );
          allRows.push(...parseGstr2B(rows));
        }
        return allRows;
      })();

      trailingRowsCache.set(periods, promise);
      return promise;
    },
  } : null;

  // Staleness: based on the freshest relevant data source.
  const dataAsOf = [glSource, itcSource]
    .filter((s): s is DataSource => Boolean(s))
    .map((s) => s.createdAt)
    .sort((a, b) => b.getTime() - a.getTime())[0] ?? null;
  const isStale = dataAsOf
    ? (Date.now() - dataAsOf.getTime()) / 86_400_000 > STALENESS_DAYS
    : false;

  const snapshotId = `CTX-${period.label}-${Date.now().toString(36)}`;

  return Object.freeze({
    organizationId: orgId,
    // Reflects whichever client book this run actually investigated —
    // explicitly chosen, or (legacy path) whatever the org's latest GL
    // resolved to. Null only when there is no GL at all.
    connectionId: glSource?.connectionId ?? null,
    period,
    snapshotId,
    resolvedAt: new Date(),
    profileId:  getDefaultProfile().id,
    isStale,
    dataAsOf,
    capabilities,
    gl,
    itc,
    vendorCompliance: null, // wired when the vendor-risk investigation ships
  });
}
