import { describe, it, expect } from "vitest";
import { tokenise } from "../index";
import { detokeniseFromMap } from "../detokeniser";

// What the investigation engine actually sends to the LLM: a JSON digest.
// Every rupee figure in it must leave as a token, while counts stay readable.
const digest = JSON.stringify({
  period: "10-2026",
  criticalCount: 2,
  warningCount: 3,
  healthScore: 71,
  totalImpactRs: 432410,
  findings: [
    { code: "DUP-001", title: "Bill TI/3426 paid twice: ₹4,10,675", severity: "critical", impactRs: 410675 },
    { code: "GST-ITC-003", title: "1 invoice in GSTR-2B not in the books", severity: "warning", impactRs: 21735.5, tax_amount: 21735.5 },
  ],
  headline: { totalAtRiskRs: 432410, totalOpportunityRs: 0 },
});

describe("JSON digests sent to the LLM", () => {
  const out = tokenise(digest, {});

  it("masks every money field, whatever its key", () => {
    for (const n of ["432410", "410675", "21735.5", "4,10,675"]) {
      expect(out.tokenised).not.toContain(n);
    }
  });

  it("keeps the keys readable and leaves counts and scores alone", () => {
    expect(out.tokenised).toContain('"impactRs":');
    expect(out.tokenised).toContain('"criticalCount":2');
    expect(out.tokenised).toContain('"healthScore":71');
    expect(out.tokenised).toContain('"totalOpportunityRs":0');
  });

  it("does not mask inside words such as 'orders' or 'suppliers'", () => {
    const t = tokenise(JSON.stringify({ orders: 12345, suppliers: 56789 }), {});
    expect(t.tokenised).toContain('"orders":12345');
    expect(t.tokenised).toContain('"suppliers":56789');
  });

  it("restores the original figures in the model's reply", () => {
    const tokens = [...out.tokenMap.keys()].filter((k) => k.startsWith("AMOUNT_"));
    expect(tokens.length).toBeGreaterThanOrEqual(3);
    const reply = `At risk: ${tokens.join(", ")}`;
    const restored = detokeniseFromMap(reply, { getMap: () => out.tokenMap });
    expect(restored).toContain("410675");
    expect(restored).toContain("432410");
  });

  it("never rewrites digits inside a longer number", () => {
    const t = tokenise(JSON.stringify({ impactRs: 4106, gstin_count_like: "41060" }), {});
    expect(t.tokenised).toContain('"41060"');
  });
});
