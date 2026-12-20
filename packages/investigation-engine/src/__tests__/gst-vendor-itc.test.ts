import { describe, it, expect } from "vitest";
import type { Gstr2BRow } from "@aiql/doc-parsers";
import { GST_VENDOR_ITC } from "../investigations/gst-vendor-itc";
import { runReport } from "../runner";
import { Capability } from "../capabilities";
import type { BusinessContext, InvestigationPeriod } from "../context";

// ─── Row builders (mirror packages/doc-parsers gl-gstr2b.test.ts) ─────────────

function glRow(overrides: Partial<Record<string, unknown>> = {}): Record<string, unknown> {
  return {
    transaction_date: "2026-05-15",
    account_name:     "Purchases",
    account_group:    "Direct Expenses",
    voucher_type:     "purchase",
    description:      "Purchase invoice",
    debit_amount:     0,
    credit_amount:    0,
    net_amount:       0,
    vendor_name:      null,
    party_name:       null,
    reference_number: null,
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

// ─── Fake immutable BusinessContext with in-memory accessors ──────────────────

const PERIOD: InvestigationPeriod = {
  month: 5, year: 2026, label: "05-2026",
  start: new Date("2026-05-01"), end: new Date("2026-05-31"),
};

function makeContext(opts: {
  glRows?:  Record<string, unknown>[];
  gstrRows?: Gstr2BRow[];
  trailingGstrRows?: Gstr2BRow[]; // for filing-pattern (supfildt) tests
  withItc?: boolean;          // default true
}): BusinessContext {
  const withItc = opts.withItc ?? true;
  const capabilities = new Set<Capability>([Capability.GENERAL_LEDGER]);
  if (withItc) capabilities.add(Capability.INPUT_TAX_CREDIT);

  return Object.freeze({
    organizationId: "org-1",
    connectionId:   "conn-test",
    period:         PERIOD,
    snapshotId:     "CTX-TEST-001",
    resolvedAt:     new Date(),
    profileId:      "indian-sme-default",
    isStale:        false,
    dataAsOf:       new Date(),
    capabilities,
    gl: {
      getRawRows:      async () => opts.glRows ?? [],
      getConnectionId: () => "conn-gl",
      getPeriodStart:  () => PERIOD.start,
      getPeriodEnd:    () => PERIOD.end,
    },
    itc: withItc ? {
      getRows:         async () => opts.gstrRows ?? [],
      getTrailingRows: async () => opts.trailingGstrRows ?? [],
      getConnectionId: () => "conn-itc",
    } : null,
    vendorCompliance: null,
  });
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe("GST Vendor ITC investigation", () => {
  it("flags a critical not-filed finding with materialized evidence, recommendation and resolvesWhen", async () => {
    const ctx = makeContext({
      glRows:  [glRow({ reference_number: "INV-200", vendor_name: "Mehta Supplies", net_amount: 15000 })],
      gstrRows: [],
    });

    const findings = await GST_VENDOR_ITC.run(ctx);
    const f = findings.find((x) => x.code === "GST-ITC-002");

    expect(f).toBeDefined();
    expect(f!.severity).toBe("critical");
    expect(f!.impactRs).toBe(15000);
    // Evidence is materialized (actual rows, not a reference)
    expect(f!.evidence.length).toBeGreaterThan(0);
    expect(f!.evidence[0].rows.length).toBeGreaterThan(0);
    // Five-question fields all present
    expect(f!.businessQuestion.length).toBeGreaterThan(0);
    expect(f!.recommendation.action.length).toBeGreaterThan(0);
    expect(f!.verificationSteps.length).toBeGreaterThan(0);
    expect(f!.resolvesWhen.length).toBeGreaterThan(0);
    expect(f!.recommendation.priority).toBe("today");
  });

  it("flags an opportunity finding when ITC is available but not booked", async () => {
    const ctx = makeContext({
      glRows:  [],
      gstrRows: [gstr2bRow({ invoiceNo: "INV-300", supplierName: "Kumar Co", taxableValue: 8000 })],
    });

    const findings = await GST_VENDOR_ITC.run(ctx);
    const f = findings.find((x) => x.code === "GST-ITC-003");

    expect(f).toBeDefined();
    expect(f!.severity).toBe("opportunity");
    expect(f!.category).toBe("opportunity");
    expect(f!.impactRs).toBe(8000);
  });

  it("flags an ITC-ineligible finding including the reason", async () => {
    const ctx = makeContext({
      glRows:  [glRow({ reference_number: "INV-400", vendor_name: "Patel Industries", net_amount: 3000 })],
      gstrRows: [gstr2bRow({
        invoiceNo: "INV-400", supplierName: "Patel Industries", taxableValue: 3000,
        itcEligible: false, itcReason: "Return not filed",
      })],
    });

    const findings = await GST_VENDOR_ITC.run(ctx);
    const f = findings.find((x) => x.code === "GST-ITC-004");
    expect(f).toBeDefined();
    expect(f!.severity).toBe("warning");
  });

  it("produces no findings on clean, fully-matched data", async () => {
    const ctx = makeContext({
      glRows:  [glRow({ reference_number: "INV-100", vendor_name: "Sharma Traders", net_amount: 5000 })],
      gstrRows: [gstr2bRow({ invoiceNo: "INV-100", supplierName: "Sharma Traders", taxableValue: 5000 })],
    });

    const findings = await GST_VENDOR_ITC.run(ctx);
    expect(findings).toHaveLength(0);
  });

  it("softens a not-filed gap into GST-ITC-006 for a habitual-late-filing vendor", async () => {
    // Six trailing periods, all filed after the 11th → "habitual_late" with
    // observations >= 2, so isLikelyLateNotMissing() returns true.
    // supplierGstin is null: a not-filed gap only carries the GL-side vendor
    // NAME (nothing matched in GSTR-2B), so the profile must be keyed by name
    // for lookupProfile(filingProfiles, null, g.party) to find it.
    const trailingGstrRows: Gstr2BRow[] = [15, 16, 14, 17, 20, 18].map((day, i) =>
      gstr2bRow({
        supplierName: "Mehta Supplies", supplierGstin: null,
        invoiceNo: `OLD-${i}`, supplierFiledDate: new Date(2026, 0 + i, day),
      }),
    );
    const ctx = makeContext({
      glRows: [glRow({ reference_number: "INV-200", vendor_name: "Mehta Supplies", net_amount: 15000 })],
      gstrRows: [],
      trailingGstrRows,
    });

    const findings = await GST_VENDOR_ITC.run(ctx);
    const atRisk  = findings.find((x) => x.code === "GST-ITC-002");
    const expected = findings.find((x) => x.code === "GST-ITC-006");

    expect(atRisk).toBeUndefined();
    expect(expected).toBeDefined();
    expect(expected!.severity).toBe("info");
    // "Not at risk" carries no ₹ impact, so it cannot inflate the practice total.
    expect(expected!.impactRs).toBe(0);
    expect(expected!.evidence[0].description).toContain("Mehta Supplies");
    expect(expected!.recommendation.action).toContain("No action needed yet");
    expect(expected!.resolvesWhen.length).toBeGreaterThan(0);
  });

  it("recognises a habitual late filer when GSTR-2B carries the GSTIN (it always does)", async () => {
    // Real 2B rows always have the supplier GSTIN, so profiles are keyed by it,
    // while the ledger side only knows the party name. The lookup must bridge that.
    const trailingGstrRows: Gstr2BRow[] = [18, 19, 21].map((day, i) =>
      gstr2bRow({
        supplierName: "Mehta Supplies", supplierGstin: "24ABCDE1234F1Z5",
        invoiceNo: `OLD-${i}`, supplierFiledDate: new Date(2026, 1 + i, day),
      }),
    );
    const ctx = makeContext({
      glRows: [glRow({ reference_number: "INV-200", vendor_name: "Mehta Supplies", net_amount: 15000 })],
      gstrRows: [],
      trailingGstrRows,
    });
    const findings = await GST_VENDOR_ITC.run(ctx);
    expect(findings.find((x) => x.code === "GST-ITC-002")).toBeUndefined();
    expect(findings.find((x) => x.code === "GST-ITC-006")).toBeDefined();
  });

  it("reports the GST on a missing bill as ITC when the ledger carries it, not the bill value", async () => {
    const ctx = makeContext({
      glRows: [glRow({ reference_number: "INV-300", vendor_name: "Shah Traders", net_amount: 100000, tax_amount: 18000 })],
      gstrRows: [],
      trailingGstrRows: [],
    });
    const f = (await GST_VENDOR_ITC.run(ctx)).find((x) => x.code === "GST-ITC-002");
    expect(f!.impactRs).toBe(18000);
    expect(f!.title).toContain("ITC at risk");
  });

  it("says 'ITC on ₹X of purchases' when the ledger has no tax column", async () => {
    const ctx = makeContext({
      glRows: [glRow({ reference_number: "INV-301", vendor_name: "Shah Traders", net_amount: 100000 })],
      gstrRows: [],
      trailingGstrRows: [],
    });
    const f = (await GST_VENDOR_ITC.run(ctx)).find((x) => x.code === "GST-ITC-002");
    expect(f!.title).toContain("of purchases at risk");
  });

  it("keeps GST-ITC-002 unchanged for a vendor with no trailing filing history", async () => {
    const ctx = makeContext({
      glRows: [glRow({ reference_number: "INV-200", vendor_name: "Mehta Supplies", net_amount: 15000 })],
      gstrRows: [],
      trailingGstrRows: [], // no history at all → profile lookup returns null
    });

    const findings = await GST_VENDOR_ITC.run(ctx);
    const atRisk  = findings.find((x) => x.code === "GST-ITC-002");
    const expected = findings.find((x) => x.code === "GST-ITC-006");

    expect(atRisk).toBeDefined();
    expect(atRisk!.severity).toBe("critical");
    expect(expected).toBeUndefined();
  });

  it("keeps GST-ITC-002 unchanged for an on-time filer (only one late period)", async () => {
    // 3 periods, only 1 late → lateCount/observations = 0.33, below the 0.6
    // habitual_late threshold, so pattern is "erratic", not "habitual_late".
    const trailingGstrRows: Gstr2BRow[] = [5, 8, 15].map((day, i) =>
      gstr2bRow({
        supplierName: "Kumar Co", supplierGstin: null,
        invoiceNo: `OLD-${i}`, supplierFiledDate: new Date(2026, 0 + i, day),
      }),
    );
    const ctx = makeContext({
      glRows: [glRow({ reference_number: "INV-500", vendor_name: "Kumar Co", net_amount: 9000 })],
      gstrRows: [],
      trailingGstrRows,
    });

    const findings = await GST_VENDOR_ITC.run(ctx);
    const atRisk  = findings.find((x) => x.code === "GST-ITC-002");
    const expected = findings.find((x) => x.code === "GST-ITC-006");

    expect(atRisk).toBeDefined();
    expect(expected).toBeUndefined();
  });
});

describe("runner", () => {
  it("skips the investigation when INPUT_TAX_CREDIT capability is absent", async () => {
    const ctx = makeContext({ glRows: [], gstrRows: [], withItc: false });
    const report = await runReport([GST_VENDOR_ITC], ctx);

    expect(report.findings).toHaveLength(0);
    expect(report.outcomes).toHaveLength(1);
    expect(report.outcomes[0].status).toBe("skipped");
    expect(report.outcomes[0].reason).toContain("INPUT_TAX_CREDIT");
  });

  it("runs the investigation and rolls up counts + a deterministic exec summary when capabilities are present", async () => {
    const ctx = makeContext({
      glRows:  [glRow({ reference_number: "INV-200", vendor_name: "Mehta Supplies", net_amount: 15000 })],
      gstrRows: [],
    });
    const report = await runReport([GST_VENDOR_ITC], ctx);

    expect(report.outcomes[0].status).toBe("completed");
    expect(report.criticalCount).toBeGreaterThanOrEqual(1);
    expect(report.totalImpactRs).toBeGreaterThanOrEqual(15000);
    expect(report.healthScore).toBeLessThan(100);
    // No llmFn injected → deterministic fallback summary is non-empty
    expect(report.executiveSummary.length).toBeGreaterThan(0);
  });

  it("calls a fully explained total difference information, with the breakdown, not a warning", async () => {
    const ctx = makeContext({
      glRows: [
        glRow({ reference_number: "INV-1", vendor_name: "Prior Co", net_amount: 60000, transaction_date: "2026-04-25" }),
        glRow({ reference_number: "INV-2", vendor_name: "Unbooked Co", net_amount: 0, transaction_date: "2026-04-25", voucher_type: "journal" }),
      ],
      gstrRows: [gstr2bRow({ invoiceNo: "INV-1", supplierName: "Prior Co", taxableValue: 60000 })],
    });
    const f = (await GST_VENDOR_ITC.run(ctx)).find((x) => x.code === "GST-ITC-001")!;
    expect(f.severity).toBe("info");
    expect(f.title).toMatch(/fully explained/);
    expect(f.conclusion).toMatch(/booked in another month: −₹60,000 \(1 bill\)/);
    expect(f.conclusion).toMatch(/Left unexplained: nil/);
    expect(f.recommendation.action).not.toMatch(/above/);
  });

  it("names a bill booked twice and leaves nothing unexplained", async () => {
    const ctx = makeContext({
      glRows: [
        glRow({ reference_number: "INV-7", vendor_name: "Twice Co", net_amount: 144000, tax_amount: 7200 }),
        glRow({ reference_number: "INV-7", vendor_name: "Twice Co", net_amount: 144000, tax_amount: 7200 }),
      ],
      gstrRows: [gstr2bRow({ invoiceNo: "INV-7", supplierName: "Twice Co", taxableValue: 144000 })],
    });
    const findings = await GST_VENDOR_ITC.run(ctx);
    const twice = findings.find((x) => x.code === "GST-ITC-007")!;
    expect(twice.title).toBe("1 purchase bill booked twice: ₹1,44,000 extra in the books, ₹7,200 GST");
    expect(twice.impactRs).toBe(7200);
    expect(twice.recommendation.action).toMatch(/INV-7/);
    expect(findings.find((x) => x.code === "GST-ITC-001")!.title).toMatch(/fully explained/);
  });

  it("uses a readable month in finding text (May 2026, not 05-2026)", async () => {
    const ctx = makeContext({ glRows: [glRow({ reference_number: "X-1", vendor_name: "Gone Co", net_amount: 90000 })], gstrRows: [] });
    const text = JSON.stringify(await GST_VENDOR_ITC.run(ctx));
    expect(text).toMatch(/May 2026/);
    expect(text).not.toMatch(/05-2026/);
  });
});
