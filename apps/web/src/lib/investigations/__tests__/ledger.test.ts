import { describe, it, expect, vi, beforeEach } from "vitest";

const { mockPrisma } = vi.hoisted(() => ({
  mockPrisma: {
    investigationFinding: { aggregate: vi.fn() },
    investigationRun:     { findFirst: vi.fn(), findMany: vi.fn() },
  },
}));

vi.mock("@aiql/db", () => ({ prisma: mockPrisma }));

import { computeLedger } from "../ledger";

beforeEach(() => {
  vi.clearAllMocks();
  mockPrisma.investigationFinding.aggregate.mockResolvedValue({ _sum: { impactRs: 0 } });
  mockPrisma.investigationRun.findFirst.mockResolvedValue(null);
  mockPrisma.investigationRun.findMany.mockResolvedValue([]);
});

const run = (connectionId: string, period: string, startedAt: string, totalImpactRs: number) =>
  ({ connectionId, period, startedAt: new Date(startedAt), totalImpactRs });

describe("computeLedger", () => {
  it("foundTotalRs is openTotalRs + resolvedTotalRs, never a raw sum across periods", async () => {
    mockPrisma.investigationFinding.aggregate.mockResolvedValue({ _sum: { impactRs: 15000 } });
    mockPrisma.investigationRun.findMany.mockResolvedValue([run("conn-1", "10-2026", "2026-11-05", 8000)]);
    mockPrisma.investigationRun.findFirst.mockResolvedValueOnce({ startedAt: new Date("2026-03-01") }); // first run

    const ledger = await computeLedger("org-1", { connectionId: "conn-1" });

    expect(ledger.resolvedTotalRs).toBe(15000);
    expect(ledger.openTotalRs).toBe(8000);
    expect(ledger.foundTotalRs).toBe(23000);
    expect(ledger.firstRunAt).toEqual(new Date("2026-03-01"));
  });

  it("scopes every query to the given connectionId, including null (legacy scope)", async () => {
    await computeLedger("org-1", { connectionId: null });
    expect(mockPrisma.investigationFinding.aggregate).toHaveBeenCalledWith(
      expect.objectContaining({ where: expect.objectContaining({ run: { orgId: "org-1", connectionId: null } }) }),
    );
  });

  it("omits the connectionId filter entirely for a firm-wide aggregate", async () => {
    await computeLedger("org-1");
    const arg = mockPrisma.investigationFinding.aggregate.mock.calls[0][0];
    expect(arg.where.run).toEqual({ orgId: "org-1" });
  });

  it("filters resolvedTotalRs by sinceDate when given (trailing window)", async () => {
    const since = new Date("2026-01-01");
    await computeLedger("org-1", { connectionId: "conn-1", sinceDate: since });
    expect(mockPrisma.investigationFinding.aggregate).toHaveBeenCalledWith(
      expect.objectContaining({ where: expect.objectContaining({ resolvedAt: { gte: since } }) }),
    );
  });

  it("openTotalRs is 0 (not undefined) when there is no CURRENT run", async () => {
    mockPrisma.investigationRun.findFirst.mockResolvedValueOnce(null);
    const ledger = await computeLedger("org-1", { connectionId: "conn-1" });
    expect(ledger.openTotalRs).toBe(0);
    expect(ledger.foundTotalRs).toBe(0);
    expect(ledger.firstRunAt).toBeNull();
  });

  it("open right now is the latest MONTH's run, not the run created last (August run after October)", async () => {
    mockPrisma.investigationRun.findMany.mockResolvedValue([
      run("conn-1", "10-2026", "2026-11-05", 8000),
      run("conn-1", "08-2026", "2026-12-20", 3000),
    ]);
    const ledger = await computeLedger("org-1", { connectionId: "conn-1" });
    expect(ledger.openTotalRs).toBe(8000);
  });

  it("firm-wide open total adds each client's latest month once", async () => {
    mockPrisma.investigationRun.findMany.mockResolvedValue([
      run("conn-1", "10-2026", "2026-11-05", 8000),
      run("conn-1", "09-2026", "2026-10-05", 5000),
      run("conn-2", "10-2026", "2026-11-06", 2000),
    ]);
    const ledger = await computeLedger("org-1");
    expect(ledger.openTotalRs).toBe(10000);
  });
});
