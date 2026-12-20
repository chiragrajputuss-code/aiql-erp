import { describe, it, expect } from "vitest";
import { reconcileGlGstr2B } from "../reconciliation/gl-gstr2b";
import type { Gstr2BRow } from "../types";

function glRow(overrides: Partial<Record<string, unknown>> = {}): Record<string, unknown> {
  return {
    transaction_date: "2026-05-15",
    account_name:      "Purchases",
    account_group:     "Direct Expenses",
    voucher_type:      "purchase",
    description:       "Purchase invoice",
    debit_amount:      0,
    credit_amount:     0,
    net_amount:        0,
    vendor_name:       null,
    party_name:        null,
    reference_number:  null,
    ...overrides,
  };
}

function gstr2bRow(overrides: Partial<Gstr2BRow> = {}): Gstr2BRow {
  return {
    supplierGstin: "27AAAAA0000A1Z5",
    supplierName:  "Test Vendor",
    invoiceNo:     "INV-000",
    invoiceDate:   new Date("2026-05-01"),
    invoiceValue:  0,
    taxableValue:  0,
    igst: 0, cgst: 0, sgst: 0, cess: 0,
    itcEligible:       true,
    itcEligibleAmount: 0,
    itcReason:         null,
    supplyType:    "B2B",
    hsnCode:       null,
    placeOfSupply: "27",
    supplierFiledDate:   null,
    supplierFiledPeriod: null,
    _rowIndex: 0,
    _raw: {},
    ...overrides,
  };
}

describe("reconcileGlGstr2B", () => {
  it("matches a clean invoice with no gap", () => {
    const gl = [glRow({ reference_number: "INV-100", vendor_name: "Sharma Traders", net_amount: 5000 })];
    const doc = [gstr2bRow({ invoiceNo: "INV-100", supplierName: "Sharma Traders", taxableValue: 5000 })];

    const result = reconcileGlGstr2B(gl, doc, "conn-1");
    const codes = result.gaps.map((g) => g.code);
    expect(codes).not.toContain("G2BGL-002");
    expect(codes).not.toContain("G2BGL-003");
    expect(codes).not.toContain("G2BGL-004");
  });

  it("flags G2BGL-002 critical when a GL purchase above the threshold has no GSTR-2B entry", () => {
    const gl = [glRow({ reference_number: "INV-200", vendor_name: "Mehta Supplies", net_amount: 15000 })];
    const doc: Gstr2BRow[] = [];

    const result = reconcileGlGstr2B(gl, doc, "conn-1");
    const gap = result.gaps.find((g) => g.code === "G2BGL-002");
    expect(gap).toBeDefined();
    expect(gap?.severity).toBe("critical");
    expect(gap?.party).toBe("Mehta Supplies");
    expect(gap?.glAmount).toBe(15000);
  });

  it("flags G2BGL-002 as review (not critical) below the threshold", () => {
    const gl = [glRow({ reference_number: "INV-201", vendor_name: "Small Vendor", net_amount: 2000 })];
    const result = reconcileGlGstr2B(gl, [], "conn-1");
    const gap = result.gaps.find((g) => g.code === "G2BGL-002");
    expect(gap?.severity).toBe("review");
  });

  it("flags G2BGL-003 when GSTR-2B has an invoice missing from GL", () => {
    const doc = [gstr2bRow({ invoiceNo: "INV-300", supplierName: "Kumar Co", taxableValue: 8000 })];
    const result = reconcileGlGstr2B([], doc, "conn-1");
    const gap = result.gaps.find((g) => g.code === "G2BGL-003");
    expect(gap).toBeDefined();
    expect(gap?.party).toBe("Kumar Co");
    expect(gap?.docAmount).toBe(8000);
  });

  it("flags G2BGL-004 when a matched invoice is marked ITC-ineligible", () => {
    const gl = [glRow({ reference_number: "INV-400", vendor_name: "Patel Industries", net_amount: 3000 })];
    const doc = [gstr2bRow({
      invoiceNo: "INV-400", supplierName: "Patel Industries", taxableValue: 3000,
      itcEligible: false, itcReason: "Return not filed",
    })];

    const result = reconcileGlGstr2B(gl, doc, "conn-1");
    const gap = result.gaps.find((g) => g.code === "G2BGL-004");
    expect(gap).toBeDefined();
    expect(gap?.description).toContain("Return not filed");
  });

  it("flags G2BGL-005 on supplier name mismatch between GL and GSTR-2B", () => {
    const gl = [glRow({ reference_number: "INV-500", vendor_name: "Acme Corp", net_amount: 4000 })];
    const doc = [gstr2bRow({ invoiceNo: "INV-500", supplierName: "Totally Different Enterprises", taxableValue: 4000 })];

    const result = reconcileGlGstr2B(gl, doc, "conn-1");
    const gap = result.gaps.find((g) => g.code === "G2BGL-005");
    expect(gap).toBeDefined();
  });

  it("computes overall purchase-vs-taxable variance (G2BGL-001) above tolerance", () => {
    const gl = [glRow({ reference_number: "INV-600", vendor_name: "Big Vendor", net_amount: 100_000 })];
    const doc = [gstr2bRow({ invoiceNo: "INV-600", supplierName: "Big Vendor", taxableValue: 40_000 })];

    const result = reconcileGlGstr2B(gl, doc, "conn-1");
    const gap = result.gaps.find((g) => g.code === "G2BGL-001");
    expect(gap).toBeDefined();
    expect(gap?.severity).toBe("critical"); // variance of 60,000 > 50,000
  });

  it("returns type GL_GSTR2B and correct bySeverity totals", () => {
    const gl = [glRow({ reference_number: "INV-700", vendor_name: "Vendor X", net_amount: 15000 })];
    const result = reconcileGlGstr2B(gl, [], "conn-1");
    expect(result.type).toBe("GL_GSTR2B");
    expect(result.bySeverity.critical).toBeGreaterThanOrEqual(1);
    expect(result.totalGaps).toBe(result.gaps.length);
  });
});

describe("reconcileGlGstr2B on a year-to-date ledger", () => {
  const may = { periodStart: new Date(2026, 4, 1), periodEnd: new Date(2026, 4, 31) };

  it("expects only the period's bills in that period's 2B", () => {
    const gl = [
      glRow({ transaction_date: "2026-04-12", reference_number: "APR-1", vendor_name: "Patel Pipes", net_amount: 40000 }),
      glRow({ transaction_date: "2026-05-09", reference_number: "MAY-1", vendor_name: "Patel Pipes", net_amount: 30000 }),
    ];
    const doc = [gstr2bRow({ invoiceNo: "MAY-1", supplierName: "Patel Pipes", taxableValue: 30000 })];
    const result = reconcileGlGstr2B(gl, doc, "conn-1", may);
    expect(result.gaps.filter((g) => g.code === "G2BGL-002")).toHaveLength(0);
    expect(result.gaps.find((g) => g.code === "G2BGL-001")).toBeUndefined();
  });

  it("does not call a late filer's earlier-month bill 'not booked' when it reaches this month's 2B", () => {
    const gl = [glRow({ transaction_date: "2026-04-28", reference_number: "APR-9", vendor_name: "Late Brass", net_amount: 25000 })];
    const doc = [gstr2bRow({ invoiceNo: "APR-9", supplierName: "Late Brass", taxableValue: 25000 })];
    const result = reconcileGlGstr2B(gl, doc, "conn-1", may);
    expect(result.gaps.filter((g) => g.code === "G2BGL-003")).toHaveLength(0);
  });

  it("ignores salaries and electricity under 'Indirect Expenses' when the file has voucher types", () => {
    const gl = [
      glRow({ reference_number: "MAY-1", vendor_name: "Patel Pipes", net_amount: 30000, voucher_type: "Purchase" }),
      glRow({ reference_number: null, account_name: "Salaries & Wages", account_group: "Indirect Expenses", voucher_type: "Payment", net_amount: 640000, description: "Salary for May" }),
      glRow({ reference_number: "ELEC-05", account_name: "Electricity Charges", account_group: "Indirect Expenses", voucher_type: "Payment", net_amount: 18000, description: "Electricity bill" }),
    ];
    const doc = [gstr2bRow({ invoiceNo: "MAY-1", supplierName: "Patel Pipes", taxableValue: 30000 })];
    const result = reconcileGlGstr2B(gl, doc, "conn-1", may);
    expect(result.gaps).toHaveLength(0);
  });

  it("carries the GST of the bill on not-filed and not-booked gaps", () => {
    const gl = [glRow({ reference_number: "MAY-2", vendor_name: "Shah Traders", net_amount: 50000, tax_amount: 9000 })];
    const doc = [gstr2bRow({ invoiceNo: "MAY-3", supplierName: "Desai Ceramics", taxableValue: 20000, cgst: 1800, sgst: 1800 })];
    const result = reconcileGlGstr2B(gl, doc, "conn-1", may);
    expect(result.gaps.find((g) => g.code === "G2BGL-002")!.itcAmount).toBe(9000);
    expect(result.gaps.find((g) => g.code === "G2BGL-003")!.itcAmount).toBe(3600);
  });

  describe("bridge: the overall difference, part by part (made-up bills)", () => {
    const may = { periodStart: new Date(2026, 4, 1), periodEnd: new Date(2026, 4, 31) };
    const gl = [
      glRow({ reference_number: "A-1", vendor_name: "Late Co",  net_amount: 50000 }),                                   // booked, not in 2B
      glRow({ reference_number: "B-1", vendor_name: "Prior Co", net_amount: 30000, transaction_date: "2026-04-20" }),   // booked in April
      glRow({ reference_number: "C-1", vendor_name: "Twice Co", net_amount: 20000, tax_amount: 3600 }),                 // booked twice
      glRow({ reference_number: "C-1", vendor_name: "Twice Co", net_amount: 20000, tax_amount: 3600 }),
      glRow({ reference_number: "D-1", vendor_name: "Match Co", net_amount: 10000 }),                                   // clean
    ];
    const doc = [
      gstr2bRow({ invoiceNo: "B-1", supplierName: "Prior Co", taxableValue: 30000 }),
      gstr2bRow({ invoiceNo: "C-1", supplierName: "Twice Co", taxableValue: 20000 }),
      gstr2bRow({ invoiceNo: "D-1", supplierName: "Match Co", taxableValue: 10000 }),
      gstr2bRow({ invoiceNo: "E-1", supplierName: "Unbooked Co", taxableValue: 7000 }),                                 // not booked
    ];

    it("explains every rupee: late +50,000, other month -30,000, twice +20,000, unbooked -7,000", () => {
      const r = reconcileGlGstr2B(gl, doc, "conn-1", may);
      const b = r.bridge!;
      expect(b.difference).toBe(100000 - 67000);
      expect([b.bookedNotInDoc, b.bookedNotInDocCount]).toEqual([50000, 1]);
      expect([b.docBookedOtherPeriod, b.docBookedOtherCount]).toEqual([30000, 1]);
      expect([b.bookedTwice, b.bookedTwiceCount]).toEqual([20000, 1]);
      expect([b.docNotBooked, b.docNotBookedCount]).toEqual([7000, 1]);
      expect(b.other).toBe(0);
    });

    it("names the bill booked twice, with the GST on the extra copy", () => {
      const gap = reconcileGlGstr2B(gl, doc, "conn-1", may).gaps.find((g) => g.code === "G2BGL-006")!;
      expect(gap.reference).toBe("C-1");
      expect(gap.variance).toBe(20000);
      expect(gap.itcAmount).toBe(3600);
      expect(gap.glRows).toHaveLength(2);
    });

    it("a bill split over two different ledger lines is not 'booked twice'", () => {
      const split = [
        glRow({ reference_number: "S-1", net_amount: 12000 }),
        glRow({ reference_number: "S-1", net_amount: 8000 }),
      ];
      const r = reconcileGlGstr2B(split, [gstr2bRow({ invoiceNo: "S-1", taxableValue: 20000 })], "conn-1", may);
      expect(r.gaps.find((g) => g.code === "G2BGL-006")).toBeUndefined();
      expect(r.bridge!.other).toBe(0);
    });

    it("an amount typed wrong stays unexplained, never forced into a bucket", () => {
      const r = reconcileGlGstr2B([glRow({ reference_number: "W-1", net_amount: 15000 })],
        [gstr2bRow({ invoiceNo: "W-1", taxableValue: 10000 })], "conn-1", may);
      expect(r.bridge!.other).toBe(5000);
      expect(r.gaps.find((g) => g.code === "G2BGL-006")).toBeUndefined();
    });
  });
});
