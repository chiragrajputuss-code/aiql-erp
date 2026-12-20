import { describe, it, expect, vi, beforeEach } from "vitest";
import { createRequire } from "module";

// ── What this proves ─────────────────────────────────────────────────────────
// Uploading the Excel workbook the GST portal exports for GSTR-2B works end to
// end through the upload route: the "Read me" sheet and title rows are passed
// over, the two-row merged headings become flat columns, the document is
// detected as GSTR-2B for the right month, and the rows the confirm step will
// store read back through parseGstr2B with the right numbers.
//
// Every workbook is synthetic. GSTINs, names and amounts are made up.

const { mockPrisma, mockGetOrgMappings } = vi.hoisted(() => ({
  mockPrisma: { erpConnection: { create: vi.fn(), findMany: vi.fn() } },
  mockGetOrgMappings: vi.fn(),
}));

vi.mock("@/lib/auth", () => ({ validateRequest: vi.fn() }));
vi.mock("@aiql/db", () => ({ prisma: mockPrisma, getOrgMappings: mockGetOrgMappings }));
// The real parser, column mapper and skip rules — without the package's
// database-backed modules (table creation), which this route does not use.
vi.mock("@aiql/erp-connectors", async () => ({
  ...(await vi.importActual<Record<string, unknown>>("@aiql/erp-connectors/src/file-upload/parser")),
  ...(await vi.importActual<Record<string, unknown>>("@aiql/erp-connectors/src/file-upload/column-mapper")),
  ...(await vi.importActual<Record<string, unknown>>("@aiql/erp-connectors/src/file-upload/skip-rules")),
}));

import { validateRequest } from "@/lib/auth";
import { POST } from "@/app/api/internal/connections/route";
import { parseGstr2B } from "@aiql/doc-parsers";

// xlsx is a dependency of @aiql/erp-connectors, not of the web app: load the
// copy that package uses, typed only as far as these tests need it.
type Sheet = Record<string, unknown>;
interface XlsxLike {
  utils: {
    aoa_to_sheet(rows: unknown[][]): Sheet;
    decode_range(range: string): unknown;
    book_new(): unknown;
    book_append_sheet(wb: unknown, ws: Sheet, name: string): void;
  };
  write(wb: unknown, opts: { type: "buffer"; bookType: "xlsx" }): Buffer;
}
const nodeRequire = createRequire(import.meta.url);
const XLSX = createRequire(nodeRequire.resolve("@aiql/erp-connectors/package.json"))("xlsx") as XlsxLike;

const validateRequestMock = validateRequest as ReturnType<typeof vi.fn>;

const GSTIN_A = "27ABCDE1234F1Z5";
const GSTIN_B = "29PQRSX5678K1Z3";

type Cell = string | number | null;

function sheet(aoa: Cell[][], merges: string[] = []): Sheet {
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  if (merges.length) ws["!merges"] = merges.map((m) => XLSX.utils.decode_range(m));
  return ws;
}

function book(sheets: Array<[string, Sheet]>): Buffer {
  const wb = XLSX.utils.book_new();
  for (const [name, ws] of sheets) XLSX.utils.book_append_sheet(wb, ws, name);
  return XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
}

const HEAD_TOP: Cell[] = [
  "GSTIN of supplier", "Trade/Legal name", "Invoice Details", null, null, null,
  "Place of supply", "Supply Attract Reverse Charge", "Taxable Value (₹)", "Tax Amount", null, null, null,
  "GSTR-1/IFF/GSTR-5 Period", "GSTR-1/IFF/GSTR-5 Filing Date", "ITC Availability", "Reason",
];
const HEAD_SUB: Cell[] = [
  null, null, "Invoice number", "Invoice type", "Invoice Date", "Invoice Value(₹)", null, null, null,
  "Integrated Tax(₹)", "Central Tax(₹)", "State/UT Tax(₹)", "Cess(₹)",
];
const HEAD_MERGES = ["A1:Q1", "A2:Q2", "C3:F3", "J3:M3", "A3:A4", "B3:B4", "G3:G4", "H3:H4", "I3:I4", "N3:N4", "O3:O4", "P3:P4", "Q3:Q4"];

function b2b(headTop: Cell[] = HEAD_TOP) {
  return sheet([
    ["Goods and Services Tax  - GSTR-2B"],
    ["Taxable inward supplies received from registered persons"],
    headTop,
    HEAD_SUB,
    [GSTIN_A, "Sahyadri Steel Traders", "SST/26-27/118", "Regular", "07/10/2026", 118000, "Maharashtra", "No",
      100000, 0, 9000, 9000, 0, "Oct'26", "10/11/2026", "Yes", null],
    [GSTIN_B, "Kaveri Packaging LLP", "KP-0311", "Regular", "22/10/2026", 59000, "Maharashtra", "No",
      50000, 9000, 0, 0, 0, "Oct'26", "17/11/2026", "No", "Return filed after the due date"],
  ], HEAD_MERGES);
}

function creditNotes() {
  return sheet([
    ["Goods and Services Tax  - GSTR-2B"],
    ["Debit/Credit notes (Original)"],
    ["GSTIN of supplier", "Trade/Legal name", "Credit note/Debit note details", null, null, null, null,
      "Place of supply", "Supply Attract Reverse Charge", "Taxable Value (₹)", "Tax Amount", null, null, null],
    [null, null, "Note number", "Note type", "Note Supply type", "Note date", "Note Value (₹)", null, null, null,
      "Integrated Tax(₹)", "Central Tax(₹)", "State/UT Tax(₹)", "Cess(₹)"],
    [GSTIN_A, "Sahyadri Steel Traders", "CN/26-27/009", "Credit Note", "Regular", "25/10/2026", 23600,
      "Maharashtra", "No", 20000, 0, 1800, 1800, 0],
  ]);
}

function readMe() {
  return sheet([
    ["GSTR-2B Data Entry Instructions"],
    ["Worksheet Name", "GSTR-2B Table Reference", "Field Name", "Help Instruction"],
    ["B2B", "Taxable inward supplies received from registered persons", "GSTIN of supplier", "GSTIN of supplier"],
  ]);
}

function portalWorkbook(): Buffer {
  return book([["Read me", readMe()], ["B2B", b2b()], ["B2B-CDNR", creditNotes()], ["ISD", sheet([["ISD Credits"]])]]);
}

function upload(name: string, bytes: Buffer) {
  const file = new File([new Uint8Array(bytes)], name, {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const form = new FormData();
  form.set("file", file);
  return {
    headers: { get: (h: string) => (h.toLowerCase() === "content-type" ? "multipart/form-data; boundary=x" : null) },
    formData: async () => form,
  } as unknown as Parameters<typeof POST>[0];
}

/** What createNativeTable does to a heading and a value on the way into the database. */
function asStored(headers: string[], rows: Record<string, unknown>[]): Record<string, unknown>[] {
  const col = (h: string) => h.toLowerCase().trim().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 60) || "col";
  return rows.map((row) => {
    const out: Record<string, unknown> = {};
    for (const h of headers) {
      const v = row[h];
      out[col(h)] = v === null || v === undefined || v === "" ? null : String(v);
    }
    return out;
  });
}

function cachedUpload(): { headers: string[]; rows: Record<string, unknown>[]; rowCount: number; fileName: string } {
  const arg = mockPrisma.erpConnection.create.mock.calls[0][0] as { data: { schemaCacheJson: string } };
  return JSON.parse(arg.data.schemaCacheJson);
}

const ymd = (d: Date | null) => (d ? [d.getFullYear(), d.getMonth() + 1, d.getDate()] : null);

beforeEach(() => {
  vi.clearAllMocks();
  validateRequestMock.mockResolvedValue({ user: { id: "u1", orgId: "org-1", email: "ca@test.in" } });
  mockGetOrgMappings.mockResolvedValue({});
  mockPrisma.erpConnection.create.mockResolvedValue({ id: "conn-2b" });
});

describe("POST /api/internal/connections — GST-portal GSTR-2B workbook", () => {
  it("detects the workbook as GSTR-2B for the month in its file name", async () => {
    // "102026_27…": October 2026 for a Maharashtra GSTIN. Read as a financial
    // year this would be 2026-27 — a twelve-month period for a one-month file.
    const res = await POST(upload(`102026_${GSTIN_A}_GSTR2B_14112026.xlsx`, portalWorkbook()));
    expect(res.status).toBe(200);
    const body = await res.json();

    expect(body.connectionId).toBe("conn-2b");
    expect(body.detection.best).toMatchObject({ type: "GSTR_2B", confidence: 1 });
    expect(body.detection.isAmbiguous).toBe(false);
    expect(body.period).toMatchObject({
      periodStart: "2026-10-01T00:00:00.000Z",
      periodEnd:   "2026-10-31T00:00:00.000Z",
      source:      "filename",
    });
    expect(body.rowCount).toBe(3);
    expect(body.headers).toEqual(expect.arrayContaining(["supply_type", "supplier_gstin", "invoice_no", "taxable_value", "note_no"]));
    expect(body.preview[0]).toMatchObject({ supplier_gstin: GSTIN_A, invoice_no: "SST/26-27/118", taxable_value: 100000 });

    expect(body.gstr2b.counts).toEqual({ B2B: 2, B2BA: 0, CDNR: 1, CDNRA: 0 });
    expect(body.gstr2b.sheetsNotRead).toEqual(["Read me", "ISD"]);
    expect(body.notes.join("\n")).toContain('Sheet "B2B": read 2 invoices (headings on rows 3-4)');
    expect(body.notes.join("\n")).toContain("They are not counted as purchase invoices");
  });

  it("stores rows that read back through parseGstr2B with the right numbers", async () => {
    await POST(upload(`102026_${GSTIN_A}_GSTR2B_14112026.xlsx`, portalWorkbook()));
    const cached = cachedUpload();
    expect(cached.rowCount).toBe(3);

    // The confirm step stores cached.headers / cached.rows as text columns;
    // the investigation reads them back and calls parseGstr2B.
    const rows = parseGstr2B(asStored(cached.headers, cached.rows));
    expect(rows).toHaveLength(2); // the credit note is stored, but is not an invoice

    expect(rows[0]).toMatchObject({
      supplierGstin: GSTIN_A, supplierName: "Sahyadri Steel Traders", invoiceNo: "SST/26-27/118",
      invoiceValue: 118000, taxableValue: 100000, igst: 0, cgst: 9000, sgst: 9000, cess: 0,
      itcEligible: true, itcEligibleAmount: 18000, supplyType: "B2B", supplierFiledPeriod: "102026",
    });
    expect(ymd(rows[0].invoiceDate)).toEqual([2026, 10, 7]);
    expect(ymd(rows[0].supplierFiledDate)).toEqual([2026, 11, 10]);

    expect(rows[1]).toMatchObject({
      supplierGstin: GSTIN_B, invoiceNo: "KP-0311", taxableValue: 50000, igst: 9000,
      itcEligible: false, itcReason: "Return filed after the due date", supplierFiledPeriod: "102026",
    });
    expect(ymd(rows[1].supplierFiledDate)).toEqual([2026, 11, 17]);

    const everything = parseGstr2B(asStored(cached.headers, cached.rows), { include: "all" });
    expect(everything.map((r) => [r.supplyType, r.invoiceNo])).toEqual([
      ["B2B", "SST/26-27/118"], ["B2B", "KP-0311"], ["CDNR", "CN/26-27/009"],
    ]);
  });

  it("does not take a financial year from a renamed file's name", async () => {
    const res = await POST(upload("2B FY27 october.xlsx", portalWorkbook()));
    const body = await res.json();
    expect(body.detection.best.type).toBe("GSTR_2B");
    // Falls back to the invoice dates in the data, which are October 2026.
    expect(body.period.source).toBe("date_column");
    expect(String(body.period.periodStart).slice(0, 7)).toBe("2026-10");
    expect(String(body.period.periodEnd).slice(0, 7)).toBe("2026-10");
  });

  it("refuses a GSTR-2B it cannot read safely, naming what is missing, and stores nothing", async () => {
    const headTop = HEAD_TOP.map((h) => (h === "Taxable Value (₹)" ? "Assessable Amt" : h));
    const bad = book([["Read me", readMe()], ["B2B", b2b(headTop)]]);
    const res = await POST(upload("2b.xlsx", bad));
    expect(res.status).toBe(422);
    const body = await res.json();

    expect(body.code).toBe("GSTR2B_LAYOUT");
    expect(body.sheet).toBe("B2B");
    expect(body.missing).toEqual(["taxable_value"]);
    expect(body.error).toContain("looks like a GSTR-2B");
    expect(body.error).toContain("taxable value");
    expect(body.headingsSeen).toEqual(expect.arrayContaining(["GSTIN of supplier", "Assessable Amt"]));
    expect(mockPrisma.erpConnection.create).not.toHaveBeenCalled();
  });

  it("leaves an ordinary ledger upload exactly as it was", async () => {
    const ledger = book([["Day Book", sheet([
      ["Date", "Account Name", "Voucher Type", "Dr Amt", "Cr Amt", "Narration"],
      ["01/08/2026", "Rent", "Payment", 5000, 0, "August rent"],
    ])]]);
    const res = await POST(upload("daybook.xlsx", ledger));
    expect(res.status).toBe(200);
    const body = await res.json();

    expect(body.headers).toEqual(["Date", "Account Name", "Voucher Type", "Dr Amt", "Cr Amt", "Narration"]);
    expect(body.rowCount).toBe(1);
    expect(body.detection.best.type).not.toBe("GSTR_2B");
    expect(body).not.toHaveProperty("notes");
    expect(body).not.toHaveProperty("gstr2b");
    expect(Object.keys(body).sort()).toEqual(
      ["connectionId", "detectedMappings", "detection", "fileName", "headers", "period", "preview", "rowCount"],
    );
    expect(cachedUpload().headers).toEqual(body.headers);
  });
});
