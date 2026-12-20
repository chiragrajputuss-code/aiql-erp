import { describe, it, expect } from "vitest";
import {
  parsePeriodLabel, toPeriodLabel, periodOrder, formatPeriodShort, formatMonthShort,
  ledgerMonths, pickLatestPeriodRun, pickBaselineRun,
} from "@/lib/investigations/periods";

const run = (id: string, period: string, startedAt: string) => ({ id, period, startedAt: new Date(startedAt) });

describe("period labels", () => {
  it("reads and writes the stored MM-YYYY form", () => {
    expect(parsePeriodLabel("08-2026")).toEqual({ year: 2026, month: 8 });
    expect(parsePeriodLabel("8-2026")).toEqual({ year: 2026, month: 8 });
    expect(toPeriodLabel({ year: 2026, month: 8 })).toBe("08-2026");
    expect(toPeriodLabel({ year: 2026, month: 12 })).toBe("12-2026");
  });

  it("rejects anything that is not a month", () => {
    for (const bad of ["", "2026-08", "13-2026", "00-2026", "Aug 2026", null, undefined]) {
      expect(parsePeriodLabel(bad)).toBeNull();
    }
  });

  it("shows a month the way a customer reads it", () => {
    expect(formatPeriodShort("08-2026")).toBe("Aug 2026");
    expect(formatMonthShort({ year: 2027, month: 1 })).toBe("Jan 2027");
  });

  it("leaves an unreadable label as it is instead of inventing a month", () => {
    expect(formatPeriodShort("FY26")).toBe("FY26");
    expect(formatPeriodShort(null)).toBe("");
  });

  it("orders months by time, not as text", () => {
    expect(periodOrder("12-2025")).toBeLessThan(periodOrder("02-2026"));
    expect(periodOrder("08-2026")).toBeLessThan(periodOrder("10-2026"));
    expect(periodOrder("garbage")).toBeLessThan(periodOrder("01-2000"));
  });
});

describe("ledgerMonths", () => {
  it("lists April to October newest first", () => {
    const months = ledgerMonths(new Date("2026-04-01"), new Date("2026-10-31"));
    expect(months.map(toPeriodLabel)).toEqual(["10-2026", "09-2026", "08-2026", "07-2026", "06-2026", "05-2026", "04-2026"]);
  });

  it("includes a month the ledger only partly covers", () => {
    const months = ledgerMonths(new Date("2026-04-15"), new Date("2026-06-03"));
    expect(months.map(toPeriodLabel)).toEqual(["06-2026", "05-2026", "04-2026"]);
  });

  it("reads the stored UTC-midnight dates in UTC, so the 1st of a month stays in that month", () => {
    const months = ledgerMonths(new Date("2026-04-01T00:00:00.000Z"), new Date("2026-04-30T00:00:00.000Z"));
    expect(months).toEqual([{ year: 2026, month: 4 }]);
  });

  it("reads a day written as local midnight in India as that same day (1 Apr IST is 31 Mar 18:30 UTC)", () => {
    const months = ledgerMonths(new Date("2026-03-31T18:30:00.000Z"), new Date("2026-10-30T18:30:00.000Z"));
    expect(months.map(toPeriodLabel)).toEqual(["10-2026", "09-2026", "08-2026", "07-2026", "06-2026", "05-2026", "04-2026"]);
  });

  it("does not trust a single day at the edge of a range (same rule as the resolver)", () => {
    // A range a day early: 30 Sep to 30 Oct is October, never September.
    expect(ledgerMonths(new Date("2026-09-30"), new Date("2026-10-30")).map(toPeriodLabel)).toEqual(["10-2026"]);
    // An end bound a day late: 1 Apr to 1 Nov still ends in October.
    expect(ledgerMonths(new Date("2026-04-01"), new Date("2026-11-01")).map(toPeriodLabel)[0]).toBe("10-2026");
  });

  it("counts any overlap for a range of one or two days", () => {
    expect(ledgerMonths(new Date("2026-10-31"), new Date("2026-11-01")).map(toPeriodLabel)).toEqual(["11-2026", "10-2026"]);
    expect(ledgerMonths(new Date("2026-10-31"), new Date("2026-10-31")).map(toPeriodLabel)).toEqual(["10-2026"]);
  });

  it("gives one month when only one end is known, and none when neither is", () => {
    expect(ledgerMonths(null, new Date("2026-10-31"))).toEqual([{ year: 2026, month: 10 }]);
    expect(ledgerMonths(new Date("2026-04-01"), null)).toEqual([{ year: 2026, month: 4 }]);
    expect(ledgerMonths(null, null)).toEqual([]);
    expect(ledgerMonths(undefined, undefined)).toEqual([]);
  });

  it("copes with start and end the wrong way round", () => {
    const months = ledgerMonths(new Date("2026-06-30"), new Date("2026-04-01"));
    expect(months.map(toPeriodLabel)).toEqual(["06-2026", "05-2026", "04-2026"]);
  });

  it("returns nothing for an invalid date", () => {
    expect(ledgerMonths(new Date("not a date"), new Date("2026-04-01"))).toEqual([]);
  });

  it("caps a ledger with nonsense dates, keeping the newest months", () => {
    const months = ledgerMonths(new Date("1900-01-01"), new Date("2026-10-31"));
    expect(months).toHaveLength(120);
    expect(months[0]).toEqual({ year: 2026, month: 10 });
  });
});

describe("pickLatestPeriodRun", () => {
  it("picks the latest month, not the run made most recently", () => {
    const picked = pickLatestPeriodRun([
      run("aug", "08-2026", "2026-12-19"), // made last
      run("oct", "10-2026", "2026-11-10"),
      run("sep", "09-2026", "2026-10-08"),
    ]);
    expect(picked?.id).toBe("oct");
  });

  it("falls back to the later run when two cover the same month", () => {
    const picked = pickLatestPeriodRun([run("first", "10-2026", "2026-11-10"), run("second", "10-2026", "2026-11-12")]);
    expect(picked?.id).toBe("second");
  });

  it("ranks an unreadable period below every real month", () => {
    const picked = pickLatestPeriodRun([run("bad", "garbage", "2026-12-19"), run("jan", "01-2020", "2020-02-01")]);
    expect(picked?.id).toBe("jan");
  });

  it("returns null for no runs", () => {
    expect(pickLatestPeriodRun([])).toBeNull();
  });
});

describe("pickBaselineRun", () => {
  const runs = [
    run("oct", "10-2026", "2026-11-10"),
    run("jul", "07-2026", "2026-08-05"),
    run("may", "05-2026", "2026-06-05"),
  ];

  it("uses the same month's run when that month has been run before", () => {
    expect(pickBaselineRun(runs, "07-2026")?.id).toBe("jul");
  });

  it("uses the nearest earlier month for a month run for the first time", () => {
    expect(pickBaselineRun(runs, "08-2026")?.id).toBe("jul");
    expect(pickBaselineRun(runs, "11-2026")?.id).toBe("oct");
  });

  it("never uses a later month", () => {
    expect(pickBaselineRun(runs, "04-2026")).toBeNull();
    expect(pickBaselineRun([run("oct", "10-2026", "2026-11-10")], "08-2026")).toBeNull();
  });

  it("falls back to the run made most recently when the new run's period is unreadable", () => {
    expect(pickBaselineRun(runs, "garbage")?.id).toBe("oct");
  });
});
