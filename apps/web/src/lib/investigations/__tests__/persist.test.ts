import { describe, it, expect, vi, beforeEach } from "vitest";
import type { BusinessContext, Finding, ReportResult, Evidence } from "@aiql/investigation-engine";

// Hoisted mock Prisma client. $transaction(callback) invokes the callback
// with this same mock object as `tx` — fine for a unit test, since we're not
// testing real transactional isolation, only that persistRun issues the
// right calls in the right order.
const { mockPrisma } = vi.hoisted(() => ({
  mockPrisma: {
    investigationRun: {
      findMany:   vi.fn(),
      updateMany: vi.fn(),
      create:     vi.fn(),
    },
    investigationFinding: {
      findMany:   vi.fn(),
      updateMany: vi.fn(),
    },
    $transaction: vi.fn(async (cb: (tx: unknown) => unknown) => cb(mockPrisma)),
  },
}));

vi.mock("@aiql/db", () => ({ prisma: mockPrisma }));

import { persistRun } from "../persist";

function evidence(refs: string[]): Evidence {
  return { source: "gl_vs_gstr2b", description: "", query: "", rows: [], amountRs: null, confidence: 1, references: refs };
}

function finding(over: Partial<Finding> = {}): Finding {
  return {
    code: "GST-ITC-002", category: "compliance", severity: "critical",
    title: "not filed", impactRs: 10000,
    businessQuestion: "q", evidence: [evidence(["Mehta Steel", "INV-001"])],
    recommendation: { action: "a", owner: "o", priority: "today", expectedBenefit: "b", deadline: null },
    verificationSteps: [], conclusion: "c", resolvesWhen: "r", status: "open",
    ...over,
  };
}

function report(findings: Finding[]): ReportResult {
  return {
    findings, executiveSummary: "summary", healthScore: 80,
    criticalCount: findings.length, warningCount: 0, opportunityCount: 0, infoCount: 0,
    totalImpactRs: findings.reduce((s, f) => s + (f.impactRs ?? 0), 0),
    outcomes: [], proactiveObservation: null,
    boardBrief: { headline: { period: "05-2026", healthScore: 80, totalAtRiskRs: 0, totalOpportunityRs: 0 }, risks: [], opportunities: [], cashAndWorkingCapital: [], recommendedDecisions: [], narratedSummary: "" },
  };
}

const CTX: BusinessContext = {
  organizationId: "org-1", connectionId: "conn-1",
  period: { month: 5, year: 2026, label: "05-2026", start: new Date("2026-05-01"), end: new Date("2026-05-31") },
  snapshotId: "CTX-1", resolvedAt: new Date(), profileId: "indian-sme-default",
  isStale: false, dataAsOf: new Date(), capabilities: new Set(),
  gl: null, itc: null, vendorCompliance: null,
};

type PriorFinding = { matchKey: string | null; code: string; impactRs: number | null; firstSeenPeriod: string | null };
type CurrentRun   = { id: string; period: string; startedAt: Date; findings?: PriorFinding[] };

// The client's CURRENT runs (one per month it has been run for) and the
// findings on each. persistRun reads the light run list, picks its baseline,
// then loads only that run's findings.
function givenCurrentRuns(runs: CurrentRun[]) {
  mockPrisma.investigationRun.findMany.mockResolvedValue(
    runs.map(({ id, period, startedAt }) => ({ id, period, startedAt })),
  );
  mockPrisma.investigationFinding.findMany.mockImplementation(
    async ({ where }: { where: { runId: string } }) => runs.find((r) => r.id === where.runId)?.findings ?? [],
  );
}

// One prior CURRENT run for an earlier month than CTX's (05-2026).
function givenPriorRun(findings: PriorFinding[]) {
  givenCurrentRuns([{ id: "run-prior", period: "03-2026", startedAt: new Date("2026-04-05"), findings }]);
}

beforeEach(() => {
  vi.clearAllMocks();
  givenCurrentRuns([]); // no prior run by default
  mockPrisma.investigationRun.create.mockResolvedValue({ id: "run-new" });
});

describe("persistRun — historical continuity", () => {
  it("a client's first run: no prior, comparedToRunId null, every finding stamped 'new'", async () => {
    const f = finding();
    await persistRun(CTX, report([f]), "user", new Date());

    expect(mockPrisma.investigationFinding.updateMany).not.toHaveBeenCalled(); // nothing to resolve
    const createArg = mockPrisma.investigationRun.create.mock.calls[0][0];
    expect(createArg.data.comparedToRunId).toBeNull();
    expect(createArg.data.findings.create[0].changeStatus).toBe("new");
    expect(createArg.data.findings.create[0].firstSeenPeriod).toBe("05-2026");
    expect(createArg.data.findings.create[0].matchKey).toBeTruthy();
  });

  it("loads the prior run scoped to THIS client (connectionId), not the whole org", async () => {
    await persistRun(CTX, report([finding()]), "user", new Date());
    expect(mockPrisma.investigationRun.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { orgId: "org-1", connectionId: "conn-1", status: "CURRENT" },
      }),
    );
  });

  it("a carried finding: matches a prior run's finding, keeps the original firstSeenPeriod", async () => {
    const f = finding();
    // Compute the SAME matchKey persistRun will derive internally, so the
    // "prior" row genuinely matches instead of relying on a hardcoded guess.
    const { computeMatchKey } = await import("@aiql/investigation-engine");
    const realKey = computeMatchKey(f)!;
    givenPriorRun([{ matchKey: realKey, code: "GST-ITC-002", impactRs: 10000, firstSeenPeriod: "03-2026" }]);

    await persistRun(CTX, report([f]), "user", new Date());

    const createArg = mockPrisma.investigationRun.create.mock.calls[0][0];
    expect(createArg.data.comparedToRunId).toBe("run-prior");
    expect(createArg.data.findings.create[0].changeStatus).toBe("carried");
    expect(createArg.data.findings.create[0].firstSeenPeriod).toBe("03-2026");
  });

  it("resolves a prior finding that no longer appears: writes status='resolved' + resolvedAt onto the PRIOR run's row, never deletes", async () => {
    givenPriorRun([{ matchKey: "GST-ITC-002:gone", code: "GST-ITC-002", impactRs: 15000, firstSeenPeriod: "03-2026" }]);

    await persistRun(CTX, report([]), "user", new Date()); // the issue is fixed — no findings this run

    // status: not "resolved" — a row already resolved keeps its original
    // resolvedAt (it is set exactly once).
    expect(mockPrisma.investigationFinding.updateMany).toHaveBeenCalledWith({
      where: { runId: "run-prior", status: { not: "resolved" }, matchKey: { in: ["GST-ITC-002:gone"] } },
      data:  expect.objectContaining({ status: "resolved", resolvedAt: expect.any(Date) }),
    });
    // The current run itself has no findings to create.
    const createArg = mockPrisma.investigationRun.create.mock.calls[0][0];
    expect(createArg.data.findings.create).toEqual([]);
  });

  it("does not call updateMany on findings when nothing resolved (avoids a no-op DB write)", async () => {
    givenCurrentRuns([]);
    await persistRun(CTX, report([finding()]), "user", new Date());
    expect(mockPrisma.investigationFinding.updateMany).not.toHaveBeenCalled();
  });

  it("still scopes the supersede update to (orgId, connectionId, period) only", async () => {
    await persistRun(CTX, report([finding()]), "user", new Date());
    expect(mockPrisma.investigationRun.updateMany).toHaveBeenCalledWith({
      where: { orgId: "org-1", connectionId: "conn-1", period: "05-2026", status: "CURRENT" },
      data:  { status: "SUPERSEDED" },
    });
  });

  it("persists the diff counts + resolvedRs onto the run itself (Phase 3.6 history API)", async () => {
    givenPriorRun([{ matchKey: "GST-ITC-002:gone", code: "GST-ITC-002", impactRs: 15000, firstSeenPeriod: "03-2026" }]);
    const f = finding(); // new (no matching matchKey in the prior findings above)

    await persistRun(CTX, report([f]), "user", new Date());

    const createArg = mockPrisma.investigationRun.create.mock.calls[0][0];
    expect(createArg.data.newCount).toBe(1);
    expect(createArg.data.carriedCount).toBe(0);
    expect(createArg.data.resolvedCount).toBe(1);
    expect(createArg.data.resolvedRs).toBe(15000);
  });

  it("legacy path (connectionId null) diffs against the org's own null-connection history, not another client's", async () => {
    const legacyCtx: BusinessContext = { ...CTX, connectionId: null };
    await persistRun(legacyCtx, report([finding()]), "user", new Date());
    expect(mockPrisma.investigationRun.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { orgId: "org-1", connectionId: null, status: "CURRENT" } }),
    );
  });
});

// A CA can run any month of a ledger, in any order. These cover what must
// hold when an OLDER month is run after a newer one.
describe("persistRun — running an older month after a newer one", () => {
  const AUG_CTX: BusinessContext = {
    ...CTX,
    period: { month: 8, year: 2026, label: "08-2026", start: new Date("2026-08-01"), end: new Date("2026-08-31") },
  };
  const OCT_FINDING: PriorFinding = { matchKey: "GST-ITC-002:october-only", code: "GST-ITC-002", impactRs: 90000, firstSeenPeriod: "10-2026" };
  const JUL_FINDING: PriorFinding = { matchKey: "GST-ITC-002:july-only",    code: "GST-ITC-002", impactRs: 20000, firstSeenPeriod: "07-2026" };

  it("supersedes only the same client's run for the SAME month — October's run is left CURRENT", async () => {
    givenCurrentRuns([{ id: "run-oct", period: "10-2026", startedAt: new Date("2026-11-10"), findings: [OCT_FINDING] }]);

    await persistRun(AUG_CTX, report([finding()]), "user", new Date());

    expect(mockPrisma.investigationRun.updateMany).toHaveBeenCalledTimes(1);
    expect(mockPrisma.investigationRun.updateMany).toHaveBeenCalledWith({
      where: { orgId: "org-1", connectionId: "conn-1", period: "08-2026", status: "CURRENT" },
      data:  { status: "SUPERSEDED" },
    });
  });

  it("never diffs against a LATER month: October's open findings are not marked resolved by an August run", async () => {
    givenCurrentRuns([{ id: "run-oct", period: "10-2026", startedAt: new Date("2026-11-10"), findings: [OCT_FINDING] }]);

    await persistRun(AUG_CTX, report([finding()]), "user", new Date());

    // October's findings were never even loaded, let alone resolved.
    expect(mockPrisma.investigationFinding.findMany).not.toHaveBeenCalled();
    expect(mockPrisma.investigationFinding.updateMany).not.toHaveBeenCalled();
    const createArg = mockPrisma.investigationRun.create.mock.calls[0][0];
    expect(createArg.data.comparedToRunId).toBeNull();
    expect(createArg.data.resolvedCount).toBe(0);
    expect(createArg.data.resolvedRs).toBe(0);
    expect(createArg.data.findings.create[0].changeStatus).toBe("new");
  });

  it("diffs against the nearest EARLIER month, even though a later month was run more recently", async () => {
    givenCurrentRuns([
      { id: "run-oct", period: "10-2026", startedAt: new Date("2026-11-10"), findings: [OCT_FINDING] }, // most recently made
      { id: "run-jul", period: "07-2026", startedAt: new Date("2026-08-05"), findings: [JUL_FINDING] },
      { id: "run-may", period: "05-2026", startedAt: new Date("2026-06-05"), findings: [] },
    ]);

    await persistRun(AUG_CTX, report([]), "user", new Date());

    const createArg = mockPrisma.investigationRun.create.mock.calls[0][0];
    expect(createArg.data.comparedToRunId).toBe("run-jul");
    expect(mockPrisma.investigationFinding.updateMany).toHaveBeenCalledTimes(1);
    expect(mockPrisma.investigationFinding.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { runId: "run-jul", status: { not: "resolved" }, matchKey: { in: ["GST-ITC-002:july-only"] } },
      }),
    );
  });

  it("re-running a month diffs against that month's own previous run, not a later month's", async () => {
    givenCurrentRuns([
      { id: "run-oct",     period: "10-2026", startedAt: new Date("2026-11-10"), findings: [OCT_FINDING] },
      { id: "run-aug-old", period: "08-2026", startedAt: new Date("2026-09-05"), findings: [JUL_FINDING] },
    ]);

    await persistRun(AUG_CTX, report([]), "user", new Date());

    const createArg = mockPrisma.investigationRun.create.mock.calls[0][0];
    expect(createArg.data.comparedToRunId).toBe("run-aug-old");
  });

  it("runs made in month order still diff against the most recent run (unchanged behaviour)", async () => {
    const OCT_CTX: BusinessContext = {
      ...CTX,
      period: { month: 10, year: 2026, label: "10-2026", start: new Date("2026-10-01"), end: new Date("2026-10-31") },
    };
    givenCurrentRuns([
      { id: "run-aug", period: "08-2026", startedAt: new Date("2026-09-05"), findings: [] },
      { id: "run-sep", period: "09-2026", startedAt: new Date("2026-10-05"), findings: [] },
    ]);

    await persistRun(OCT_CTX, report([finding()]), "user", new Date());

    expect(mockPrisma.investigationRun.create.mock.calls[0][0].data.comparedToRunId).toBe("run-sep");
  });

  it("orders months by time across a year boundary (text order would put 12-2025 after 02-2026)", async () => {
    const FEB_CTX: BusinessContext = {
      ...CTX,
      period: { month: 2, year: 2026, label: "02-2026", start: new Date("2026-02-01"), end: new Date("2026-02-28") },
    };
    givenCurrentRuns([
      { id: "run-dec-25", period: "12-2025", startedAt: new Date("2026-01-05"), findings: [] },
      { id: "run-mar-26", period: "03-2026", startedAt: new Date("2026-04-05"), findings: [] },
    ]);

    await persistRun(FEB_CTX, report([finding()]), "user", new Date());

    expect(mockPrisma.investigationRun.create.mock.calls[0][0].data.comparedToRunId).toBe("run-dec-25");
  });
});
