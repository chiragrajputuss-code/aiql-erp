import { describe, it, expect, vi, beforeEach, afterAll } from "vitest";

// Hoisted mocks (vi.mock factories run before module code)
const { mockPrisma } = vi.hoisted(() => ({
  mockPrisma: {
    erpConnection: { findMany: vi.fn() },
    vendorComplianceRecord: { count: vi.fn().mockResolvedValue(0) },
    $queryRawUnsafe: vi.fn().mockResolvedValue([]),
  },
}));

vi.mock("@aiql/db", () => ({ prisma: mockPrisma }));
vi.mock("@aiql/doc-parsers", () => ({ parseGstr2B: (rows: unknown[]) => rows }));
vi.mock("@aiql/investigation-engine", async () => {
  const actual = await vi.importActual<typeof import("@aiql/investigation-engine")>("@aiql/investigation-engine");
  return { ...actual, getDefaultProfile: () => ({ id: "indian-sme-default" }) };
});

import { buildBusinessContext, AmbiguousItcSourceError } from "../context-resolver";

const ORG = "org-1";

// A minimal ErpConnection row shaped the way gatherDataSources reads it —
// one uploadedFile, no workspaceDocuments (the common case).
function conn(opts: {
  id: string;
  documentType: "GL" | "GSTR_2B";
  tableName?: string;
  periodStart: string;
  periodEnd: string;
  createdAt?: string;
}) {
  return {
    id: opts.id,
    uploadedFile: {
      documentType: opts.documentType,
      tableName:    opts.tableName ?? `upload_${opts.id}`,
      periodStart:  new Date(opts.periodStart),
      periodEnd:    new Date(opts.periodEnd),
      createdAt:    new Date(opts.createdAt ?? opts.periodStart),
    },
    workspaceDocuments: [],
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  mockPrisma.vendorComplianceRecord.count.mockResolvedValue(0);
  mockPrisma.$queryRawUnsafe.mockResolvedValue([]);
});

describe("buildBusinessContext — legacy path (no connectionId given)", () => {
  it("picks the org's latest GL and sets connectionId on the returned context", async () => {
    mockPrisma.erpConnection.findMany.mockResolvedValue([
      conn({ id: "gl-1", documentType: "GL", periodStart: "2026-05-01", periodEnd: "2026-05-31" }),
    ]);
    const ctx = await buildBusinessContext({ orgId: ORG });
    expect(ctx.connectionId).toBe("gl-1");
    expect(ctx.period.label).toBe("05-2026");
  });

  it("falls back to the most recent GSTR-2B of any period when none covers the requested month (single-business behaviour preserved)", async () => {
    mockPrisma.erpConnection.findMany.mockResolvedValue([
      conn({ id: "gl-1",  documentType: "GL",      periodStart: "2026-05-01", periodEnd: "2026-05-31" }),
      conn({ id: "itc-1", documentType: "GSTR_2B", periodStart: "2026-03-01", periodEnd: "2026-03-31" }),
    ]);
    const ctx = await buildBusinessContext({ orgId: ORG, year: 2026, month: 5 });
    expect(ctx.itc).not.toBeNull();
  });

  it("has no GL at all -> connectionId is null, no GL capability", async () => {
    mockPrisma.erpConnection.findMany.mockResolvedValue([]);
    const ctx = await buildBusinessContext({ orgId: ORG });
    expect(ctx.connectionId).toBeNull();
    expect(ctx.gl).toBeNull();
  });
});

describe("buildBusinessContext — explicit connectionId (practice mode)", () => {
  it("investigates the requested client's GL, not just the org's latest", async () => {
    mockPrisma.erpConnection.findMany.mockResolvedValue([
      conn({ id: "gl-A", documentType: "GL", periodStart: "2026-05-01", periodEnd: "2026-05-31", createdAt: "2026-05-01" }),
      conn({ id: "gl-B", documentType: "GL", periodStart: "2026-05-01", periodEnd: "2026-05-31", createdAt: "2026-06-01" }), // uploaded later
    ]);
    const ctx = await buildBusinessContext({ orgId: ORG, connectionId: "gl-A" });
    expect(ctx.connectionId).toBe("gl-A");
  });

  it("throws if the requested connection has no GL upload", async () => {
    mockPrisma.erpConnection.findMany.mockResolvedValue([]);
    await expect(buildBusinessContext({ orgId: ORG, connectionId: "does-not-exist" }))
      .rejects.toThrow(/No GL upload found/);
  });

  it("matches an unambiguous single GSTR-2B for the client's period", async () => {
    mockPrisma.erpConnection.findMany.mockResolvedValue([
      conn({ id: "gl-A",  documentType: "GL",      periodStart: "2026-05-01", periodEnd: "2026-05-31" }),
      conn({ id: "itc-A", documentType: "GSTR_2B", periodStart: "2026-05-01", periodEnd: "2026-05-31" }),
    ]);
    const ctx = await buildBusinessContext({ orgId: ORG, connectionId: "gl-A" });
    expect(ctx.itc).not.toBeNull();
    expect(ctx.itc!.getConnectionId()).toBe("itc-A");
  });

  it("CORRECTNESS: throws rather than silently pairing client A's GL with client B's GSTR-2B", async () => {
    // Two different clients (gl-A, gl-B) each have a GSTR-2B covering the
    // same month. Investigating gl-A must not silently pick either one.
    mockPrisma.erpConnection.findMany.mockResolvedValue([
      conn({ id: "gl-A",  documentType: "GL",      periodStart: "2026-05-01", periodEnd: "2026-05-31" }),
      conn({ id: "gl-B",  documentType: "GL",      periodStart: "2026-05-01", periodEnd: "2026-05-31" }),
      conn({ id: "itc-A", documentType: "GSTR_2B", periodStart: "2026-05-01", periodEnd: "2026-05-31" }),
      conn({ id: "itc-B", documentType: "GSTR_2B", periodStart: "2026-05-01", periodEnd: "2026-05-31" }),
    ]);
    await expect(buildBusinessContext({ orgId: ORG, connectionId: "gl-A" }))
      .rejects.toThrow(AmbiguousItcSourceError);
  });

  it("no period-covering GSTR-2B for the client -> no ITC capability, never reaches for another client's stale data", async () => {
    mockPrisma.erpConnection.findMany.mockResolvedValue([
      conn({ id: "gl-A",  documentType: "GL",      periodStart: "2026-05-01", periodEnd: "2026-05-31" }),
      // Some OTHER client's old GSTR-2B, unrelated period-wise reach risk.
      conn({ id: "itc-X", documentType: "GSTR_2B", periodStart: "2026-01-01", periodEnd: "2026-01-31", createdAt: "2026-06-01" }),
    ]);
    const ctx = await buildBusinessContext({ orgId: ORG, connectionId: "gl-A", year: 2026, month: 5 });
    expect(ctx.itc).toBeNull(); // NOT itc-X
  });
});

// A client's book with GSTR-2B files attached to it (WorkspaceDocuments).
function book(id: string, twoB: Array<{ start: string; end: string; table?: string; createdAt?: string }>) {
  return {
    id,
    uploadedFile: { documentType: "GL", tableName: `upload_${id}`, periodStart: new Date("2026-04-01"), periodEnd: new Date("2026-10-31"), createdAt: new Date("2026-11-01") },
    workspaceDocuments: twoB.map((d, i) => ({
      documentType: "GSTR_2B", tableName: d.table ?? `doc_${id}_${i}`,
      periodStart: new Date(d.start), periodEnd: new Date(d.end), createdAt: new Date(d.createdAt ?? "2026-11-01"),
    })),
  };
}

describe("buildBusinessContext — GSTR-2B attached to a client's own book", () => {
  it("uses the client's attached 2B even when other clients have one for the same month", async () => {
    mockPrisma.erpConnection.findMany.mockResolvedValue([
      book("gl-A", [{ start: "2026-10-01", end: "2026-10-31", table: "doc_A_oct" }]),
      book("gl-B", [{ start: "2026-10-01", end: "2026-10-31", table: "doc_B_oct" }]),
    ]);
    const ctx = await buildBusinessContext({ orgId: ORG, connectionId: "gl-B", year: 2026, month: 10 });
    expect(ctx.itc).not.toBeNull();
    expect(ctx.itc!.getConnectionId()).toBe("gl-B");
    await ctx.itc!.getRows();
    expect(mockPrisma.$queryRawUnsafe.mock.calls.some((c) => String(c[0]).includes("doc_B_oct"))).toBe(true);
    expect(mockPrisma.$queryRawUnsafe.mock.calls.some((c) => String(c[0]).includes("doc_A_oct"))).toBe(false);
  });

  it("CORRECTNESS: never uses a 2B attached to another client's book", async () => {
    mockPrisma.erpConnection.findMany.mockResolvedValue([
      book("gl-A", []),
      book("gl-B", [{ start: "2026-10-01", end: "2026-10-31" }]),
    ]);
    const ctx = await buildBusinessContext({ orgId: ORG, connectionId: "gl-A", year: 2026, month: 10 });
    expect(ctx.itc).toBeNull();
  });

  it("a re-upload for the same client and month resolves to the newest file", async () => {
    mockPrisma.erpConnection.findMany.mockResolvedValue([
      book("gl-A", [
        { start: "2026-10-01", end: "2026-10-31", table: "doc_old", createdAt: "2026-11-02" },
        { start: "2026-10-01", end: "2026-10-31", table: "doc_new", createdAt: "2026-11-20" },
      ]),
    ]);
    const ctx = await buildBusinessContext({ orgId: ORG, connectionId: "gl-A", year: 2026, month: 10 });
    await ctx.itc!.getRows();
    expect(mockPrisma.$queryRawUnsafe.mock.calls.some((c) => String(c[0]).includes("doc_new"))).toBe(true);
  });

  it("builds late-filer history from the client's own earlier months", async () => {
    mockPrisma.erpConnection.findMany.mockResolvedValue([
      book("gl-A", [
        { start: "2026-08-01", end: "2026-08-31", table: "doc_A_aug" },
        { start: "2026-09-01", end: "2026-09-30", table: "doc_A_sep" },
        { start: "2026-10-01", end: "2026-10-31", table: "doc_A_oct" },
      ]),
      book("gl-B", [{ start: "2026-09-01", end: "2026-09-30", table: "doc_B_sep" }]),
    ]);
    const ctx = await buildBusinessContext({ orgId: ORG, connectionId: "gl-A", year: 2026, month: 10 });
    await ctx.itc!.getTrailingRows(6);
    const tables = mockPrisma.$queryRawUnsafe.mock.calls.map((c) => String(c[0]));
    expect(tables.some((t) => t.includes("doc_A_aug"))).toBe(true);
    expect(tables.some((t) => t.includes("doc_A_sep"))).toBe(true);
    expect(tables.some((t) => t.includes("doc_B_sep"))).toBe(false);
  });
});

describe("buildBusinessContext — itc.getTrailingRows (Phase 3.4)", () => {
  // parseGstr2B is mocked as identity, so we can tag rows by their source
  // table to prove which months actually got pulled in.
  function mockRowsPerTable(map: Record<string, unknown[]>) {
    mockPrisma.$queryRawUnsafe.mockImplementation((sql: string) => {
      const m = /FROM "([^"]+)"/.exec(sql);
      const table = m?.[1] ?? "";
      return Promise.resolve(map[table] ?? []);
    });
  }

  it("pulls prior months' rows, oldest first, excluding the current period", async () => {
    mockPrisma.erpConnection.findMany.mockResolvedValue([
      conn({ id: "gl-A",  documentType: "GL",      periodStart: "2026-05-01", periodEnd: "2026-05-31" }),
      conn({ id: "itc-05", documentType: "GSTR_2B", periodStart: "2026-05-01", periodEnd: "2026-05-31", tableName: "t05" }),
      conn({ id: "itc-04", documentType: "GSTR_2B", periodStart: "2026-04-01", periodEnd: "2026-04-30", tableName: "t04" }),
      conn({ id: "itc-03", documentType: "GSTR_2B", periodStart: "2026-03-01", periodEnd: "2026-03-31", tableName: "t03" }),
    ]);
    mockRowsPerTable({
      t05: [{ tag: "may" }],   // current period — must NOT appear in trailing
      t04: [{ tag: "apr" }],
      t03: [{ tag: "mar" }],
    });

    const ctx = await buildBusinessContext({ orgId: ORG, connectionId: "gl-A", year: 2026, month: 5 });
    const trailing = await ctx.itc!.getTrailingRows(6);

    expect(trailing).toEqual([{ tag: "mar" }, { tag: "apr" }]); // oldest first, no "may"
  });

  it("skips a month with no GSTR-2B uploaded, rather than erroring", async () => {
    mockPrisma.erpConnection.findMany.mockResolvedValue([
      conn({ id: "gl-A",  documentType: "GL",      periodStart: "2026-05-01", periodEnd: "2026-05-31" }),
      conn({ id: "itc-05", documentType: "GSTR_2B", periodStart: "2026-05-01", periodEnd: "2026-05-31", tableName: "t05" }),
      // April missing entirely.
      conn({ id: "itc-03", documentType: "GSTR_2B", periodStart: "2026-03-01", periodEnd: "2026-03-31", tableName: "t03" }),
    ]);
    mockRowsPerTable({ t05: [{ tag: "may" }], t03: [{ tag: "mar" }] });

    const ctx = await buildBusinessContext({ orgId: ORG, connectionId: "gl-A", year: 2026, month: 5 });
    const trailing = await ctx.itc!.getTrailingRows(6);
    expect(trailing).toEqual([{ tag: "mar" }]);
  });

  it("CORRECTNESS: skips an ambiguous month (two clients' filings) rather than guessing", async () => {
    mockPrisma.erpConnection.findMany.mockResolvedValue([
      conn({ id: "gl-A",   documentType: "GL",      periodStart: "2026-05-01", periodEnd: "2026-05-31" }),
      conn({ id: "itc-05", documentType: "GSTR_2B", periodStart: "2026-05-01", periodEnd: "2026-05-31", tableName: "t05" }),
      // Two DIFFERENT clients' April filings — ambiguous, must be skipped.
      conn({ id: "itc-04a", documentType: "GSTR_2B", periodStart: "2026-04-01", periodEnd: "2026-04-30", tableName: "t04a" }),
      conn({ id: "itc-04b", documentType: "GSTR_2B", periodStart: "2026-04-01", periodEnd: "2026-04-30", tableName: "t04b" }),
      conn({ id: "itc-03",  documentType: "GSTR_2B", periodStart: "2026-03-01", periodEnd: "2026-03-31", tableName: "t03" }),
    ]);
    mockRowsPerTable({
      t05: [{ tag: "may" }], t04a: [{ tag: "apr-A" }], t04b: [{ tag: "apr-B" }], t03: [{ tag: "mar" }],
    });

    const ctx = await buildBusinessContext({ orgId: ORG, connectionId: "gl-A", year: 2026, month: 5 });
    const trailing = await ctx.itc!.getTrailingRows(6);
    // April excluded entirely — neither apr-A nor apr-B guessed.
    expect(trailing).toEqual([{ tag: "mar" }]);
  });

  it("returns an empty array (never throws) when nothing is available", async () => {
    mockPrisma.erpConnection.findMany.mockResolvedValue([
      conn({ id: "gl-A",  documentType: "GL",      periodStart: "2026-05-01", periodEnd: "2026-05-31" }),
      conn({ id: "itc-05", documentType: "GSTR_2B", periodStart: "2026-05-01", periodEnd: "2026-05-31" }),
    ]);
    const ctx = await buildBusinessContext({ orgId: ORG, connectionId: "gl-A", year: 2026, month: 5 });
    await expect(ctx.itc!.getTrailingRows(6)).resolves.toEqual([]);
  });

  it("memoizes: a second call for the same `periods` does not re-query", async () => {
    mockPrisma.erpConnection.findMany.mockResolvedValue([
      conn({ id: "gl-A",  documentType: "GL",      periodStart: "2026-05-01", periodEnd: "2026-05-31" }),
      conn({ id: "itc-05", documentType: "GSTR_2B", periodStart: "2026-05-01", periodEnd: "2026-05-31" }),
      conn({ id: "itc-04", documentType: "GSTR_2B", periodStart: "2026-04-01", periodEnd: "2026-04-30", tableName: "t04" }),
    ]);
    mockRowsPerTable({ t04: [{ tag: "apr" }] });

    const ctx = await buildBusinessContext({ orgId: ORG, connectionId: "gl-A", year: 2026, month: 5 });
    const callsBefore = mockPrisma.$queryRawUnsafe.mock.calls.length;
    await ctx.itc!.getTrailingRows(6);
    const callsAfterFirst = mockPrisma.$queryRawUnsafe.mock.calls.length;
    await ctx.itc!.getTrailingRows(6);
    const callsAfterSecond = mockPrisma.$queryRawUnsafe.mock.calls.length;

    expect(callsAfterFirst).toBeGreaterThan(callsBefore);
    expect(callsAfterSecond).toBe(callsAfterFirst); // no new queries on the repeat call
  });
});

// ─── Timezone independence ───────────────────────────────────────────────────
//
// A document's period is a pair of calendar days stored as timestamps, and the
// machine that wrote them is not always the one reading them. Whatever zone
// this process runs in, and whichever way the days were written, a month's
// GSTR-2B must be found for that month and never for the one next to it.

const ZONES = [
  { tz: "UTC",                 janOffset: 0 },
  { tz: "Asia/Kolkata",        janOffset: -330 },
  { tz: "America/Los_Angeles", janOffset: 480 },
];

// The same calendar day, as each kind of writer stores it.
const WRITERS: Record<string, (y: number, m: number, d: number) => Date> = {
  // `new Date(y, m - 1, d)` on a laptop in India: 18:30 UTC the day before.
  "a laptop in India":       (y, m, d) => new Date(Date.UTC(y, m - 1, d) - 5.5 * 3_600_000),
  // A date-only string ("2026-10-01"): midnight UTC.
  "the upload form":         (y, m, d) => new Date(Date.UTC(y, m - 1, d)),
  // `new Date(y, m - 1, d)` on a machine in California: 07:00 UTC that day.
  "a machine in California": (y, m, d) => new Date(Date.UTC(y, m - 1, d) + 7 * 3_600_000),
  // A date that lost a day on its way through a form (local midnight in India
  // cut to its UTC date): midnight UTC of the day before.
  "a form that lost a day":  (y, m, d) => new Date(Date.UTC(y, m - 1, d - 1)),
};

interface Doc { table: string; start: Date; end: Date | null; createdAt: string }

function bookWith(id: string, gl: { start: Date | null; end: Date | null }, docs: Doc[]) {
  return {
    id,
    uploadedFile: { documentType: "GL", tableName: `upload_${id}`, periodStart: gl.start, periodEnd: gl.end, createdAt: new Date("2026-11-01") },
    workspaceDocuments: docs.map((d) => ({
      documentType: "GSTR_2B", tableName: d.table, periodStart: d.start, periodEnd: d.end, createdAt: new Date(d.createdAt),
    })),
  };
}

function queriedTables(): string[] {
  return mockPrisma.$queryRawUnsafe.mock.calls
    .map((c) => /FROM "([^"]+)"/.exec(String(c[0]))?.[1] ?? "")
    .filter((t) => t.startsWith("doc_") || t.startsWith("t_"));
}

describe("buildBusinessContext — same result in every timezone", () => {
  const ORIGINAL_TZ = process.env.TZ;
  afterAll(() => {
    if (ORIGINAL_TZ === undefined) delete process.env.TZ;
    else process.env.TZ = ORIGINAL_TZ;
  });
  function enter(zone: { tz: string; janOffset: number }) {
    process.env.TZ = zone.tz;
    // Proves the switch took effect; otherwise every zone would run as the machine's own.
    expect(new Date(2026, 0, 15).getTimezoneOffset()).toBe(zone.janOffset);
  }

  for (const zone of ZONES) {
    for (const [writer, at] of Object.entries(WRITERS)) {
      it(`${zone.tz} reading periods written by ${writer}: each month gets its own GSTR-2B`, async () => {
        enter(zone);
        // The neighbours are the newer uploads, so a wrong match would win.
        const docs: Doc[] = [
          { table: "doc_sep", start: at(2026, 9, 1),  end: at(2026, 9, 30),  createdAt: "2026-11-20" },
          { table: "doc_oct", start: at(2026, 10, 1), end: at(2026, 10, 31), createdAt: "2026-11-05" },
          { table: "doc_nov", start: at(2026, 11, 1), end: at(2026, 11, 30), createdAt: "2026-12-20" },
        ];
        for (const [month, table] of [[9, "doc_sep"], [10, "doc_oct"], [11, "doc_nov"]] as const) {
          mockPrisma.$queryRawUnsafe.mockClear();
          mockPrisma.erpConnection.findMany.mockResolvedValue([
            bookWith("gl-A", { start: at(2026, 4, 1), end: at(2026, 11, 30) }, docs),
          ]);
          const ctx = await buildBusinessContext({ orgId: ORG, connectionId: "gl-A", year: 2026, month });
          expect(ctx.itc, `month ${month}`).not.toBeNull();
          await ctx.itc!.getRows();
          expect(queriedTables(), `month ${month}`).toEqual([table]);
        }
      });

      it(`${zone.tz} reading periods written by ${writer}: history is the earlier months, once each`, async () => {
        enter(zone);
        mockPrisma.erpConnection.findMany.mockResolvedValue([
          bookWith("gl-A", { start: at(2026, 4, 1), end: at(2026, 11, 30) }, [
            { table: "doc_sep", start: at(2026, 9, 1),  end: at(2026, 9, 30),  createdAt: "2026-11-20" },
            { table: "doc_oct", start: at(2026, 10, 1), end: at(2026, 10, 31), createdAt: "2026-11-05" },
            { table: "doc_nov", start: at(2026, 11, 1), end: at(2026, 11, 30), createdAt: "2026-12-20" },
          ]),
        ]);
        const ctx = await buildBusinessContext({ orgId: ORG, connectionId: "gl-A", year: 2026, month: 11 });
        await ctx.itc!.getTrailingRows(6);
        expect(queriedTables()).toEqual(["doc_sep", "doc_oct"]); // oldest first, November itself excluded
      });

      it(`${zone.tz} reading periods written by ${writer}: next month's standalone 2B is not a second candidate`, async () => {
        enter(zone);
        // Two standalone filings for neighbouring months. Treating October's
        // as also covering September would make September ambiguous and stop the run.
        mockPrisma.erpConnection.findMany.mockResolvedValue([
          bookWith("gl-A", { start: at(2026, 4, 1), end: at(2026, 10, 31) }, []),
          { id: "itc-sep", workspaceDocuments: [], uploadedFile: { documentType: "GSTR_2B", tableName: "t_sep", periodStart: at(2026, 9, 1),  periodEnd: at(2026, 9, 30),  createdAt: new Date("2026-10-05") } },
          { id: "itc-oct", workspaceDocuments: [], uploadedFile: { documentType: "GSTR_2B", tableName: "t_oct", periodStart: at(2026, 10, 1), periodEnd: at(2026, 10, 31), createdAt: new Date("2026-11-05") } },
        ]);
        const sep = await buildBusinessContext({ orgId: ORG, connectionId: "gl-A", year: 2026, month: 9 });
        expect(sep.itc!.getConnectionId()).toBe("itc-sep");
        const oct = await buildBusinessContext({ orgId: ORG, connectionId: "gl-A", year: 2026, month: 10 });
        expect(oct.itc!.getConnectionId()).toBe("itc-oct");
      });

      it(`${zone.tz} reading periods written by ${writer}: the default month is the book's last month`, async () => {
        enter(zone);
        mockPrisma.erpConnection.findMany.mockResolvedValue([
          bookWith("gl-A", { start: at(2026, 4, 1), end: at(2026, 10, 31) }, []),
        ]);
        const ctx = await buildBusinessContext({ orgId: ORG, connectionId: "gl-A" });
        expect(ctx.period.label).toBe("10-2026");
        // The period handed to the engine is the whole month, as calendar days.
        expect([ctx.period.start.getFullYear(), ctx.period.start.getMonth() + 1, ctx.period.start.getDate()]).toEqual([2026, 10, 1]);
        expect([ctx.period.end.getFullYear(), ctx.period.end.getMonth() + 1, ctx.period.end.getDate()]).toEqual([2026, 10, 31]);
      });
    }

    it(`${zone.tz}: a 2B stored with only a start day, written in India, belongs to that day's month`, async () => {
      enter(zone);
      const at = WRITERS["a laptop in India"];
      const docs: Doc[] = [{ table: "doc_oct", start: at(2026, 10, 1), end: null, createdAt: "2026-11-05" }];
      const gl = { start: at(2026, 4, 1), end: at(2026, 10, 31) };

      mockPrisma.erpConnection.findMany.mockResolvedValue([bookWith("gl-A", gl, docs)]);
      expect((await buildBusinessContext({ orgId: ORG, connectionId: "gl-A", year: 2026, month: 10 })).itc).not.toBeNull();
      expect((await buildBusinessContext({ orgId: ORG, connectionId: "gl-A", year: 2026, month: 9 })).itc).toBeNull();
    });

    it(`${zone.tz}: a book stored with only a start day, written in India, defaults to that day's month`, async () => {
      enter(zone);
      const at = WRITERS["a laptop in India"];
      mockPrisma.erpConnection.findMany.mockResolvedValue([bookWith("gl-A", { start: at(2026, 10, 1), end: null }, [])]);
      expect((await buildBusinessContext({ orgId: ORG, connectionId: "gl-A" })).period.label).toBe("10-2026");
    });

    it(`${zone.tz}: a book whose end came out a day late (1 Nov) still defaults to October`, async () => {
      enter(zone);
      const at = WRITERS["the upload form"];
      mockPrisma.erpConnection.findMany.mockResolvedValue([bookWith("gl-A", { start: at(2026, 4, 1), end: at(2026, 11, 1) }, [])]);
      expect((await buildBusinessContext({ orgId: ORG, connectionId: "gl-A" })).period.label).toBe("10-2026");
    });

    it(`${zone.tz}: a document that really spans two months covers both`, async () => {
      enter(zone);
      const at = WRITERS["the upload form"];
      const docs: Doc[] = [{ table: "doc_q", start: at(2026, 9, 15), end: at(2026, 10, 14), createdAt: "2026-11-05" }];
      const gl = { start: at(2026, 4, 1), end: at(2026, 10, 31) };
      for (const [month, found] of [[8, false], [9, true], [10, true], [11, false]] as const) {
        mockPrisma.erpConnection.findMany.mockResolvedValue([bookWith("gl-A", gl, docs)]);
        const ctx = await buildBusinessContext({ orgId: ORG, connectionId: "gl-A", year: 2026, month });
        expect(ctx.itc !== null, `month ${month}`).toBe(found);
      }
    });
  }
});
