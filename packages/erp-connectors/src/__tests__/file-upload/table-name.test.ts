import { describe, it, expect } from "vitest";
import { buildTableName, orgTablePrefix, MAX_TABLE_NAME } from "../../file-upload/table-name";

const ORG = "cmabc12340000xyzqqk1abcd"; // made-up, cuid-shaped (25 chars)

describe("buildTableName", () => {
  it("keeps the historical name for normal uploads (existing tables keep working)", () => {
    expect(buildTableName(ORG, "cmfile0000000000000000001")).toBe(
      "upload_cmabc12340000xyzqqk1abcd_cmfile0000000000000000001",
    );
  });

  it("never lets a ledger and its GSTR-2B months share one table (long ids)", () => {
    const conn = `demofirm_${ORG.slice(0, 16)}_shree_umiya_hardware`;
    const ids = [`${conn}_gl`, ...["04", "05", "06", "07", "08", "09", "10"].map((m) => `${conn}_2b_2026${m}`)];
    const names = ids.map((id) => buildTableName(ORG, id));
    expect(new Set(names).size).toBe(ids.length);
    for (const n of names) {
      expect(n.length).toBeLessThanOrEqual(MAX_TABLE_NAME);
      expect(n).toMatch(/^upload_[a-z0-9_]+$/);
      expect(n.startsWith(orgTablePrefix(ORG))).toBe(true);
    }
  });

  it("is deterministic", () => {
    const id = "x".repeat(80);
    expect(buildTableName(ORG, id)).toBe(buildTableName(ORG, id));
  });

  it("ids that differ only after character 40 get different tables", () => {
    const a = "a".repeat(41) + "1";
    const b = "a".repeat(41) + "2";
    expect(buildTableName(ORG, a)).not.toBe(buildTableName(ORG, b));
  });

  it("every name plus its index suffix fits Postgres' 63-character limit when shortened", () => {
    const n = buildTableName("o".repeat(70), "f".repeat(70));
    expect((n + "_date_idx").length).toBeLessThanOrEqual(63);
  });
});
