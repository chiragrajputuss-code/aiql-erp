import { describe, it, expect } from "vitest";
import { buildDeterministicSummary } from "../llm-summary";

const base = { period: "Oct 2026", healthScore: 98, criticalCount: 0, warningCount: 0, opportunityCount: 0, totalImpactRs: 0, topFindings: [] };

describe("executive summary wording (show what was found, never 'clean')", () => {
  it("a month with only notes says nothing needs action and names what was noted", () => {
    const s = buildDeterministicSummary({ ...base, notes: [
      "5 invoices not yet in GSTR-2B: expected next period, not at risk",
      "Purchases vs GSTR-2B: ₹1,08,357 difference, fully explained bill by bill",
    ] });
    expect(s).toBe("Nothing needs action for Oct 2026. Checked and noted: 5 invoices not yet in GSTR-2B: expected next period, not at risk. Purchases vs GSTR-2B: ₹1,08,357 difference, fully explained bill by bill.");
    expect(s).not.toMatch(/clean/i);
  });

  it("a month with no findings at all still does not claim the books are clean", () => {
    expect(buildDeterministicSummary(base)).toBe("Nothing needs action for Oct 2026 from the checks we ran.");
  });
});
