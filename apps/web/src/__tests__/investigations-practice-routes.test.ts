import { describe, it, expect, vi, beforeEach } from "vitest";

// Hoisted mocks (vi.mock factories run before module code)
const { mockPrisma, mockBuildBusinessContext, mockPersistRun, mockRunReport } = vi.hoisted(() => ({
  mockPrisma: {
    erpConnection:        { findFirst: vi.fn(), findMany: vi.fn() },
    investigationRun:     { findFirst: vi.fn(), findMany: vi.fn() },
    investigationFinding: { findMany: vi.fn(), aggregate: vi.fn() },
    organisation:         { findUnique: vi.fn() },
  },
  mockBuildBusinessContext: vi.fn(),
  mockPersistRun:           vi.fn(),
  mockRunReport:            vi.fn(),
}));

vi.mock("@/lib/auth", () => ({ validateRequest: vi.fn() }));
vi.mock("@aiql/db",   () => ({ prisma: mockPrisma }));
vi.mock("@/lib/investigations/context-resolver", async () => {
  const actual = await vi.importActual<typeof import("@/lib/investigations/context-resolver")>("@/lib/investigations/context-resolver");
  return { ...actual, buildBusinessContext: mockBuildBusinessContext };
});
vi.mock("@/lib/investigations/persist", () => ({ persistRun: mockPersistRun }));
vi.mock("@/lib/investigations/llm-fn", () => ({ makeInvestigationLlmFn: () => null }));
vi.mock("@/lib/audit-report-pdf", () => ({ buildAuditPdf: vi.fn(async () => Buffer.from("%PDF-test")) }));
vi.mock("@aiql/investigation-engine", async () => {
  const actual = await vi.importActual<typeof import("@aiql/investigation-engine")>("@aiql/investigation-engine");
  return { ...actual, runReport: mockRunReport, getInvestigations: () => [], getDefaultProfile: () => ({ id: "indian-sme-default", investigationIds: [] }) };
});

import { validateRequest } from "@/lib/auth";
import { POST as runPOST } from "@/app/api/v1/investigations/run/route";
import { GET as reportGET } from "@/app/api/v1/investigations/report/route";
import { GET as clientsGET } from "@/app/api/v1/investigations/clients/route";
import { GET as historyGET } from "@/app/api/v1/investigations/history/route";
import { GET as exportGET } from "@/app/api/v1/investigations/report/export/route";

const validateRequestMock = validateRequest as ReturnType<typeof vi.fn>;
const AUTH = { user: { id: "u1", orgId: "org-1", email: "x@y.com" } };

function postReq(body: unknown) {
  return { url: "http://localhost/api/v1/investigations/run", method: "POST", json: async () => body } as Parameters<typeof runPOST>[0];
}
function getReq(url: string) {
  return { url } as Parameters<typeof reportGET>[0];
}

beforeEach(() => {
  vi.clearAllMocks();
  validateRequestMock.mockResolvedValue(AUTH);
  mockRunReport.mockResolvedValue({
    findings: [], outcomes: [], healthScore: 100, totalImpactRs: 0,
    criticalCount: 0, warningCount: 0, opportunityCount: 0,
    executiveSummary: "clean", proactiveObservation: null, boardBrief: null,
  });
  mockPersistRun.mockResolvedValue({ runId: "run-1" });
  mockPrisma.investigationFinding.findMany.mockResolvedValue([]);
  mockPrisma.investigationFinding.aggregate.mockResolvedValue({ _sum: { impactRs: 0 } });
  mockPrisma.investigationRun.findMany.mockResolvedValue([]);
  mockPrisma.organisation.findUnique.mockResolvedValue({ name: "Test Firm", reportBrandName: null, reportBrandContact: null });
  mockBuildBusinessContext.mockResolvedValue({
    organizationId: "org-1", connectionId: "conn-1",
    period: { label: "05-2026" }, snapshotId: "CTX-1", resolvedAt: new Date(),
    isStale: false, capabilities: new Set(),
  });
});

describe("POST /api/v1/investigations/run — connection ownership", () => {
  it("404s when the connectionId belongs to another org (never trust the client)", async () => {
    mockPrisma.erpConnection.findFirst.mockResolvedValue(null); // not found under this org
    const res = await runPOST(postReq({ connectionId: "someone-elses-connection" }));
    expect(res.status).toBe(404);
    expect(mockBuildBusinessContext).not.toHaveBeenCalled();
  });

  it("proceeds when the connectionId belongs to the caller's org", async () => {
    mockPrisma.erpConnection.findFirst.mockResolvedValue({ id: "conn-1" });
    const res = await runPOST(postReq({ connectionId: "conn-1" }));
    expect(res.status).toBe(200);
    expect(mockBuildBusinessContext).toHaveBeenCalledWith(
      expect.objectContaining({ orgId: "org-1", connectionId: "conn-1" }),
    );
  });

  it("does not check ownership when no connectionId is given (legacy path)", async () => {
    const res = await runPOST(postReq({}));
    expect(res.status).toBe(200);
    expect(mockPrisma.erpConnection.findFirst).not.toHaveBeenCalled();
  });

  it("returns 409 (not 500) when the resolver reports an ambiguous GSTR-2B match", async () => {
    mockPrisma.erpConnection.findFirst.mockResolvedValue({ id: "conn-1" });
    const { AmbiguousItcSourceError } = await import("@/lib/investigations/context-resolver");
    mockBuildBusinessContext.mockRejectedValue(new AmbiguousItcSourceError("05-2026", ["itc-A", "itc-B"]));
    const res = await runPOST(postReq({ connectionId: "conn-1" }));
    expect(res.status).toBe(409);
    const body = await res.json();
    expect(body.error).toMatch(/Multiple GSTR-2B files/);
  });

  it("401s when unauthenticated", async () => {
    validateRequestMock.mockResolvedValue({ user: null });
    const res = await runPOST(postReq({}));
    expect(res.status).toBe(401);
  });
});

describe("POST /api/v1/investigations/run — choosing the month", () => {
  // A ledger covering April to October 2026.
  const APR_TO_OCT = {
    id: "conn-1",
    uploadedFile: { documentType: "GL", periodStart: new Date("2026-04-01"), periodEnd: new Date("2026-10-31") },
  };

  it("passes a chosen month inside the ledger through to the resolver", async () => {
    mockPrisma.erpConnection.findFirst.mockResolvedValue(APR_TO_OCT);
    const res = await runPOST(postReq({ connectionId: "conn-1", year: 2026, month: 8 }));
    expect(res.status).toBe(200);
    expect(mockBuildBusinessContext).toHaveBeenCalledWith({ orgId: "org-1", connectionId: "conn-1", year: 2026, month: 8 });
  });

  it("accepts the first and last month of the ledger", async () => {
    mockPrisma.erpConnection.findFirst.mockResolvedValue(APR_TO_OCT);
    expect((await runPOST(postReq({ connectionId: "conn-1", year: 2026, month: 4 }))).status).toBe(200);
    expect((await runPOST(postReq({ connectionId: "conn-1", year: 2026, month: 10 }))).status).toBe(200);
  });

  it("with no month given, leaves the choice to the resolver (the ledger's latest month, as before)", async () => {
    mockPrisma.erpConnection.findFirst.mockResolvedValue(APR_TO_OCT);
    const res = await runPOST(postReq({ connectionId: "conn-1" }));
    expect(res.status).toBe(200);
    expect(mockBuildBusinessContext).toHaveBeenCalledWith({ orgId: "org-1", connectionId: "conn-1", year: undefined, month: undefined });
  });

  it("400s for a month the ledger does not cover, in plain words, and runs nothing", async () => {
    mockPrisma.erpConnection.findFirst.mockResolvedValue(APR_TO_OCT);
    for (const [year, month] of [[2026, 3], [2026, 11], [2025, 8]]) {
      const res = await runPOST(postReq({ connectionId: "conn-1", year, month }));
      expect(res.status).toBe(400);
    }
    const res = await runPOST(postReq({ connectionId: "conn-1", year: 2026, month: 11 }));
    expect((await res.json()).error).toBe("Nov 2026 is outside this client's ledger, which covers Apr 2026 to Oct 2026.");
    expect(mockBuildBusinessContext).not.toHaveBeenCalled();
    expect(mockPersistRun).not.toHaveBeenCalled();
  });

  it("does not range-check when the ledger has no period dates", async () => {
    mockPrisma.erpConnection.findFirst.mockResolvedValue({
      id: "conn-1", uploadedFile: { documentType: "GL", periodStart: null, periodEnd: null },
    });
    const res = await runPOST(postReq({ connectionId: "conn-1", year: 2026, month: 8 }));
    expect(res.status).toBe(200);
  });

  it("400s for an invalid month instead of quietly running the latest month", async () => {
    mockPrisma.erpConnection.findFirst.mockResolvedValue(APR_TO_OCT);
    const res = await runPOST(postReq({ connectionId: "conn-1", year: 2026, month: 13 }));
    expect(res.status).toBe(400);
    expect(mockBuildBusinessContext).not.toHaveBeenCalled();
  });

  it("400s when only one of year and month is given", async () => {
    mockPrisma.erpConnection.findFirst.mockResolvedValue(APR_TO_OCT);
    expect((await runPOST(postReq({ connectionId: "conn-1", month: 8 }))).status).toBe(400);
    expect((await runPOST(postReq({ connectionId: "conn-1", year: 2026 }))).status).toBe(400);
    expect(mockBuildBusinessContext).not.toHaveBeenCalled();
  });

  it("still runs with the defaults when there is no body at all", async () => {
    const req = { url: "http://localhost/api/v1/investigations/run", method: "POST", json: async () => { throw new Error("no body"); } };
    const res = await runPOST(req as unknown as Parameters<typeof runPOST>[0]);
    expect(res.status).toBe(200);
  });

  it("returns the new run's id and month so the page can show exactly that run", async () => {
    mockPrisma.erpConnection.findFirst.mockResolvedValue(APR_TO_OCT);
    mockBuildBusinessContext.mockResolvedValue({
      organizationId: "org-1", connectionId: "conn-1",
      period: { label: "08-2026" }, snapshotId: "CTX-1", resolvedAt: new Date(),
      isStale: false, capabilities: new Set(),
    });
    mockPersistRun.mockResolvedValue({ runId: "run-aug" });
    const body = await (await runPOST(postReq({ connectionId: "conn-1", year: 2026, month: 8 }))).json();
    expect(body.runId).toBe("run-aug");
    expect(body.period).toBe("08-2026");
  });
});

describe("GET /api/v1/investigations/report — connection scoping", () => {
  it("404s when connectionId belongs to another org", async () => {
    mockPrisma.erpConnection.findFirst.mockResolvedValue(null);
    const res = await reportGET(getReq("http://localhost/api/v1/investigations/report?connectionId=not-mine"));
    expect(res.status).toBe(404);
    expect(mockPrisma.investigationRun.findFirst).not.toHaveBeenCalled();
  });

  it("looks for the client's CURRENT runs by connectionId when given, and returns { run: null } when there are none", async () => {
    mockPrisma.erpConnection.findFirst.mockResolvedValue({ id: "conn-1" });
    mockPrisma.investigationRun.findMany.mockResolvedValue([]);
    const res = await reportGET(getReq("http://localhost/api/v1/investigations/report?connectionId=conn-1"));
    expect(mockPrisma.investigationRun.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { orgId: "org-1", connectionId: "conn-1", status: "CURRENT" } }),
    );
    expect(mockPrisma.investigationRun.findFirst).not.toHaveBeenCalled();
    expect(await res.json()).toEqual({ run: null });
  });

  it("opens on the client's latest MONTH, not the run made most recently (August run after October)", async () => {
    mockPrisma.erpConnection.findFirst.mockResolvedValue({ id: "conn-1" });
    mockPrisma.investigationRun.findMany.mockResolvedValue([
      { id: "run-aug", period: "08-2026", startedAt: new Date("2026-12-19") }, // made most recently
      { id: "run-oct", period: "10-2026", startedAt: new Date("2026-11-10") },
    ]);
    mockPrisma.investigationRun.findFirst.mockResolvedValue(null);
    await reportGET(getReq("http://localhost/api/v1/investigations/report?connectionId=conn-1"));
    expect(mockPrisma.investigationRun.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: "run-oct", orgId: "org-1" } }),
    );
  });

  it("omits connectionId from the filter on the legacy no-param path", async () => {
    mockPrisma.investigationRun.findFirst.mockResolvedValue(null);
    await reportGET(getReq("http://localhost/api/v1/investigations/report"));
    const arg = mockPrisma.investigationRun.findFirst.mock.calls[0][0];
    expect(arg.where).not.toHaveProperty("connectionId");
  });
});

describe("GET /api/v1/investigations/report?runId= — history (Phase 3.6)", () => {
  it("404s when the run belongs to another org (never trust the client)", async () => {
    mockPrisma.investigationRun.findFirst.mockResolvedValue(null);
    const res = await reportGET(getReq("http://localhost/api/v1/investigations/report?runId=someone-elses-run"));
    expect(res.status).toBe(404);
  });

  it("looks up the run by id scoped to the caller's org, ignoring connectionId when runId is given", async () => {
    mockPrisma.investigationRun.findFirst.mockResolvedValue({
      id: "run-old", orgId: "org-1", connectionId: "conn-1", period: "03-2026", status: "SUPERSEDED",
      snapshotId: "CTX-1", resolvedAt: new Date(), completedAt: new Date(),
      healthScore: 90, totalImpactRs: 0, criticalCount: 0, warningCount: 0, opportunityCount: 0,
      executiveSummary: null, investigationsJson: "[]", proactiveObservationJson: null, boardBriefJson: null,
      comparedToRunId: null, newCount: 0, carriedCount: 0, resolvedCount: 0, resolvedRs: 0,
      findings: [],
    });
    const res = await reportGET(getReq("http://localhost/api/v1/investigations/report?runId=run-old&connectionId=conn-2"));
    expect(res.status).toBe(200);
    expect(mockPrisma.investigationRun.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: "run-old", orgId: "org-1" } }),
    );
    expect(mockPrisma.erpConnection.findFirst).not.toHaveBeenCalled();
    const body = await res.json();
    expect(body.run.status).toBe("SUPERSEDED");
  });

  it("surfaces findings this run resolved on its comparedToRunId as resolvedFindings", async () => {
    mockPrisma.investigationRun.findFirst.mockResolvedValue({
      id: "run-new", orgId: "org-1", connectionId: "conn-1", period: "05-2026", status: "CURRENT",
      snapshotId: "CTX-2", resolvedAt: new Date(), completedAt: new Date(),
      healthScore: 100, totalImpactRs: 0, criticalCount: 0, warningCount: 0, opportunityCount: 0,
      executiveSummary: null, investigationsJson: "[]", proactiveObservationJson: null, boardBriefJson: null,
      comparedToRunId: "run-prior", newCount: 0, carriedCount: 0, resolvedCount: 1, resolvedRs: 15000,
      findings: [],
    });
    mockPrisma.investigationFinding.findMany.mockResolvedValue([
      { id: "f1", code: "GST-ITC-002", title: "not filed", category: "compliance", impactRs: 15000, resolvedAt: new Date() },
    ]);

    const res = await reportGET(getReq("http://localhost/api/v1/investigations/report?runId=run-new"));
    expect(mockPrisma.investigationFinding.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { runId: "run-prior", status: "resolved" } }),
    );
    const body = await res.json();
    expect(body.run.resolvedFindings).toHaveLength(1);
    expect(body.run.resolvedRs).toBe(15000);
  });

  it("does not query resolved findings when comparedToRunId is null (a client's first run)", async () => {
    mockPrisma.investigationRun.findFirst.mockResolvedValue({
      id: "run-first", orgId: "org-1", connectionId: "conn-1", period: "05-2026", status: "CURRENT",
      snapshotId: "CTX-1", resolvedAt: new Date(), completedAt: new Date(),
      healthScore: 100, totalImpactRs: 0, criticalCount: 0, warningCount: 0, opportunityCount: 0,
      executiveSummary: null, investigationsJson: "[]", proactiveObservationJson: null, boardBriefJson: null,
      comparedToRunId: null, newCount: 0, carriedCount: 0, resolvedCount: 0, resolvedRs: 0,
      findings: [],
    });
    const res = await reportGET(getReq("http://localhost/api/v1/investigations/report?runId=run-first"));
    expect(mockPrisma.investigationFinding.findMany).not.toHaveBeenCalled();
    const body = await res.json();
    expect(body.run.resolvedFindings).toEqual([]);
  });
});

describe("GET /api/v1/investigations/report/export — which run becomes the PDF", () => {
  const RUN = {
    id: "run-aug", orgId: "org-1", connectionId: null, period: "08-2026", status: "CURRENT",
    healthScore: 90, executiveSummary: "ok", boardBriefJson: null, findings: [],
  };

  it("renders exactly the run the page is showing when given runId, scoped to the caller's org", async () => {
    mockPrisma.investigationRun.findFirst.mockResolvedValue(RUN);
    const res = await exportGET(getReq("http://localhost/api/v1/investigations/report/export?runId=run-aug"));
    expect(res.status).toBe(200);
    expect(mockPrisma.investigationRun.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: "run-aug", orgId: "org-1" } }),
    );
    expect(res.headers.get("Content-Disposition")).toContain("AcctQAI-Health-Check-08-2026.pdf");
  });

  it("404s for a runId that is not this org's", async () => {
    mockPrisma.investigationRun.findFirst.mockResolvedValue(null);
    const res = await exportGET(getReq("http://localhost/api/v1/investigations/report/export?runId=someone-elses-run"));
    expect(res.status).toBe(404);
  });

  it("with only connectionId, renders the client's latest MONTH, not the run made most recently", async () => {
    mockPrisma.erpConnection.findFirst.mockResolvedValue({ id: "conn-1" });
    mockPrisma.investigationRun.findMany.mockResolvedValue([
      { id: "run-aug", period: "08-2026", startedAt: new Date("2026-12-19") },
      { id: "run-oct", period: "10-2026", startedAt: new Date("2026-11-10") },
    ]);
    mockPrisma.investigationRun.findFirst.mockResolvedValue({ ...RUN, id: "run-oct", period: "10-2026" });
    const res = await exportGET(getReq("http://localhost/api/v1/investigations/report/export?connectionId=conn-1"));
    expect(res.status).toBe(200);
    expect(mockPrisma.investigationRun.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: "run-oct", orgId: "org-1" } }),
    );
  });

  it("404s when connectionId belongs to another org", async () => {
    mockPrisma.erpConnection.findFirst.mockResolvedValue(null);
    const res = await exportGET(getReq("http://localhost/api/v1/investigations/report/export?connectionId=not-mine"));
    expect(res.status).toBe(404);
    expect(mockPrisma.investigationRun.findFirst).not.toHaveBeenCalled();
  });
});

describe("GET /api/v1/investigations/history", () => {
  it("404s when connectionId belongs to another org", async () => {
    mockPrisma.erpConnection.findFirst.mockResolvedValue(null);
    const res = await historyGET(getReq("http://localhost/api/v1/investigations/history?connectionId=not-mine"));
    expect(res.status).toBe(404);
    expect(mockPrisma.investigationRun.findMany).not.toHaveBeenCalled();
  });

  it("scopes the list by orgId + connectionId and orders newest first", async () => {
    mockPrisma.erpConnection.findFirst.mockResolvedValue({ id: "conn-1" });
    mockPrisma.investigationRun.findMany.mockResolvedValue([]);
    await historyGET(getReq("http://localhost/api/v1/investigations/history?connectionId=conn-1"));
    expect(mockPrisma.investigationRun.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where:   { orgId: "org-1", connectionId: "conn-1" },
        orderBy: { startedAt: "desc" },
        take:    12,
      }),
    );
  });

  it("shapes each run with counts + resolvedRs from the persisted columns", async () => {
    mockPrisma.erpConnection.findFirst.mockResolvedValue({ id: "conn-1" });
    mockPrisma.investigationRun.findMany.mockResolvedValue([{
      id: "run-1", period: "05-2026", startedAt: new Date("2026-05-15"), status: "CURRENT",
      healthScore: 80, totalImpactRs: 15000, criticalCount: 1,
      newCount: 1, carriedCount: 0, resolvedCount: 1, resolvedRs: 5000,
    }]);
    const res = await historyGET(getReq("http://localhost/api/v1/investigations/history?connectionId=conn-1"));
    const body = await res.json();
    expect(body.runs).toEqual([{
      runId: "run-1", period: "05-2026", startedAt: "2026-05-15T00:00:00.000Z", status: "CURRENT",
      healthScore: 80, totalImpactRs: 15000, criticalCount: 1,
      counts: { new: 1, carried: 0, resolved: 1 }, resolvedRs: 5000,
    }]);
  });

  it("caps limit at MAX_LIMIT rather than trusting an arbitrary client-supplied value", async () => {
    mockPrisma.investigationRun.findMany.mockResolvedValue([]);
    await historyGET(getReq("http://localhost/api/v1/investigations/history?limit=9999"));
    expect(mockPrisma.investigationRun.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ take: 60 }),
    );
  });
});

describe("GET /api/v1/investigations/clients", () => {
  it("only requests ACTIVE connections with a GL uploadedFile", async () => {
    mockPrisma.erpConnection.findMany.mockResolvedValue([]);
    await clientsGET({} as never);
    expect(mockPrisma.erpConnection.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          orgId: "org-1", status: "ACTIVE",
          uploadedFile: { documentType: "GL" },
        }),
      }),
    );
  });

  it("shapes the response as { clients: [...] }", async () => {
    mockPrisma.erpConnection.findMany.mockResolvedValue([
      { id: "conn-1", displayName: "Mahalaxmi Steel — May", uploadedFile: { periodStart: new Date("2026-05-01"), periodEnd: new Date("2026-05-31") } },
    ]);
    const res = await clientsGET({} as never);
    const body = await res.json();
    expect(body.clients).toEqual([
      {
        connectionId: "conn-1", displayName: "Mahalaxmi Steel — May", periodStart: "2026-05-01", periodEnd: "2026-05-31",
        runnableMonths: [{ year: 2026, month: 5, label: "May 2026" }],
      },
    ]);
  });

  it("lists every month the ledger covers, newest first, so the page can offer them", async () => {
    mockPrisma.erpConnection.findMany.mockResolvedValue([
      { id: "conn-1", displayName: "Apr to Oct", uploadedFile: { periodStart: new Date("2026-04-01"), periodEnd: new Date("2026-10-31") } },
    ]);
    const body = await (await clientsGET({} as never)).json();
    expect(body.clients[0].runnableMonths.map((m: { label: string }) => m.label)).toEqual([
      "Oct 2026", "Sep 2026", "Aug 2026", "Jul 2026", "Jun 2026", "May 2026", "Apr 2026",
    ]);
    expect(body.clients[0].runnableMonths[2]).toEqual({ year: 2026, month: 8, label: "Aug 2026" });
  });

  it("spans a financial year across the calendar year boundary", async () => {
    mockPrisma.erpConnection.findMany.mockResolvedValue([
      { id: "conn-1", displayName: "FY", uploadedFile: { periodStart: new Date("2025-11-01"), periodEnd: new Date("2026-02-28") } },
    ]);
    const body = await (await clientsGET({} as never)).json();
    expect(body.clients[0].runnableMonths.map((m: { label: string }) => m.label)).toEqual([
      "Feb 2026", "Jan 2026", "Dec 2025", "Nov 2025",
    ]);
  });

  it("offers no months when the ledger has no period dates (the page then sends none)", async () => {
    mockPrisma.erpConnection.findMany.mockResolvedValue([
      { id: "conn-1", displayName: "Undated", uploadedFile: { periodStart: null, periodEnd: null } },
    ]);
    const body = await (await clientsGET({} as never)).json();
    expect(body.clients[0].runnableMonths).toEqual([]);
  });

  it("offers the single known month when only one end of the period is known", async () => {
    mockPrisma.erpConnection.findMany.mockResolvedValue([
      { id: "conn-1", displayName: "End only", uploadedFile: { periodStart: null, periodEnd: new Date("2026-10-31") } },
    ]);
    const body = await (await clientsGET({} as never)).json();
    expect(body.clients[0].runnableMonths).toEqual([{ year: 2026, month: 10, label: "Oct 2026" }]);
  });
});
