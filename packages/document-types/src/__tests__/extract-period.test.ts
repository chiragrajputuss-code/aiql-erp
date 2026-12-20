import { describe, it, expect } from "vitest";
import { extractPeriod } from "../extract-period";

const fromName = (filename: string) => {
  const p = extractPeriod({ filename, columns: [] });
  const d = (x: Date | null | undefined) =>
    x ? `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}` : null;
  return [d(p.periodStart), d(p.periodEnd)];
};

// Made-up GSTINs; only the shape matters.
describe("extractPeriod from file names", () => {
  it("portal GSTR-2B name <MMYYYY>_<GSTIN>: one month, not a financial year", () => {
    expect(fromName("102026_27AAPFU0939F1ZV_GSTR2B_19112026.xlsx")).toEqual(["2026-10-01", "2026-10-31"]);
    expect(fromName("022027_09AAPFU0939F1ZQ_GSTR2B_14032027.xlsx")).toEqual(["2027-02-01", "2027-02-28"]);
  });

  it("portal GSTR-1 section name with NOV-2026: one month", () => {
    expect(fromName("09AAPFU0939F1ZQ_GSTR1_B2B_NOV-2026_19122026_150440.json")).toEqual(["2026-11-01", "2026-11-30"]);
  });

  it("financial-year names still read as a year", () => {
    expect(fromName("ledger FY2026.xlsx")).toEqual(["2025-04-01", "2026-03-31"]);
    expect(fromName("ledger 2025-26.xlsx")).toEqual(["2025-04-01", "2026-03-31"]);
    expect(fromName("sales Apr 2025 - Mar 2026.csv")).toEqual(["2025-04-01", "2026-03-31"]);
  });

  it("a bare number that is not a month is ignored", () => {
    expect(fromName("export_202611.csv")[0]).toBeNull();
  });
});
