import { describe, it, expect, vi, beforeEach } from "vitest";

const { mockPrisma } = vi.hoisted(() => ({
  mockPrisma: {
    erpConnection:        { findMany: vi.fn() },
    investigationRun:     { findMany: vi.fn() },
    investigationFinding: { groupBy: vi.fn() },
  },
}));

vi.mock("@/lib/auth", () => ({ validateRequest: vi.fn() }));
vi.mock("@aiql/db",   () => ({ prisma: mockPrisma }));

import { validateRequest } from "@/lib/auth";
import { GET } from "@/app/api/v1/practice/overview/route";

const validateRequestMock = validateRequest as ReturnType<typeof vi.fn>;
const AUTH = { user: { id: "u1", orgId: "org-1", email: "ca@test.in" } };

function req(url = "http://localhost/api/v1/practice/overview") {
  return { url } as Parameters<typeof GET>[0];
}

beforeEach(() => {
  vi.clearAllMocks();
  validateRequestMock.mockResolvedValue(AUTH);
  mockPrisma.investigationRun.findMany.mockResolvedValue([]);
  mockPrisma.investigationFinding.groupBy.mockResolvedValue([]);
});

const GL = { documentType: "GL", periodStart: null, periodEnd: null };

describe("GET /api/v1/practice/overview", () => {
  it("401s when unauthenticated", async () => {
    validateRequestMock.mockResolvedValue({ user: null });
    const res = await GET(req());
    expect(res.status).toBe(401);
  });

  it("only includes ACTIVE connections holding a GL upload as client rows", async () => {
    mockPrisma.erpConnection.findMany.mockResolvedValue([
      { id: "c-gl",   displayName: "Client A", uploadedFile: { documentType: "GL",       periodStart: null, periodEnd: null }, workspaceDocuments: [] },
      { id: "c-2b",   displayName: "Stray 2B", uploadedFile: { documentType: "GSTR_2B",  periodStart: null, periodEnd: null }, workspaceDocuments: [] },
      { id: "c-none", displayName: "Pending",  uploadedFile: null, workspaceDocuments: [] },
    ]);

    const res = await GET(req());
    const body = await res.json();
    expect(body.clients).toHaveLength(1);
    expect(body.clients[0].connectionId).toBe("c-gl");
    expect(body.clients[0].hasGl).toBe(true);
  });

  it("marks hasGstr2b true only when a GSTR-2B upload's period overlaps the GL's period", async () => {
    mockPrisma.erpConnection.findMany.mockResolvedValue([
      {
        id: "c-may", displayName: "May Client",
        uploadedFile: { documentType: "GL", periodStart: new Date("2026-05-01"), periodEnd: new Date("2026-05-31") },
        workspaceDocuments: [],
      },
      {
        id: "c-2b-may", displayName: "2B May",
        uploadedFile: { documentType: "GSTR_2B", periodStart: new Date("2026-05-01"), periodEnd: new Date("2026-05-31") },
        workspaceDocuments: [],
      },
      {
        id: "c-jun", displayName: "June Client",
        uploadedFile: { documentType: "GL", periodStart: new Date("2026-06-01"), periodEnd: new Date("2026-06-30") },
        workspaceDocuments: [],
      },
    ]);

    const res = await GET(req());
    const body = await res.json();
    const may = body.clients.find((c: { connectionId: string }) => c.connectionId === "c-may");
    const jun = body.clients.find((c: { connectionId: string }) => c.connectionId === "c-jun");
    expect(may.hasGstr2b).toBe(true);
    expect(jun.hasGstr2b).toBe(false);
  });

  it("never queries per-client — a fixed number of DB round trips regardless of client count", async () => {
    mockPrisma.erpConnection.findMany.mockResolvedValue(
      Array.from({ length: 50 }, (_, i) => ({
        id: `c-${i}`, displayName: `Client ${i}`,
        uploadedFile: { documentType: "GL", periodStart: null, periodEnd: null },
        workspaceDocuments: [],
      })),
    );
    mockPrisma.investigationRun.findMany.mockResolvedValue(
      Array.from({ length: 50 }, (_, i) => ({
        id: `run-${i}`, connectionId: `c-${i}`, period: "05-2026", startedAt: new Date(),
        healthScore: 80, totalImpactRs: i * 100, criticalCount: i % 3, warningCount: 0, opportunityCount: 0,
      })),
    );

    await GET(req());
    expect(mockPrisma.erpConnection.findMany).toHaveBeenCalledTimes(1);
    expect(mockPrisma.investigationRun.findMany).toHaveBeenCalledTimes(1);
    expect(mockPrisma.investigationFinding.groupBy).toHaveBeenCalledTimes(1);
  });

  it("sorts by criticalCount desc, then totalImpactRs desc", async () => {
    mockPrisma.erpConnection.findMany.mockResolvedValue([
      { id: "a", displayName: "A", uploadedFile: { documentType: "GL", periodStart: null, periodEnd: null }, workspaceDocuments: [] },
      { id: "b", displayName: "B", uploadedFile: { documentType: "GL", periodStart: null, periodEnd: null }, workspaceDocuments: [] },
      { id: "c", displayName: "C", uploadedFile: { documentType: "GL", periodStart: null, periodEnd: null }, workspaceDocuments: [] },
    ]);
    mockPrisma.investigationRun.findMany.mockResolvedValue([
      { id: "r-a", connectionId: "a", period: "05-2026", startedAt: new Date(), healthScore: 90, totalImpactRs: 1000, criticalCount: 0, warningCount: 0, opportunityCount: 0 },
      { id: "r-b", connectionId: "b", period: "05-2026", startedAt: new Date(), healthScore: 60, totalImpactRs: 5000, criticalCount: 2, warningCount: 0, opportunityCount: 0 },
      { id: "r-c", connectionId: "c", period: "05-2026", startedAt: new Date(), healthScore: 60, totalImpactRs: 9000, criticalCount: 2, warningCount: 0, opportunityCount: 0 },
    ]);

    const res = await GET(req());
    const body = await res.json();
    expect(body.clients.map((c: { connectionId: string }) => c.connectionId)).toEqual(["c", "b", "a"]);
  });

  it("shapes summary correctly, including clients that have never been run", async () => {
    mockPrisma.erpConnection.findMany.mockResolvedValue([
      { id: "a", displayName: "A", uploadedFile: { documentType: "GL", periodStart: null, periodEnd: null }, workspaceDocuments: [] },
      { id: "b", displayName: "B", uploadedFile: { documentType: "GL", periodStart: null, periodEnd: null }, workspaceDocuments: [] },
    ]);
    mockPrisma.investigationRun.findMany.mockResolvedValue([
      { id: "r-a", connectionId: "a", period: "05-2026", startedAt: new Date(), healthScore: 90, totalImpactRs: 1000, criticalCount: 0, warningCount: 0, opportunityCount: 0 },
    ]);

    const res = await GET(req());
    const body = await res.json();
    expect(body.summary).toEqual({ totalClients: 2, neverRunCount: 1, totalAtRiskRs: 1000 });
    const b = body.clients.find((c: { connectionId: string }) => c.connectionId === "b");
    expect(b.lastRunAt).toBeNull();
    expect(b.openFindingsCount).toBe(0);
  });

  // A CA can run any month of a ledger in any order. The row is the client's
  // latest MONTH, not whichever run was made most recently.
  describe("which run a client's row shows", () => {
    const OCT = { id: "r-oct", connectionId: "a", period: "10-2026", startedAt: new Date("2026-11-10T00:00:00Z"), healthScore: 40, totalImpactRs: 90000, criticalCount: 3, warningCount: 1, opportunityCount: 0 };
    const AUG = { id: "r-aug", connectionId: "a", period: "08-2026", startedAt: new Date("2026-12-19T00:00:00Z"), healthScore: 95, totalImpactRs: 500,   criticalCount: 0, warningCount: 0, opportunityCount: 0 };

    it("running August AFTER October leaves the row on October (its counts, its ₹, its date)", async () => {
      mockPrisma.erpConnection.findMany.mockResolvedValue([{ id: "a", displayName: "A", uploadedFile: GL, workspaceDocuments: [] }]);
      mockPrisma.investigationRun.findMany.mockResolvedValue([AUG, OCT]); // August was made more recently
      mockPrisma.investigationFinding.groupBy.mockResolvedValue([
        { runId: "r-oct", _count: { _all: 4 } },
        { runId: "r-aug", _count: { _all: 0 } },
      ]);

      const res = await GET(req());
      const body = await res.json();
      expect(body.clients).toHaveLength(1);
      expect(body.clients[0]).toMatchObject({
        connectionId: "a", period: "10-2026", lastRunAt: "2026-11-10T00:00:00.000Z",
        criticalCount: 3, warningCount: 1, totalImpactRs: 90000, healthScore: 40, openFindingsCount: 4,
      });
      // The firm-wide total counts October's ₹ once, and nothing from August.
      expect(body.summary.totalAtRiskRs).toBe(90000);
    });

    it("counts open findings only for the chosen (latest month) runs", async () => {
      mockPrisma.erpConnection.findMany.mockResolvedValue([{ id: "a", displayName: "A", uploadedFile: GL, workspaceDocuments: [] }]);
      mockPrisma.investigationRun.findMany.mockResolvedValue([AUG, OCT]);
      await GET(req());
      expect(mockPrisma.investigationFinding.groupBy).toHaveBeenCalledWith(
        expect.objectContaining({ where: { runId: { in: ["r-oct"] }, status: "open" } }),
      );
    });

    it("orders months by time across a year boundary (12-2025 is before 02-2026)", async () => {
      mockPrisma.erpConnection.findMany.mockResolvedValue([{ id: "a", displayName: "A", uploadedFile: GL, workspaceDocuments: [] }]);
      mockPrisma.investigationRun.findMany.mockResolvedValue([
        { ...OCT, id: "r-dec-25", period: "12-2025", startedAt: new Date("2026-03-01T00:00:00Z") },
        { ...OCT, id: "r-feb-26", period: "02-2026", startedAt: new Date("2026-02-20T00:00:00Z") },
      ]);
      const body = await (await GET(req())).json();
      expect(body.clients[0].period).toBe("02-2026");
    });

    it("keeps each client's row to that client's own runs", async () => {
      mockPrisma.erpConnection.findMany.mockResolvedValue([
        { id: "a", displayName: "A", uploadedFile: GL, workspaceDocuments: [] },
        { id: "b", displayName: "B", uploadedFile: GL, workspaceDocuments: [] },
      ]);
      mockPrisma.investigationRun.findMany.mockResolvedValue([
        OCT,
        { ...AUG, id: "r-b-aug", connectionId: "b" }, // B has only ever been run for August
      ]);
      const body = await (await GET(req())).json();
      const a = body.clients.find((c: { connectionId: string }) => c.connectionId === "a");
      const b = body.clients.find((c: { connectionId: string }) => c.connectionId === "b");
      expect(a.period).toBe("10-2026");
      expect(b.period).toBe("08-2026");
    });

    it("asks only for CURRENT runs of this org's client books", async () => {
      mockPrisma.erpConnection.findMany.mockResolvedValue([
        { id: "a",    displayName: "A",        uploadedFile: GL, workspaceDocuments: [] },
        { id: "c-2b", displayName: "Stray 2B", uploadedFile: { documentType: "GSTR_2B", periodStart: null, periodEnd: null }, workspaceDocuments: [] },
      ]);
      await GET(req());
      expect(mockPrisma.investigationRun.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { orgId: "org-1", status: "CURRENT", connectionId: { in: ["a"] } } }),
      );
    });
  });

  it("caps limit at 50 regardless of a larger requested value", async () => {
    mockPrisma.erpConnection.findMany.mockResolvedValue(
      Array.from({ length: 5 }, (_, i) => ({
        id: `c-${i}`, displayName: `Client ${i}`,
        uploadedFile: { documentType: "GL", periodStart: null, periodEnd: null }, workspaceDocuments: [],
      })),
    );
    const res = await GET(req("http://localhost/api/v1/practice/overview?limit=9999"));
    const body = await res.json();
    expect(body.pagination.limit).toBe(50);
  });
});
