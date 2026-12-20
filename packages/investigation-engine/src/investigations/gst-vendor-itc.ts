// ─── Investigation: GST Vendor ITC Risk ──────────────────────────────────────
//
// Business question: "Which vendors are putting my Input Tax Credit at risk?"
//
// The single highest-value, least-served pain point for Indian SMEs: a purchase
// is booked in the GL and ITC is assumed, but if the vendor never filed their
// GSTR-1, GSTN's GSTR-2B won't show that credit — and it gets reversed weeks
// later. This investigation wraps the existing reconcileGlGstr2B engine and
// translates its gaps into Findings with evidence, recommendations and a
// resolution condition.
//
// Pure: reads only via ctx accessors + the pure reconcileGlGstr2B function.
// No LLM, no DB (Principles 5 & "pure engine").

import {
  reconcileGlGstr2B, buildFilingProfiles, lookupProfile, isLikelyLateNotMissing,
} from "@aiql/doc-parsers";
import type { ReconGap, SupplierFilingProfile, Gstr2bBridge } from "@aiql/doc-parsers";
import type { BusinessContext } from "../context";
import { periodText } from "../context";
import { Capability } from "../capabilities";
import type { Finding, FindingSeverity, InvestigationDefinition } from "../types";

const BUSINESS_QUESTION = "Which vendors are putting my Input Tax Credit at risk?";

function rupees(n: number): string {
  return `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
}

function sumVariance(gaps: ReconGap[]): number {
  return gaps.reduce((s, g) => s + (g.variance || 0), 0);
}

function evidenceFromGap(gap: ReconGap, source: string) {
  return {
    source,
    description: gap.description,
    query:      `reconcileGlGstr2B → ${gap.code}`,
    rows:       [...gap.glRows, ...gap.docRows],
    amountRs:   gap.glAmount ?? gap.docAmount ?? gap.variance ?? null,
    confidence: 1,                                   // direct reconciliation result
    references: [gap.reference, gap.party].filter((x): x is string => Boolean(x)),
  };
}

// ── Finding 1: vendors who haven't filed (G2BGL-002) — the headline ───────────
function buildNotFiledFinding(gaps: ReconGap[], period: string): Finding | null {
  const relevant = gaps.filter((g) => g.code === "G2BGL-002");
  if (relevant.length === 0) return null;

  // ITC is the GST on the bills. When the ledger carries a tax column we
  // report that; otherwise we only know the purchase value and say so, rather
  // than call the whole bill "ITC".
  const itcKnown    = relevant.every((g) => typeof g.itcAmount === "number");
  const totalAtRisk = itcKnown
    ? relevant.reduce((s, g) => s + (g.itcAmount ?? 0), 0)
    : sumVariance(relevant);
  const atRiskText  = itcKnown
    ? `${rupees(totalAtRisk)} ITC at risk`
    : `ITC on ${rupees(totalAtRisk)} of purchases at risk`;
  const vendors = [...new Set(relevant.map((g) => g.party).filter(Boolean))] as string[];
  const anyCritical = relevant.some((g) => g.severity === "critical");
  const severity: FindingSeverity = anyCritical ? "critical" : "warning";

  const vendorLabel = vendors.length > 0 ? vendors.slice(0, 3).join(", ") : "one or more vendors";

  return {
    code:     "GST-ITC-002",
    category: "compliance",
    severity,
    title:    `${relevant.length} purchase invoice${relevant.length > 1 ? "s" : ""} not in GSTR-2B: ${atRiskText}`,
    impactRs: totalAtRisk,
    businessQuestion: BUSINESS_QUESTION,
    evidence: relevant.map((g) => evidenceFromGap(g, "gl_vs_gstr2b")),
    recommendation: {
      action:          `Follow up with ${vendorLabel} to file their GSTR-1 for ${period}; hold further payments until the invoices appear in GSTR-2B.`,
      owner:           "Finance Manager",
      priority:        anyCritical ? "today" : "this_week",
      expectedBenefit: itcKnown
        ? `Protect ${rupees(totalAtRisk)} of Input Tax Credit from being blocked or reversed.`
        : `Protect the Input Tax Credit on ${rupees(totalAtRisk)} of purchases from being blocked or reversed.`,
      deadline:        "Before this month's GSTR-3B filing",
    },
    verificationSteps: [
      "Open the GSTN portal → Returns → GSTR-2B for the period and search each invoice number.",
      "Confirm the supplier's GSTIN status is Active and their GSTR-1 for the period is filed.",
    ],
    conclusion:   `${relevant.length} invoice${relevant.length > 1 ? "s" : ""} booked in your GL (${vendorLabel}) do not appear in GSTR-2B for ${period}. The likely cause is that the supplier has not filed GSTR-1, putting ${itcKnown ? `${rupees(totalAtRisk)} of ITC` : `the ITC on ${rupees(totalAtRisk)} of purchases`} at risk.`,
    resolvesWhen: `All listed invoices appear in GSTR-2B for ${period} (i.e. the suppliers file their GSTR-1).`,
    status:       "open",
  };
}

// ── Finding 1b: invoices from habitually-late filers — a timing note, not a
// risk (Phase 3.4). A vendor who files after the 11th every month is not a
// defaulter; their invoice simply lands in a LATER GSTR-2B. Without this, a
// "not filed, ITC at risk" alert fires on the same vendor every month even
// though nothing is actually wrong — the exact false positive that trains a
// CA to ignore the tool. Only fires with >=2 trailing periods of evidence
// (isLikelyLateNotMissing degrades to false otherwise, so with a thin history
// every gap still goes through buildNotFiledFinding above, unchanged). ─────
function buildExpectedLaterFinding(
  gaps:     ReconGap[],
  profiles: Map<string, SupplierFilingProfile>,
  period:   string,
): Finding | null {
  if (gaps.length === 0) return null;

  const totalPending = sumVariance(gaps);
  const vendors = [...new Set(gaps.map((g) => g.party).filter(Boolean))] as string[];
  const vendorLabel = vendors.length > 0 ? vendors.slice(0, 3).join(", ") : "these suppliers";
  const plural = vendors.length > 1;

  const evidence = gaps.map((g) => {
    const base = evidenceFromGap(g, "gl_vs_gstr2b_filing_pattern");
    const profile = lookupProfile(profiles, null, g.party);
    return profile ? { ...base, description: `${base.description} ${profile.summary}` } : base;
  });

  return {
    code:     "GST-ITC-006",
    category: "operations",
    severity: "info",
    title:    `${gaps.length} invoice${gaps.length > 1 ? "s" : ""} not yet in GSTR-2B: expected next period, not at risk`,
    // 0 = no ₹ impact. The amount is in the evidence; putting it here would add
    // "not at risk" money to the practice-wide "at risk" total.
    impactRs: 0,
    businessQuestion: BUSINESS_QUESTION,
    evidence,
    recommendation: {
      action:          `No action needed yet for ${vendorLabel}. Based on the last several months, they consistently file after the due date and this invoice should appear once they do. Do not reject ${gaps.length > 1 ? "these" : "it"} in IMS.`,
      owner:           "Finance Manager",
      priority:        "this_month",
      expectedBenefit: `Avoid mistakenly rejecting a genuine invoice in IMS, or chasing a vendor who hasn't actually done anything wrong.`,
      deadline:        null,
    },
    verificationSteps: [
      "Check next month's GSTR-2B to confirm the invoice appears once the supplier files.",
      "If it still hasn't appeared after two further periods, treat it as a genuine non-filer instead.",
    ],
    conclusion: `${gaps.length} invoice${gaps.length > 1 ? "s are" : " is"} missing from GSTR-2B for ${period}, but ${vendorLabel} ${plural ? "have" : "has"} historically filed late. Based on your recent filing history, this credit is expected to appear once ${plural ? "they" : "they"} do.`,
    resolvesWhen: `The invoice(s) appear in a later GSTR-2B, or the filing pattern breaks and this should be re-classified as at risk.`,
    status:       "open",
  };
}

// ── Finding 2: ITC explicitly marked ineligible (G2BGL-004) ───────────────────
function buildIneligibleFinding(gaps: ReconGap[], period: string): Finding | null {
  const relevant = gaps.filter((g) => g.code === "G2BGL-004");
  if (relevant.length === 0) return null;

  const totalBlocked = sumVariance(relevant);
  const vendors = [...new Set(relevant.map((g) => g.party).filter(Boolean))] as string[];
  const vendorLabel = vendors.length > 0 ? vendors.slice(0, 3).join(", ") : "the supplier";

  return {
    code:     "GST-ITC-004",
    category: "compliance",
    severity: "warning",
    title:    `${relevant.length} booked invoice${relevant.length > 1 ? "s" : ""} marked ITC-ineligible in GSTR-2B`,
    impactRs: totalBlocked,
    businessQuestion: BUSINESS_QUESTION,
    evidence: relevant.map((g) => evidenceFromGap(g, "gl_vs_gstr2b")),
    recommendation: {
      action:          `Review the ineligibility reason for each invoice with ${vendorLabel}; do not claim ITC on these until resolved.`,
      owner:           "Finance Manager",
      priority:        "this_week",
      expectedBenefit: `Avoid claiming ${rupees(totalBlocked)} of ineligible ITC that would be reversed with interest.`,
      deadline:        "Before this month's GSTR-3B filing",
    },
    verificationSteps: [
      "Check the ITC eligibility flag and reason against the invoice in GSTR-2B.",
      "Confirm whether ITC was already claimed on these invoices in your GSTR-3B.",
    ],
    conclusion:   `${relevant.length} invoice${relevant.length > 1 ? "s" : ""} are booked in the GL but GSTR-2B marks the credit ineligible. Do not claim ITC on these until the reason is resolved.`,
    resolvesWhen: `GSTR-2B reports these invoices as ITC-eligible, or the invoices are written off.`,
    status:       "open",
  };
}

// ── Finding 3: ITC available but not booked (G2BGL-003) — opportunity ─────────
function buildUnbookedFinding(gaps: ReconGap[], period: string): Finding | null {
  const relevant = gaps.filter((g) => g.code === "G2BGL-003");
  if (relevant.length === 0) return null;

  // GST on these invoices (from 2B itself), not their bill value. A practising
  // CA's point (22 Nov 2026): the credit can usually be claimed later, so the
  // real question is whether the expense is missing from the books or the
  // invoice is not the client's at all. Say that, not "money left on the table".
  const purchaseValue  = sumVariance(relevant);
  const totalAvailable = relevant.reduce((s, g) => s + (g.itcAmount ?? 0), 0) || purchaseValue;
  const vendors = [...new Set(relevant.map((g) => g.party).filter(Boolean))] as string[];
  const vendorLabel = vendors.length > 0 ? vendors.slice(0, 3).join(", ") : "suppliers";

  return {
    code:     "GST-ITC-003",
    category: "opportunity",
    severity: "opportunity",
    title:    `${relevant.length} invoice${relevant.length > 1 ? "s" : ""} in GSTR-2B not in the books: ${rupees(purchaseValue)} of purchases, ${rupees(totalAvailable)} GST`,
    impactRs: totalAvailable,
    businessQuestion: BUSINESS_QUESTION,
    evidence: relevant.map((g) => evidenceFromGap(g, "gl_vs_gstr2b")),
    recommendation: {
      action:          `Ask the client about each invoice from ${vendorLabel}. If the purchase is real, book it: the expense is also missing from profit. If it is not theirs, reject it in IMS.`,
      owner:           "Accountant",
      priority:        "this_week",
      expectedBenefit: `Books that match GSTR-2B: ${rupees(purchaseValue)} of expenses accounted for and ${rupees(totalAvailable)} of credit decided, not left open.`,
      deadline:        "Before this month's GSTR-3B filing",
    },
    verificationSteps: [
      "Match each GSTR-2B invoice to a purchase bill and confirm it is genuinely yours.",
      "Enter the bill in the books and claim the ITC in GSTR-3B.",
    ],
    conclusion:   `GSTR-2B shows ${relevant.length} invoice${relevant.length > 1 ? "s" : ""} (${rupees(purchaseValue)} of purchases, ${rupees(totalAvailable)} GST) available for ITC that are not booked in your GL. This credit may be going unclaimed.`,
    resolvesWhen: `The invoices are booked in the GL and the ITC is claimed.`,
    status:       "open",
  };
}

// ── Finding 4: supplier name mismatches (G2BGL-005) — data quality ────────────
function buildNameMismatchFinding(gaps: ReconGap[]): Finding | null {
  const relevant = gaps.filter((g) => g.code === "G2BGL-005");
  if (relevant.length === 0) return null;

  return {
    code:     "GST-ITC-005",
    category: "operations",
    severity: "info",
    title:    `${relevant.length} supplier name mismatch${relevant.length > 1 ? "es" : ""} between GL and GSTR-2B`,
    impactRs: 0,   // data-quality finding — real, but no direct ₹ impact
    businessQuestion: BUSINESS_QUESTION,
    evidence: relevant.map((g) => evidenceFromGap(g, "gl_vs_gstr2b")),
    recommendation: {
      action:          "Standardise the supplier names / GSTINs in your ledger to match GSTR-2B.",
      owner:           "Accountant",
      priority:        "this_month",
      expectedBenefit: "Cleaner reconciliation and fewer false mismatches in future months.",
      deadline:        null,
    },
    verificationSteps: [
      "Compare the GL party name and the GSTR-2B supplier name for each invoice.",
      "Confirm the GSTIN matches; if so, align the ledger name to the registered name.",
    ],
    conclusion:   `${relevant.length} matched invoice${relevant.length > 1 ? "s have" : " has"} a supplier-name mismatch between the GL and GSTR-2B. Likely a data-entry inconsistency rather than a financial issue.`,
    resolvesWhen: "Supplier names/GSTINs in the GL match the registered names in GSTR-2B.",
    status:       "open",
  };
}

// ── Finding 4b: the same bill booked twice (G2BGL-006) ────────────────────────
// GSTR-2B has the bill once, the books twice: the expense is overstated and,
// if credit is taken from the books, ITC is claimed twice.
function buildBookedTwiceFinding(gaps: ReconGap[], period: string): Finding | null {
  const relevant = gaps.filter((g) => g.code === "G2BGL-006");
  if (relevant.length === 0) return null;

  const extra    = sumVariance(relevant);
  const itcKnown = relevant.every((g) => typeof g.itcAmount === "number");
  const extraItc = relevant.reduce((s, g) => s + (g.itcAmount ?? 0), 0);
  const vendors  = [...new Set(relevant.map((g) => g.party).filter(Boolean))] as string[];
  const vendorLabel = vendors.length > 0 ? vendors.slice(0, 3).join(", ") : "the supplier";
  const refs = relevant.map((g) => g.reference).filter(Boolean).slice(0, 5).join(", ");
  const n = relevant.length;

  return {
    code:     "GST-ITC-007",
    category: "compliance",
    severity: relevant.some((g) => g.severity === "critical") ? "warning" : "info",
    title:    `${n} purchase bill${n > 1 ? "s" : ""} booked twice: ${rupees(extra)} extra in the books${itcKnown ? `, ${rupees(extraItc)} GST` : ""}`,
    impactRs: itcKnown ? extraItc : extra,
    businessQuestion: BUSINESS_QUESTION,
    evidence: relevant.map((g) => evidenceFromGap(g, "gl_vs_gstr2b")),
    recommendation: {
      action:          `Remove the second entry of ${n > 1 ? "each bill" : "the bill"} (${refs}) from ${vendorLabel}, and confirm the credit was not claimed twice in GSTR-3B for ${period}.`,
      owner:           "Accountant",
      priority:        "this_week",
      expectedBenefit: itcKnown
        ? `Expenses stated correctly and ${rupees(extraItc)} of credit not claimed twice.`
        : `Expenses stated correctly and the credit on ${rupees(extra)} of purchases not claimed twice.`,
      deadline:        "Before this month's GSTR-3B filing",
    },
    verificationSteps: [
      `Open the ledger of ${vendorLabel} and find ${refs}: it appears more than once.`,
      "Check GSTR-2B: the bill appears there only once.",
    ],
    conclusion:   `${n} bill${n > 1 ? "s" : ""} from ${vendorLabel} (${refs}) ${n > 1 ? "are" : "is"} in GSTR-2B once but booked twice in the books for ${period}, ${rupees(extra)} more than the bill${n > 1 ? "s" : ""}.`,
    resolvesWhen: "Each bill is booked once, matching GSTR-2B.",
    status:       "open",
  };
}

// ── Finding 5: overall purchase vs taxable variance (G2BGL-001) ───────────────
// A CA's first question about a total difference is "which bills make it up?".
// The bridge answers that part by part, so a difference that the other
// findings fully explain is shown as explained, not as something to hunt.
const EXPLAINED_WITHIN = 100; // ₹, same tolerance as the reconciliation itself

function signed(n: number): string {
  return `${n < 0 ? "−" : "+"}${rupees(Math.abs(n))}`;
}
function bills(n: number): string {
  return `${n} bill${n === 1 ? "" : "s"}`;
}

function buildOverallVarianceFinding(
  gaps: ReconGap[], bridge: Gstr2bBridge | undefined, period: string,
): Finding | null {
  const gap = gaps.find((g) => g.code === "G2BGL-001");
  if (!gap) return null;

  const lines: string[] = [];
  if (bridge) {
    if (bridge.bookedNotInDocCount) lines.push(`Booked in ${period} but not yet in this GSTR-2B: ${signed(bridge.bookedNotInDoc)} (${bills(bridge.bookedNotInDocCount)}).`);
    if (bridge.docBookedOtherCount) lines.push(`In this GSTR-2B but booked in another month: ${signed(-bridge.docBookedOtherPeriod)} (${bills(bridge.docBookedOtherCount)}). Timing only, nothing is missing.`);
    if (bridge.bookedTwiceCount)    lines.push(`Same bill booked twice: ${signed(bridge.bookedTwice)} (${bills(bridge.bookedTwiceCount)}).`);
    if (bridge.docNotBookedCount)   lines.push(`In this GSTR-2B, not booked at all: ${signed(-bridge.docNotBooked)} (${bills(bridge.docNotBookedCount)}).`);
  }
  const unexplained = bridge ? Math.abs(bridge.other) : gap.variance;
  const explained = bridge !== undefined && unexplained <= EXPLAINED_WITHIN;
  if (bridge) lines.push(explained ? "Left unexplained: nil." : `Left unexplained: ${rupees(unexplained)}.`);

  const totals = `Booked purchases ${rupees(gap.glAmount ?? 0)}, GSTR-2B taxable value ${rupees(gap.docAmount ?? 0)}, difference ${rupees(gap.variance)}.`;
  const breakdown = lines.join(" ");

  return {
    code:     "GST-ITC-001",
    category: "compliance",
    // Severity follows what is NOT explained: a fully explained difference is
    // information, not a warning that sends staff hunting bill by bill.
    severity: explained ? "info" : unexplained > 50_000 ? "warning" : "info",
    title:    explained
      ? `Purchases vs GSTR-2B: ${rupees(gap.variance)} difference, fully explained bill by bill`
      : `Purchases differ from GSTR-2B by ${rupees(gap.variance)}: ${rupees(unexplained)} not explained by the bills found`,
    // The individual gaps already carry their amounts; counting the month's
    // total difference again would double the practice-wide figure.
    impactRs: null,
    businessQuestion: BUSINESS_QUESTION,
    evidence: [{ ...evidenceFromGap(gap, "gl_vs_gstr2b"), description: `${totals} ${breakdown}`.trim() }],
    recommendation: {
      action: explained
        ? "No separate action. Each part is covered by the other findings for this month, and bills booked in another month are timing only."
        : `Find the ${rupees(unexplained)} not explained: compare amounts on bills that appear in both, and look for purchases booked without an invoice number.`,
      owner:           "Finance Manager",
      priority:        explained ? "this_month" : "this_week",
      expectedBenefit: "Confidence that total ITC claimed ties to GSTR-2B.",
      deadline:        explained ? null : "Before this month's GSTR-3B filing",
    },
    verificationSteps: [
      `Compare booked purchases (${rupees(gap.glAmount ?? 0)}) with GSTR-2B taxable value (${rupees(gap.docAmount ?? 0)}).`,
      "Tick off each part of the breakdown against the bills listed in the other findings for this month.",
    ],
    conclusion:   `${totals} ${breakdown}`.trim(),
    resolvesWhen: "GL purchase total ties to GSTR-2B taxable value within tolerance, or every part of the difference is explained.",
    status:       "open",
  };
}

export const GST_VENDOR_ITC: InvestigationDefinition = {
  id:               "gst-vendor-itc",
  version:          "1.0",
  title:            "GST Vendor ITC Risk",
  category:         "compliance",
  businessQuestion: BUSINESS_QUESTION,
  requiredCapabilities: [Capability.GENERAL_LEDGER, Capability.INPUT_TAX_CREDIT],

  async run(ctx: BusinessContext): Promise<Finding[]> {
    // The runner guarantees both capabilities are present before calling run().
    const gl  = ctx.gl!;
    const itc = ctx.itc!;

    const [glRows, gstrRows, trailingRows] = await Promise.all([
      gl.getRawRows(), itc.getRows(), itc.getTrailingRows(6),
    ]);
    const recon = reconcileGlGstr2B(glRows, gstrRows, gl.getConnectionId(), {
      periodStart: ctx.period.start,
      periodEnd:   ctx.period.end,
    });
    const period = periodText(ctx.period);

    // Split "not filed" gaps by filing pattern: a vendor with a habitual-late
    // history should not re-trigger the same critical alert every month (see
    // buildExpectedLaterFinding above). Only G2BGL-002 gaps carry a GL-only
    // party name (nothing matched in GSTR-2B for these), so lookup is by name.
    const filingProfiles = buildFilingProfiles(trailingRows);
    const notFiledGaps = recon.gaps.filter((g) => g.code === "G2BGL-002");
    const atRiskGaps: ReconGap[] = [];
    const likelyLateGaps: ReconGap[] = [];
    for (const g of notFiledGaps) {
      const profile = lookupProfile(filingProfiles, null, g.party);
      (isLikelyLateNotMissing(profile) ? likelyLateGaps : atRiskGaps).push(g);
    }

    const findings = [
      buildNotFiledFinding(atRiskGaps, period),
      buildExpectedLaterFinding(likelyLateGaps, filingProfiles, period),
      buildIneligibleFinding(recon.gaps, period),
      buildUnbookedFinding(recon.gaps, period),
      buildNameMismatchFinding(recon.gaps),
      buildBookedTwiceFinding(recon.gaps, period),
      buildOverallVarianceFinding(recon.gaps, recon.bridge, period),
    ].filter((f): f is Finding => f !== null);

    return findings;
  },
};
