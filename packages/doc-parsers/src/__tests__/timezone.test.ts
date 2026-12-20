// Timezone independence.
//
// A ledger date is a calendar day. The same books must reconcile the same way
// on a laptop in India, a server in UTC and a server in California, whether a
// date arrives as text from a file or as a Date from a Postgres DATE column
// (which is midnight UTC, not local midnight). All data here is synthetic.

import { describe, it, expect, afterAll } from "vitest";
import { parseIndianDate, calendarDate, calendarDay, dayNumber } from "../coerce";
import { reconcileGlGstr2B } from "../reconciliation/gl-gstr2b";
import { buildFilingProfiles, lookupProfile } from "../gstr-2b/filing-behaviour";
import type { Gstr2BRow } from "../types";

// janOffset = getTimezoneOffset() in January, used to prove the zone switch
// took effect (otherwise every zone would silently run as the machine's own).
const ZONES = [
  { tz: "UTC",                 janOffset: 0 },
  { tz: "Asia/Kolkata",        janOffset: -330 },
  { tz: "America/Los_Angeles", janOffset: 480 },
  { tz: "Pacific/Auckland",    janOffset: -780 },
];

const ORIGINAL_TZ = process.env.TZ;
afterAll(() => {
  if (ORIGINAL_TZ === undefined) delete process.env.TZ;
  else process.env.TZ = ORIGINAL_TZ;
});

function inZone<T>(zone: { tz: string; janOffset: number }, fn: () => T): T {
  process.env.TZ = zone.tz;
  expect(new Date(2026, 0, 15).getTimezoneOffset()).toBe(zone.janOffset);
  return fn();
}

// One calendar day in every shape it reaches the pipeline in.
type Shape = "iso text" | "dd/mm/yyyy text" | "Tally text" | "database DATE" | "local Date" | "local Date with a time";
const SHAPES: Shape[] = ["iso text", "dd/mm/yyyy text", "Tally text", "database DATE", "local Date", "local Date with a time"];
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const two = (n: number) => String(n).padStart(2, "0");

function day(shape: Shape, y: number, m: number, d: number): unknown {
  switch (shape) {
    case "iso text":               return `${y}-${two(m)}-${two(d)}`;
    case "dd/mm/yyyy text":        return `${two(d)}/${two(m)}/${y}`;
    case "Tally text":             return `${d}-${MON[m - 1]}-${y}`;
    case "database DATE":          return new Date(Date.UTC(y, m - 1, d));
    case "local Date":             return new Date(y, m - 1, d);
    case "local Date with a time": return new Date(y, m - 1, d, 17, 45, 12);
  }
}

// A numeric column the way the database driver hands it over: not a number,
// an object that prints as one.
const numeric = (n: number) => ({ toString: () => n.toFixed(4) });

function purchase(date: unknown, ref: string, amount: number): Record<string, unknown> {
  return {
    transaction_date: date,
    account_name:     "Purchases",
    account_group:    "Purchase Accounts",
    voucher_type:     "Purchase",
    description:      "Purchase invoice",
    vendor_name:      "Example Pipes",
    party_name:       null,
    reference_number: ref,
    debit_amount:     numeric(0),
    credit_amount:    numeric(0),
    net_amount:       numeric(amount),
    tax_amount:       numeric(amount * 0.18),
  };
}

function ledger(shape: Shape): Record<string, unknown>[] {
  return [
    purchase(day(shape, 2026, 9, 30),  "SEP-LAST",  10_000),
    purchase(day(shape, 2026, 10, 1),  "OCT-FIRST", 20_000),
    purchase(day(shape, 2026, 10, 15), "OCT-MID",   30_000),
    purchase(day(shape, 2026, 10, 31), "OCT-LAST",  40_000),
    purchase(day(shape, 2026, 11, 1),  "NOV-FIRST", 50_000),
  ];
}

// October 2026, written the three ways callers write a month.
const PERIODS: Record<string, () => { periodStart: Date; periodEnd: Date }> = {
  "local midnights":       () => ({ periodStart: new Date(2026, 9, 1),     periodEnd: new Date(2026, 10, 0) }),
  "UTC midnights":         () => ({ periodStart: new Date("2026-10-01"),   periodEnd: new Date("2026-10-31") }),
  "end of the last day":   () => ({ periodStart: new Date(2026, 9, 1),     periodEnd: new Date(2026, 9, 31, 23, 59, 59, 999) }),
};

describe("calendar day of a Date", () => {
  for (const zone of ZONES) {
    it(`reads a database DATE and a local date as the same day in ${zone.tz}`, () => inZone(zone, () => {
      const want = { year: 2026, month: 10, day: 31 };
      expect(calendarDate(new Date(Date.UTC(2026, 9, 31)))).toEqual(want);
      expect(calendarDate(new Date(2026, 9, 31))).toEqual(want);
      expect(calendarDate(new Date(2026, 9, 31, 23, 59, 59, 999))).toEqual(want);
      expect(calendarDay(new Date(Date.UTC(2026, 9, 31)))).toBe(dayNumber(2026, 10, 31));
      expect(calendarDay(new Date(2026, 9, 31))).toBe(dayNumber(2026, 10, 31));
      // First day of a month, the one a western timezone used to lose.
      expect(calendarDate(new Date(Date.UTC(2026, 9, 1)))).toEqual({ year: 2026, month: 10, day: 1 });
      expect(calendarDate(new Date(2026, 9, 1))).toEqual({ year: 2026, month: 10, day: 1 });
    }));

    it(`parseIndianDate gives the same day for every shape in ${zone.tz}`, () => inZone(zone, () => {
      for (const shape of SHAPES) {
        for (const [m, d] of [[9, 30], [10, 1], [10, 31], [11, 1], [3, 8], [3, 29]] as const) {
          const parsed = parseIndianDate(day(shape, 2026, m, d));
          expect(parsed, `${shape} ${d}/${m}`).not.toBeNull();
          // Local getters are what downstream code reads.
          expect([parsed!.getFullYear(), parsed!.getMonth() + 1, parsed!.getDate()], `${shape} ${d}/${m}`).toEqual([2026, m, d]);
          expect(calendarDay(parsed!)).toBe(dayNumber(2026, m, d));
          // Parsing a parsed date changes nothing.
          expect(calendarDay(parseIndianDate(parsed)!)).toBe(dayNumber(2026, m, d));
        }
      }
    }));
  }

  it("counts days across a daylight saving change as whole days", () => inZone(ZONES[2], () => {
    // Clocks go back in Los Angeles on 1 Nov 2026: 5 Oct to 4 Nov is 30 days
    // and one hour of elapsed time, but 30 calendar days.
    expect(calendarDay(new Date(2026, 10, 4)) - calendarDay(new Date(2026, 9, 5))).toBe(30);
  }));
});

describe("reconcileGlGstr2B picks the same bills for a month in every timezone", () => {
  for (const zone of ZONES) {
    for (const shape of SHAPES) {
      for (const [periodName, period] of Object.entries(PERIODS)) {
        it(`${zone.tz}, dates as ${shape}, period as ${periodName}`, () => inZone(zone, () => {
          const result = reconcileGlGstr2B(ledger(shape), [], "conn-test", period());
          const notIn2B = result.gaps.filter((g) => g.code === "G2BGL-002").map((g) => g.reference).sort();
          // Exactly October: first and last day in, the neighbours out.
          expect(notIn2B).toEqual(["OCTFIRST", "OCTLAST", "OCTMID"]);
          expect(result.glTotal).toBe(90_000);
          expect(result.gaps.filter((g) => g.code === "G2BGL-002").map((g) => g.itcAmount).sort()).toEqual([3_600, 5_400, 7_200]);
        }));
      }
    }
  }
});

function filed(supplier: string, filedOn: Date, period: string | null, invoiceNo: string): Gstr2BRow {
  return {
    supplierGstin: null, supplierName: supplier, invoiceNo, invoiceDate: null,
    invoiceValue: 0, taxableValue: 0, igst: 0, cgst: 0, sgst: 0, cess: 0,
    itcEligible: true, itcEligibleAmount: 0, itcReason: null, supplyType: "B2B",
    hsnCode: null, placeOfSupply: "27",
    supplierFiledDate: filedOn, supplierFiledPeriod: period,
    _rowIndex: 0, _raw: {},
  };
}

describe("supplier filing pattern is the same in every timezone", () => {
  const SHAPES_OF_DATE: Array<[string, (y: number, m: number, d: number) => Date]> = [
    ["database DATE", (y, m, d) => new Date(Date.UTC(y, m - 1, d))],
    ["local Date",    (y, m, d) => new Date(y, m - 1, d)],
  ];

  for (const zone of ZONES) {
    for (const [shapeName, make] of SHAPES_OF_DATE) {
      it(`${zone.tz}, filing dates as ${shapeName}`, () => inZone(zone, () => {
        const profiles = buildFilingProfiles([
          // Filed on the due date itself (the 11th of the next month): on time.
          filed("On The Day Traders", make(2026, 5, 11), "042026", "A-1"),
          filed("On The Day Traders", make(2026, 6, 11), "052026", "A-2"),
          filed("On The Day Traders", make(2026, 7, 11), "062026", "A-3"),
          // Filed one day after it: late.
          filed("Day After Metals", make(2026, 5, 12), "042026", "B-1"),
          filed("Day After Metals", make(2026, 6, 12), "052026", "B-2"),
          filed("Day After Metals", make(2026, 7, 12), "062026", "B-3"),
          // No return period on the row: judged on the day of the month.
          filed("No Period On Time", make(2026, 5, 11), null, "C-1"),
          filed("No Period On Time", make(2026, 6, 11), null, "C-2"),
          filed("No Period Late",    make(2026, 5, 12), null, "D-1"),
          filed("No Period Late",    make(2026, 6, 12), null, "D-2"),
          // First of a month with no period: must stay in its own month, not
          // slide into the previous one and merge two filings into one.
          filed("First Of Month", make(2026, 6, 1), null, "E-1"),
          filed("First Of Month", make(2026, 5, 31), null, "E-2"),
        ]);
        const p = (name: string) => lookupProfile(profiles, null, name)!;
        expect([p("On The Day Traders").pattern, p("On The Day Traders").lateCount, p("On The Day Traders").latestFilingDay]).toEqual(["on_time", 0, 11]);
        expect([p("Day After Metals").pattern, p("Day After Metals").lateCount, p("Day After Metals").latestFilingDay]).toEqual(["habitual_late", 3, 12]);
        expect([p("No Period On Time").pattern, p("No Period On Time").latestFilingDay]).toEqual(["on_time", 11]);
        expect([p("No Period Late").pattern, p("No Period Late").latestFilingDay]).toEqual(["habitual_late", 12]);
        expect([p("First Of Month").observations, p("First Of Month").latestFilingDay]).toEqual([2, 31]);
      }));
    }
  }
});
