import { describe, it, expect } from "vitest";
import { cleanModelText } from "../llm-summary";

describe("cleanModelText (no em dashes reach customers)", () => {
  it("splits a new clause into a sentence", () => {
    expect(cleanModelText("₹1,24,020 of ITC is at risk — Three vendors have not filed."))
      .toBe("₹1,24,020 of ITC is at risk. Three vendors have not filed.");
  });
  it("turns a mid-sentence dash into a comma", () => {
    expect(cleanModelText("Hold payments — at least until they file."))
      .toBe("Hold payments, at least until they file.");
  });
  it("leaves en dash ranges alone", () => {
    expect(cleanModelText("Filed late in April–May.")).toBe("Filed late in April–May.");
  });
  it("never leaves an em dash behind", () => {
    expect(cleanModelText("A — b — C — d.")).not.toContain("—");
  });
});
