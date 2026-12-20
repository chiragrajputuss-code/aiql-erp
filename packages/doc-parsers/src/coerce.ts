// ─── Robust value coercion for real-world Indian accounting exports ──────────
//
// Tally, Busy and the GSTN portal produce messy values that naive
// `Number(...)` / `new Date(...)` mis-handle — often SILENTLY and WRONGLY:
//   - "₹1,05,020.00"   → NaN            (currency symbol / Indian grouping)
//   - "1,05,020 Dr"    → NaN            (Tally Dr/Cr suffix)
//   - "(5,000)"        → NaN            (accounting negative)
//   - "07/05/2026"     → US 5 Jul       (day-first read as month-first)
//   - "1-Apr-2026"     → wrong / a day off (Tally's default date format + TZ)
//
// These helpers parse the way an Indian accountant means them. Used by every
// parser so the whole pipeline shares one correct interpretation.

/** Parse a rupee amount from any real-world export string. Returns 0 if unusable. */
export function parseNum(v: unknown): number {
  if (v === null || v === undefined) return 0;
  if (typeof v === "number") return isFinite(v) ? v : 0;
  let s = String(v).trim();
  if (!s) return 0;

  // Accounting negative: (5,000) → -5000
  let neg = false;
  if (/^\(.*\)$/.test(s)) { neg = true; s = s.slice(1, -1); }
  // A leading minus also means negative.
  if (/^-/.test(s.replace(/[₹rs.\s]/gi, ""))) neg = true;

  // Strip everything that isn't a digit or decimal point. This removes ₹, "Rs",
  // commas (Indian grouping), spaces, NBSP, and Dr/Cr suffixes in one pass.
  s = s.replace(/[^0-9.]/g, "");
  if (s === "" || s === ".") return 0;
  // Guard against multiple dots (e.g. "1.05.020") → treat as unusable.
  if ((s.match(/\./g) || []).length > 1) return 0;

  const n = Number(s);
  if (isNaN(n)) return 0;
  return neg ? -Math.abs(n) : n;
}

const MONTHS: Record<string, number> = {
  jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
  jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11,
};

// ─── Calendar dates ──────────────────────────────────────────────────────────
//
// A ledger or invoice date is a calendar day, not an instant. JavaScript only
// has instants, and the same day reaches this pipeline in two shapes:
//   - built in local time: `new Date(2026, 9, 31)`, which is what ymd() below
//     returns for every date string;
//   - at 00:00 UTC: a Postgres DATE column read through Prisma, or
//     `new Date("2026-10-31")`.
// Read the second shape with local getters and it is a day early anywhere west
// of UTC. Compare it with a period end built in local time and it falls hours
// after the last day anywhere east of UTC (05:30 in India), so the last day of
// every month drops out of the month.
//
// One rule decides which day a Date means, and everything that compares dates
// goes through it: a Date at exactly 00:00:00.000 UTC is a date-only value and
// its day is the UTC one; any other Date was built in local time and its day
// is the local one. The two shapes cannot be confused: local midnight is UTC
// midnight only where the offset is zero, and there both readings agree.

const MS_PER_DAY = 86_400_000;

export interface CalendarDate {
  year:  number;
  month: number; // 1–12
  day:   number; // 1–31
}

/** The calendar day a Date stands for, whatever the process timezone. */
export function calendarDate(d: Date): CalendarDate {
  return d.getTime() % MS_PER_DAY === 0
    ? { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() }
    : { year: d.getFullYear(),    month: d.getMonth() + 1,    day: d.getDate() };
}

/** Whole days from 1 Jan 1970 to the given calendar day. */
export function dayNumber(year: number, month: number, day: number): number {
  return Date.UTC(year, month - 1, day) / MS_PER_DAY;
}

/**
 * Day number of the calendar day a Date stands for. Compare and subtract
 * these, never getTime(): they do not move with the timezone, and a daylight
 * saving change cannot make 30 days come out as 30 days and one hour.
 */
export function calendarDay(d: Date): number {
  const c = calendarDate(d);
  return dayNumber(c.year, c.month, c.day);
}

/** Build a date-only value at local midnight (no timezone shift). */
function ymd(y: number, mZero: number, d: number): Date | null {
  if (mZero < 0 || mZero > 11 || d < 1 || d > 31 || y < 1900 || y > 3000) return null;
  const dt = new Date(y, mZero, d);
  // Reject rollovers like 31 Feb → 3 Mar.
  if (dt.getFullYear() !== y || dt.getMonth() !== mZero || dt.getDate() !== d) return null;
  return dt;
}

/**
 * Parse a date the way Indian exports write them — DAY-FIRST, and including
 * Tally's "d-Mon-yyyy" format. Never falls back to `new Date(string)`, whose
 * locale/timezone behaviour is the source of the silent bugs above.
 */
export function parseIndianDate(v: unknown): Date | null {
  if (v === null || v === undefined) return null;
  if (v instanceof Date) {
    if (isNaN(v.getTime())) return null;
    // Same shape as a parsed string: local midnight of the calendar day. A
    // database DATE arrives at 00:00 UTC and is moved to its own day here, so
    // getDate()/getMonth() downstream read the right day in every timezone.
    const c = calendarDate(v);
    return new Date(c.year, c.month - 1, c.day);
  }
  const s = String(v).trim();
  if (!s) return null;

  // ISO: yyyy-mm-dd (what our own canonical DB storage produces)
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T\s]|$)/);
  if (m) return ymd(+m[1], +m[2] - 1, +m[3]);

  // Tally alphabetic: d-Mon-yyyy / d Mon yy / d/Mon/yyyy
  m = s.match(/^(\d{1,2})[-/ ]([A-Za-z]{3,9})[-/ ](\d{2,4})$/);
  if (m) {
    const mm = MONTHS[m[2].toLowerCase().slice(0, 3)];
    if (mm === undefined) return null;
    let y = +m[3];
    if (y < 100) y += 2000;
    return ymd(y, mm, +m[1]);
  }

  // Numeric day-first: dd/mm/yyyy or dd-mm-yyyy (Indian convention)
  m = s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{2,4})$/);
  if (m) {
    let y = +m[3];
    if (y < 100) y += 2000;
    return ymd(y, +m[2] - 1, +m[1]);
  }

  return null;
}
