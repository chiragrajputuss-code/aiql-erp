// ─── Period helpers (pure: no DB, no network) ────────────────────────────────
//
// A run's period is stored as "MM-YYYY" (see context-resolver's toPeriod).
// That string does not sort by time ("08-2026" > "10-2025" as text), and the
// order runs were CREATED in stopped matching the order of the months they
// cover once a CA could pick which month to run. Every "which run is the
// latest?" decision goes through here so the investigations page, the
// Practice overview and the diff baseline in persist.ts all agree.
//
// Safe to import from client components.

export interface YearMonth {
  year:  number;
  month: number; // 1-12
}

const SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Guard against a ledger with nonsense dates producing a huge month list.
const MAX_LEDGER_MONTHS = 120;

/** "08-2026" -> { year: 2026, month: 8 }. Null for anything else. */
export function parsePeriodLabel(label: string | null | undefined): YearMonth | null {
  const m = (label ?? "").match(/^(\d{1,2})-(\d{4})$/);
  if (!m) return null;
  const month = parseInt(m[1], 10);
  const year  = parseInt(m[2], 10);
  if (month < 1 || month > 12) return null;
  return { year, month };
}

/** { year: 2026, month: 8 } -> "08-2026" — the stored form. */
export function toPeriodLabel(ym: YearMonth): string {
  return `${String(ym.month).padStart(2, "0")}-${ym.year}`;
}

/** A number that sorts months by time. Unreadable labels sort before every real month. */
export function monthOrder(ym: YearMonth): number {
  return ym.year * 12 + (ym.month - 1);
}

export function periodOrder(label: string | null | undefined): number {
  const ym = parsePeriodLabel(label);
  return ym ? monthOrder(ym) : -1;
}

/** { year: 2026, month: 8 } -> "Aug 2026". */
export function formatMonthShort(ym: YearMonth): string {
  return `${SHORT_MONTHS[ym.month - 1] ?? ym.month} ${ym.year}`;
}

/** "08-2026" -> "Aug 2026". Anything unreadable is returned unchanged. */
export function formatPeriodShort(label: string | null | undefined): string {
  const ym = parsePeriodLabel(label);
  return ym ? formatMonthShort(ym) : (label ?? "");
}

const MS_PER_DAY = 86_400_000;

// A stored period bound is a calendar day kept as a timestamp, and the
// machine that wrote it is not always the one reading it (the upload form
// writes 1 Oct as 2026-10-01T00:00Z; a laptop in India can write it as
// 2026-09-30T18:30Z). Read it as the calendar day whose UTC midnight is
// nearest, never with local getters.
function storedDay(d: Date): number {
  return Math.round(d.getTime() / MS_PER_DAY);
}

/**
 * The months a ledger covers, newest first, from its stored periodStart and
 * periodEnd. The first entry is the month a run defaults to.
 *
 * This follows the same two rules context-resolver.ts uses to decide which
 * months a document covers (coversMonth / latestMonth there), so the months
 * offered to the user are the months the resolver agrees the ledger has:
 *   1. A bound is read as the nearest UTC calendar day (storedDay above).
 *   2. One day at the edge of a range is not trusted: a month counts only
 *      when at least two of its days are in the range, so a range that is a
 *      day out (30 Sep to 30 Oct for October) is October alone. A range of
 *      one or two days has no spare day to give, so any overlap counts.
 *
 * With only one bound known the ledger covers that single month. Empty when
 * neither is known or a date is invalid.
 */
export function ledgerMonths(periodStart: Date | null | undefined, periodEnd: Date | null | undefined): YearMonth[] {
  const a = periodStart ?? periodEnd ?? null;
  const b = periodEnd ?? periodStart ?? null;
  if (!a || !b) return [];

  const dayA = storedDay(a);
  const dayB = storedDay(b);
  if (!Number.isFinite(dayA) || !Number.isFinite(dayB)) return [];

  const first  = Math.min(dayA, dayB);
  const last   = Math.max(dayA, dayB);
  const needed = last - first + 1 > 2 ? 2 : 1;

  const monthOf = (day: number): YearMonth => {
    const d = new Date(day * MS_PER_DAY);
    return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1 };
  };
  const newest = monthOrder(monthOf(last));
  const oldest = monthOrder(monthOf(first));

  const months: YearMonth[] = [];
  for (let n = newest; n >= oldest && months.length < MAX_LEDGER_MONTHS; n--) {
    const year  = Math.floor(n / 12);
    const month = (n % 12) + 1;
    const lo = Date.UTC(year, month - 1, 1) / MS_PER_DAY;
    const hi = Date.UTC(year, month, 0) / MS_PER_DAY; // day 0 of the next month = last day of this one
    const daysInRange = Math.min(last, hi) - Math.max(first, lo) + 1;
    if (daysInRange >= needed) months.push({ year, month });
  }
  return months;
}

interface PeriodRun {
  period:    string;
  startedAt: Date;
}

function newerOf<T extends PeriodRun>(a: T, b: T): T {
  const byPeriod = periodOrder(b.period) - periodOrder(a.period);
  if (byPeriod !== 0) return byPeriod > 0 ? b : a;
  return b.startedAt.getTime() > a.startedAt.getTime() ? b : a;
}

/**
 * The run for the latest MONTH, not the run created most recently. Running
 * August after October must not make August the client's "current state".
 * Two runs for the same month (should not happen among CURRENT runs) fall
 * back to the one started later.
 */
export function pickLatestPeriodRun<T extends PeriodRun>(runs: T[]): T | null {
  return runs.reduce<T | null>((best, r) => (best ? newerOf(best, r) : r), null);
}

/**
 * The run a new run for `period` should be compared against: the latest month
 * that is not after `period`. A re-run of the same month compares against
 * that month's previous run; a first run of a month compares against the
 * month before it; a later month's run is never used as the baseline for an
 * earlier one (October's open findings are not "resolved" because they are
 * absent from August). If `period` is unreadable, falls back to the run
 * started most recently.
 */
export function pickBaselineRun<T extends PeriodRun>(runs: T[], period: string): T | null {
  const target = periodOrder(period);
  if (target < 0) {
    return runs.reduce<T | null>(
      (best, r) => (best && best.startedAt.getTime() >= r.startedAt.getTime() ? best : r),
      null,
    );
  }
  return pickLatestPeriodRun(runs.filter((r) => periodOrder(r.period) <= target));
}
