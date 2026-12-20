import { NextRequest, NextResponse } from "next/server";
import { validateRequest } from "@/lib/auth";
import { prisma } from "@aiql/db";
import { buildAuditPdf, type AuditFindingInput } from "@/lib/audit-report-pdf";
import { computeLedger } from "@/lib/investigations/ledger";
import { findLatestPeriodRunId } from "../../_lib/current-run";

// GET /api/v1/investigations/report/export?runId=&connectionId=
// Renders one investigation run as the client-facing "Financial Health Check"
// PDF — the deliverable a CA forwards after a run. Which run, mirroring
// /api/v1/investigations/report so the PDF is always the report on screen:
//   ?runId=        — that exact run (the page passes the run it is showing).
//   ?connectionId= — the CURRENT run for the client's latest MONTH.
//   (neither)      — the most recently started CURRENT run for the org.

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

function periodLabel(mmYyyy: string): string {
  const m = mmYyyy.match(/^(\d{1,2})-(\d{4})$/);
  if (!m) return mmYyyy;
  const mi = parseInt(m[1], 10) - 1;
  return `${MONTHS[mi] ?? m[1]} ${m[2]}`;
}

// Mirrors audit-report-pdf.ts's rs() — pdfkit's built-in Helvetica can't
// render the ₹ glyph, so the PDF (and this sentence, which feeds it) uses
// "Rs " everywhere for a clean, tofu-free render in every viewer.
function rsLabel(n: number): string {
  if (n === 0) return "Rs 0";
  return "Rs " + Math.round(n).toLocaleString("en-IN");
}

function safeParse<T>(json: string | null | undefined, fallback: T): T {
  if (!json) return fallback;
  try { return JSON.parse(json) as T; } catch { return fallback; }
}

export async function GET(req: NextRequest) {
  const { user } = await validateRequest();
  if (!user) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const params       = new URL(req.url).searchParams;
  const runId        = params.get("runId");
  const connectionId = params.get("connectionId");

  // Resolve which run to render. Every path is scoped to user.orgId, so a
  // run or connection belonging to another org 404s.
  let targetRunId: string | null = runId;
  if (!runId && connectionId) {
    const owned = await prisma.erpConnection.findFirst({
      where:  { id: connectionId, orgId: user.orgId },
      select: { id: true },
    });
    if (!owned) return NextResponse.json({ error: "Connection not found" }, { status: 404 });
    targetRunId = await findLatestPeriodRunId(user.orgId, connectionId);
    if (!targetRunId) return NextResponse.json({ error: "No investigation has been run yet." }, { status: 404 });
  }

  const [run, org] = await Promise.all([
    targetRunId
      ? prisma.investigationRun.findFirst({
          where:   { id: targetRunId, orgId: user.orgId },
          include: { findings: { orderBy: { createdAt: "asc" } } },
        })
      : prisma.investigationRun.findFirst({
          where:   { orgId: user.orgId, status: "CURRENT" },
          orderBy: { startedAt: "desc" },
          include: { findings: { orderBy: { createdAt: "asc" } } },
        }),
    prisma.organisation.findUnique({
      where:  { id: user.orgId },
      select: { name: true, reportBrandName: true, reportBrandContact: true },
    }),
  ]);

  if (!run) {
    return NextResponse.json(
      { error: runId ? "Run not found" : "No investigation has been run yet." },
      { status: 404 },
    );
  }

  // "Prepared for" is the CLIENT (the connection's book), not the firm — the
  // firm is the preparer. An org-wide legacy run has no connection; the line
  // is simply omitted then.
  const client = run.connectionId
    ? await prisma.erpConnection.findUnique({ where: { id: run.connectionId }, select: { displayName: true } })
    : null;

  // The resolved-value ledger sentence — only once there's something to show
  // (a client's very first run has nothing resolved yet, so the sentence
  // would read as a hollow claim).
  const ledger = await computeLedger(user.orgId, { connectionId: run.connectionId });
  const ledgerNote = ledger.resolvedTotalRs > 0 && ledger.firstRunAt
    ? `Since ${ledger.firstRunAt.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}, AcctQAI has identified ${rsLabel(ledger.foundTotalRs)} for this client, of which ${rsLabel(ledger.resolvedTotalRs)} no longer appears.`
    : undefined;

  const severityOrder: Record<string, number> = { critical: 0, warning: 1, opportunity: 2, info: 3 };

  const findings: AuditFindingInput[] = run.findings
    .map((f) => {
      const rec = safeParse<{ action?: string } | null>(f.recommendationJson, null);
      const evidence = safeParse<Array<{ rows?: unknown[] }>>(f.evidenceJson, []);
      const verify = safeParse<string[]>(f.verificationJson, []);
      const evidenceRows = evidence.reduce((n, e) => n + (Array.isArray(e.rows) ? e.rows.length : 0), 0);
      return {
        code:         f.code,
        severity:     f.severity,
        category:     f.category,
        title:        f.title,
        impactRs:     f.impactRs,
        conclusion:   f.conclusion,
        action:       rec?.action,
        evidenceRows,
        verifyFirst:  verify[0],
        // Cross-run memory: a carried finding shows how long it has been open.
        openSince:
          f.changeStatus === "carried" && f.firstSeenPeriod && f.firstSeenPeriod !== run.period
            ? periodLabel(f.firstSeenPeriod)
            : undefined,
      };
    })
    .sort((a, b) => (severityOrder[a.severity] ?? 9) - (severityOrder[b.severity] ?? 9) || (b.impactRs ?? 0) - (a.impactRs ?? 0));

  const totalAtRiskRs = findings
    .filter((f) => f.severity !== "opportunity")
    .reduce((s, f) => s + (f.impactRs && f.impactRs > 0 ? f.impactRs : 0), 0);
  const totalOpportunityRs = findings
    .filter((f) => f.severity === "opportunity")
    .reduce((s, f) => s + (f.impactRs && f.impactRs > 0 ? f.impactRs : 0), 0);

  const board = safeParse<{ narratedSummary?: string } | null>(run.boardBriefJson, null);
  const summary = board?.narratedSummary || run.executiveSummary ||
    `For ${periodLabel(run.period)}: ${findings.length} finding${findings.length === 1 ? "" : "s"} identified across your books.`;

  const pdf = await buildAuditPdf({
    preparedBy:         org?.reportBrandName || org?.name || "AcctQAI",
    preparedByContact:  org?.reportBrandContact || undefined,
    preparedFor:        client?.displayName || undefined,
    periodLabel:        periodLabel(run.period),
    healthScore:        run.healthScore ?? 0,
    totalAtRiskRs,
    totalOpportunityRs,
    summary,
    ledgerNote,
    findings,
    generatedOn:        new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }),
  });

  const filename = `AcctQAI-Health-Check-${run.period}.pdf`;
  return new NextResponse(pdf as unknown as BodyInit, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
