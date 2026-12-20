/**
 * GSTR-2B portal workbook reader.
 *
 * Every workbook here is synthetic, built in memory with the xlsx library to
 * the layout the GST portal exports. No taxpayer data: the GSTINs are made up
 * (valid 15-character shape only) and so are the names and amounts.
 */
import { describe, it, expect } from "vitest";
import * as XLSX from "xlsx";
import {
  parseExcel,
  parseExcelUpload,
  parseGstr2bPortalExcel,
  isGstr2bPortalWorkbook,
  gstr2bPeriodFromFilename,
  Gstr2bLayoutError,
} from "../../file-upload/parser";
// doc-parsers is not a dependency of this package; the end-to-end tests reach
// its source directly to prove the two halves fit together.
import { parseGstr2B } from "../../../../doc-parsers/src/gstr-2b/parser";

// ─── Synthetic workbook builders ──────────────────────────────────────────────

type Cell = string | number | null | XLSX.CellObject;
type Aoa = Cell[][];

const GSTIN_A = "27ABCDE1234F1Z5";
const GSTIN_B = "29PQRSX5678K1Z3";
const GSTIN_C = "24LMNOP4321Q1Z9";

const TITLE_1 = "Goods and Services Tax  - GSTR-2B";
const TITLE_B2B = "Taxable inward supplies received from registered persons";

/** A number cell with a number format, as Excel stores dates and amounts. */
function fmt(v: number, z: string): XLSX.CellObject {
  return { t: "n", v, z };
}

function sheetFrom(aoa: Aoa, merges: string[] = []): XLSX.WorkSheet {
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  if (merges.length) ws["!merges"] = merges.map((m) => XLSX.utils.decode_range(m));
  return ws;
}

function workbook(sheets: Array<[string, XLSX.WorkSheet]>): Buffer {
  const wb = XLSX.utils.book_new();
  for (const [name, ws] of sheets) XLSX.utils.book_append_sheet(wb, ws, name);
  return XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as Buffer;
}

// The B2B sheet as the portal lays it out (confirmed against a public printout
// of a May 2026 export): two title rows, then headings over two rows.
//   A GSTIN of supplier | B Trade/Legal name | C-F Invoice Details | G Place of supply
//   H Supply Attract Reverse Charge | I Taxable Value (₹) | J-M Tax Amount
//   N Period | O Filing Date | P ITC Availability | Q Reason | R Applicable % | S Source | T IRN | U IRN Date
const B2B_HEAD_TOP: Cell[] = [
  "GSTIN of supplier", "Trade/Legal name", "Invoice Details", null, null, null,
  "Place of supply", "Supply Attract Reverse Charge", "Taxable Value (₹)",
  "Tax Amount", null, null, null,
  "GSTR-1/IFF/GSTR-5 Period", "GSTR-1/IFF/GSTR-5 Filing Date", "ITC Availability", "Reason",
  "Applicable % of Tax Rate", "Source", "IRN", "IRN Date",
];
const B2B_HEAD_SUB: Cell[] = [
  null, null, "Invoice number", "Invoice type", "Invoice Date", "Invoice Value(₹)",
  null, null, null,
  "Integrated Tax(₹)", "Central Tax(₹)", "State/UT Tax(₹)", "Cess(₹)",
];
/** Merges for a heading block whose top row is Excel row `top` (1-based). */
function b2bMerges(top: number): string[] {
  const sub = top + 1;
  const vertical = ["A", "B", "G", "H", "I", "N", "O", "P", "Q", "R", "S", "T", "U"];
  return [
    `C${top}:F${top}`, `J${top}:M${top}`,
    ...vertical.map((c) => `${c}${top}:${c}${sub}`),
  ];
}

function b2bRow(o: {
  gstin?: string; name?: string; no: Cell; type?: string; date?: Cell; value?: Cell;
  pos?: string; rcm?: string; taxable: Cell; igst?: Cell; cgst?: Cell; sgst?: Cell; cess?: Cell;
  period?: Cell; filed?: Cell; itc?: string; reason?: string; pct?: Cell; source?: string; irn?: string; irnDate?: Cell;
}): Cell[] {
  return [
    o.gstin ?? GSTIN_A, o.name ?? "Sahyadri Steel Traders", o.no, o.type ?? "Regular", o.date ?? "21/05/2026",
    o.value ?? 0, o.pos ?? "Maharashtra", o.rcm ?? "No", o.taxable,
    o.igst ?? 0, o.cgst ?? 0, o.sgst ?? 0, o.cess ?? 0,
    o.period ?? "May'26", o.filed ?? "09/06/2026", o.itc ?? "Yes", o.reason ?? null,
    o.pct ?? "100%", o.source ?? null, o.irn ?? null, o.irnDate ?? null,
  ];
}

const B2B_ROWS: Cell[][] = [
  b2bRow({ no: "SST/26-27/041", date: "21/05/2026", value: 30385, taxable: 25750, igst: 4635 }),
  b2bRow({ gstin: GSTIN_B, name: "Kaveri Packaging LLP", no: "KP-0092", date: "03/05/2026", value: 59000,
           taxable: 50000, cgst: 4500, sgst: 4500, filed: "17/06/2026", source: "E-Invoice",
           irn: "ab12cd34ef56ab12cd34ef56ab12cd34ef56ab12cd34ef56ab12cd34ef56ab12", irnDate: "03/05/2026" }),
  b2bRow({ gstin: GSTIN_C, name: "Narmada Chemicals", no: "NC/118", date: "18/04/2026", value: 7316,
           taxable: 6200, cgst: 558, sgst: 558, period: "Apr'26", filed: "14/05/2026", itc: "No",
           reason: "POS and supplier state are same but recipient state is different" }),
];

function b2bSheet(rows: Cell[][] = B2B_ROWS, opts: { titles?: Cell[][]; merges?: boolean } = {}): XLSX.WorkSheet {
  const titles = opts.titles ?? [[TITLE_1], [TITLE_B2B]];
  const top = titles.length + 1;
  const merges = opts.merges === false ? [] : [
    ...titles.map((_, i) => `A${i + 1}:U${i + 1}`),
    ...b2bMerges(top),
  ];
  return sheetFrom([...titles, B2B_HEAD_TOP, B2B_HEAD_SUB, ...rows], merges);
}

// Credit/debit notes sheet: same shape, with a "Credit note/Debit note details" group.
const CDNR_HEAD_TOP: Cell[] = [
  "GSTIN of supplier", "Trade/Legal name", "Credit note/Debit note details", null, null, null, null,
  "Place of supply", "Supply Attract Reverse Charge", "Taxable Value (₹)",
  "Tax Amount", null, null, null,
  "GSTR-1/IFF/GSTR-5 Period", "GSTR-1/IFF/GSTR-5 Filing Date", "ITC Availability", "Reason",
  "Applicable % of Tax Rate", "Source", "IRN", "IRN Date",
];
const CDNR_HEAD_SUB: Cell[] = [
  null, null, "Note number", "Note type", "Note Supply type", "Note date", "Note Value (₹)",
  null, null, null,
  "Integrated Tax(₹)", "Central Tax(₹)", "State/UT Tax(₹)", "Cess(₹)",
];
function cdnrSheet(): XLSX.WorkSheet {
  return sheetFrom([
    [TITLE_1],
    ["Debit/Credit notes (Original)"],
    CDNR_HEAD_TOP,
    CDNR_HEAD_SUB,
    [GSTIN_A, "Sahyadri Steel Traders", "CN/26-27/007", "Credit Note", "Regular", "25/05/2026", 5900,
      "Maharashtra", "No", 5000, 900, 0, 0, 0, "May'26", "09/06/2026", "Yes", null, "100%", null, null, null],
    [GSTIN_B, "Kaveri Packaging LLP", "DN-0011", "Debit Note", "Regular", "28/05/2026", 1180,
      "Karnataka", "No", 1000, 0, 90, 90, 0, "May'26", "17/06/2026", "Yes", null, "100%", null, null, null],
  ], ["A1:V1", "A2:V2", "C3:G3", "K3:N3", "A3:A4", "B3:B4"]);
}

// Amendments sheet: an "Original Details / Revised Details" band over the headings.
function b2baSheet(): XLSX.WorkSheet {
  return sheetFrom([
    [TITLE_1],
    ["Amendments to previously filed invoices by supplier"],
    ["Original Details", null, "Revised Details"],
    ["Invoice number", "Invoice Date", "GSTIN of supplier", "Trade/Legal name", "Invoice Details", null, null, null,
      "Place of supply", "Supply Attract Reverse Charge", "Taxable Value (₹)", "Tax Amount", null, null, null,
      "GSTR-1/IFF/GSTR-5 Period", "GSTR-1/IFF/GSTR-5 Filing Date", "ITC Availability", "Reason"],
    [null, null, null, null, "Invoice number", "Invoice type", "Invoice Date", "Invoice Value(₹)",
      null, null, null, "Integrated Tax(₹)", "Central Tax(₹)", "State/UT Tax(₹)", "Cess(₹)"],
    ["NC/101", "12/03/2026", GSTIN_C, "Narmada Chemicals", "NC/101-R", "Regular", "12/03/2026", 11800,
      "Gujarat", "No", 10000, 1800, 0, 0, 0, "May'26", "10/06/2026", "Yes", null],
  ], ["A1:S1", "A2:S2", "A3:B3", "C3:S3", "E4:H4", "L4:O4"]);
}

function readMeSheet(): XLSX.WorkSheet {
  return sheetFrom([
    ["GSTR-2B Data Entry Instructions"],
    ["Worksheet Name", "GSTR-2B Table Reference", "Field Name", "Help Instruction"],
    ["B2B", "Taxable inward supplies received from registered persons", "GSTIN of supplier", "GSTIN of supplier"],
    ["B2B", null, "Invoice number", "Invoice number"],
  ]);
}

function summarySheet(): XLSX.WorkSheet {
  return sheetFrom([
    ["FORM SUMMARY - ITC Available"],
    ["Financial Year", "2026-27"],
    ["Tax Period", "May"],
    ["S.no.", "Heading", "Integrated Tax(₹)", "Central Tax(₹)", "State/UT Tax(₹)", "Cess(₹)"],
    [1, "All other ITC - Supplies from registered persons", 4635, 5058, 5058, 0],
  ]);
}

function fullWorkbook(): Buffer {
  return workbook([
    ["Read me", readMeSheet()],
    ["ITC Available", summarySheet()],
    ["ITC not available", sheetFrom([["FORM SUMMARY - ITC Not Available"]])],
    ["B2B", b2bSheet()],
    ["B2BA", b2baSheet()],
    ["B2B-CDNR", cdnrSheet()],
    ["B2B-CDNRA", sheetFrom([[TITLE_1], ["Amendments to previously filed Credit/Debit notes by supplier"]])],
    ["ECO", sheetFrom([[TITLE_1], ["Documents reported by ECO"]])],
    ["ISD", sheetFrom([[TITLE_1], ["ISD Credits"], ["GSTIN of ISD", "Trade/Legal name"]])],
    ["IMPG", sheetFrom([[TITLE_1], ["Import of goods from overseas on bill of entry"]])],
  ]);
}

function onlyB2b(rows?: Cell[][], opts?: Parameters<typeof b2bSheet>[1]): Buffer {
  return workbook([["B2B", b2bSheet(rows, opts)]]);
}

function expectLayoutError(fn: () => unknown): Gstr2bLayoutError {
  try {
    fn();
  } catch (e) {
    expect(e).toBeInstanceOf(Gstr2bLayoutError);
    return e as Gstr2bLayoutError;
  }
  throw new Error("expected a Gstr2bLayoutError, but nothing was thrown");
}

// ─── Detection ────────────────────────────────────────────────────────────────

describe("GSTR-2B portal workbook — detection", () => {
  const open = (buf: Buffer) => XLSX.read(buf, { type: "buffer" });

  it("recognises the full portal workbook, whose first sheet is 'Read me'", () => {
    expect(isGstr2bPortalWorkbook(open(fullWorkbook()))).toBe(true);
  });

  it("recognises the B2B sheet whatever the case or spacing of its name", () => {
    expect(isGstr2bPortalWorkbook(open(workbook([["Notes", readMeSheet()], [" b2b ", b2bSheet()]])))).toBe(true);
  });

  it("does not claim an ordinary ledger", () => {
    const ledger = workbook([["Ledger", sheetFrom([["Date", "Account Name", "Dr Amt", "Cr Amt"], ["01/08/2026", "Rent", 5000, 0]])]]);
    expect(isGstr2bPortalWorkbook(open(ledger))).toBe(false);
  });

  it("does not claim a GSTR-1 style workbook that merely has a sheet called b2b", () => {
    const gstr1 = workbook([
      ["b2b", sheetFrom([["GSTIN/UIN of Recipient", "Invoice Number", "Invoice date", "Taxable Value"], [GSTIN_A, "S-1", "01/05/2026", 1000]])],
      ["b2ba", sheetFrom([["GSTIN/UIN of Recipient"]])],
      ["cdnr", sheetFrom([["GSTIN/UIN of Recipient"]])],
    ]);
    expect(isGstr2bPortalWorkbook(open(gstr1))).toBe(false);
  });

  it("does not claim a workbook whose 'Read me' merely mentions the heading", () => {
    expect(isGstr2bPortalWorkbook(open(workbook([["Read me", readMeSheet()], ["Data", sheetFrom([["a", "b"], [1, 2]])]])))).toBe(false);
    // …even when that field list is the first sheet under another name
    expect(isGstr2bPortalWorkbook(open(workbook([["Instructions", readMeSheet()]])))).toBe(false);
  });

  it("recognises a GSTR-2B that has no B2B sheet but does have another section sheet", () => {
    const buf = workbook([["Read me", readMeSheet()], ["B2B-CDNR", cdnrSheet()]]);
    expect(isGstr2bPortalWorkbook(open(buf))).toBe(true);
    const parsed = parseExcelUpload(buf);
    expect(parsed.rows.map((r) => r.supply_type)).toEqual(["CDNR", "CDNR"]);
    expect(parsed.notes!.join("\n")).toContain('no sheet named "B2B"');
    expect(parseGstr2B(parsed.rows)).toEqual([]);
  });
});

// ─── The reader ───────────────────────────────────────────────────────────────

describe("GSTR-2B portal workbook — B2B sheet", () => {
  it("reads past the Read me sheet and the title rows, and combines the two heading rows", () => {
    const parsed = parseExcelUpload(fullWorkbook());

    expect(parsed.recognisedLayout).toBe("GSTR_2B_PORTAL");
    expect(parsed.sheetName).toBe("B2B");
    expect(parsed.gstr2b?.formTitle).toBe("Goods and Services Tax - GSTR-2B");

    const b2b = parsed.rows.filter((r) => r.supply_type === "B2B");
    expect(b2b).toHaveLength(3);
    expect(b2b[0]).toMatchObject({
      supply_type:   "B2B",
      source_sheet:  "B2B",
      source_row:    5,
      supplier_gstin: GSTIN_A,
      supplier_name: "Sahyadri Steel Traders",
      invoice_no:    "SST/26-27/041",
      invoice_type:  "Regular",
      invoice_date:  "2026-05-21",
      invoice_value: 30385,
      place_of_supply: "Maharashtra",
      reverse_charge: "No",
      taxable_value: 25750,
      igst: 4635, cgst: 0, sgst: 0, cess: 0,
      supplier_filing_period: "May'26",
      supplier_filing_date:   "2026-06-09",
      itc_availability: "Yes",
      itc_reason: "",
      applicable_tax_rate_pct: "100%",
    });
    expect(b2b[1]).toMatchObject({
      supplier_gstin: GSTIN_B, invoice_no: "KP-0092", taxable_value: 50000, cgst: 4500, sgst: 4500,
      source: "E-Invoice", irn_date: "2026-05-03",
    });
    expect(b2b[2]).toMatchObject({ itc_availability: "No", supplier_filing_period: "Apr'26" });

    const b2bSummary = parsed.gstr2b!.sheets.find((s) => s.sheet === "B2B")!;
    expect(b2bSummary).toMatchObject({ status: "read", headerRow: 3, headerRowCount: 2, rows: 3, unknownColumns: [] });
  });

  it("returns headings every row carries, with no title text or group heading among them", () => {
    const parsed = parseExcelUpload(fullWorkbook());
    expect(parsed.headers).toEqual(expect.arrayContaining([
      "supply_type", "source_sheet", "source_row", "supplier_gstin", "supplier_name", "invoice_no",
      "invoice_date", "invoice_value", "taxable_value", "igst", "cgst", "sgst", "cess",
      "supplier_filing_period", "supplier_filing_date", "itc_availability", "itc_reason",
    ]));
    for (const h of parsed.headers) {
      expect(h).toMatch(/^[a-z0-9_]+$/);
      expect(h).not.toMatch(/invoice_details|tax_amount|goods_and_services/);
    }
    for (const row of parsed.rows) expect(Object.keys(row)).toEqual(parsed.headers);
    expect(parsed.rowCount).toBe(parsed.rows.length);
  });

  it("reads the same rows when the merged cells have been lost (file re-saved by another tool)", () => {
    const merged   = parseExcelUpload(onlyB2b());
    const unmerged = parseExcelUpload(onlyB2b(undefined, { merges: false }));
    expect(unmerged.rows).toEqual(merged.rows);
    expect(unmerged.headers).toEqual(merged.headers);
  });

  it("finds the heading row wherever it is, not at a fixed row number", () => {
    const titles: Cell[][] = [
      [TITLE_1], [TITLE_B2B], [null], ["Financial Year", "2026-27"], ["Tax Period", "May"], [null],
    ];
    const parsed = parseExcelUpload(onlyB2b(undefined, { titles }));
    expect(parsed.rows).toHaveLength(3);
    expect(parsed.gstr2b!.sheets[0].headerRow).toBe(7);
    expect(parsed.rows[0].source_row).toBe(9);
    expect(parsed.gstr2b!.returnPeriod).toEqual({ month: 5, year: 2026 });
  });

  it("reads a sheet with a single heading row and no title rows", () => {
    const flat = sheetFrom([
      ["GSTIN of supplier", "Trade/Legal name", "Invoice number", "Invoice Date", "Taxable Value (₹)",
        "Integrated Tax(₹)", "Central Tax(₹)", "State/UT Tax(₹)"],
      [GSTIN_A, "Sahyadri Steel Traders", "A-1", "02/05/2026", 1000, 180, 0, 0],
    ]);
    const parsed = parseExcelUpload(workbook([["B2B", flat]]));
    expect(parsed.rows).toHaveLength(1);
    expect(parsed.rows[0]).toMatchObject({ invoice_no: "A-1", taxable_value: 1000, igst: 180, invoice_date: "2026-05-02" });
    expect(parsed.gstr2b!.sheets[0]).toMatchObject({ headerRow: 1, headerRowCount: 1 });
  });

  it("works on a workbook that has only the B2B sheet", () => {
    const parsed = parseExcelUpload(onlyB2b());
    expect(parsed.rows).toHaveLength(3);
    expect(parsed.gstr2b!.counts).toEqual({ B2B: 3, B2BA: 0, CDNR: 0, CDNRA: 0 });
    expect(parsed.gstr2b!.sheetsNotRead).toEqual([]);
  });

  it("keeps unknown extra columns, under names no parser alias can pick up", () => {
    const top = [...B2B_HEAD_TOP, "Remarks", "Date"];
    const rows = B2B_ROWS.map((r, i) => [...r, `note ${i}`, "01/01/2020"]);
    const ws = sheetFrom([[TITLE_1], [TITLE_B2B], top, B2B_HEAD_SUB, ...rows], b2bMerges(3));
    const parsed = parseExcelUpload(workbook([["B2B", ws]]));

    expect(parsed.headers).toEqual(expect.arrayContaining(["extra_remarks", "extra_date"]));
    expect(parsed.rows[0].extra_remarks).toBe("note 0");
    expect(parsed.gstr2b!.sheets[0].unknownColumns).toEqual(["Remarks", "Date"]);
    // …and they change nothing the parser reads.
    const [first] = parseGstr2B(parsed.rows);
    expect(first.itcReason).toBeNull();
    expect(first.invoiceDate?.getFullYear()).toBe(2026);
  });

  it("reads the older layout that carries a Rate(%) column, one row per rate", () => {
    const ws = sheetFrom([
      [TITLE_1], [TITLE_B2B],
      ["GSTIN of supplier", "Trade/Legal name", "Invoice Details", null, null, null, "Place of supply",
        "Supply Attract Reverse Charge", "Rate(%)", "Taxable Value (₹)", "Tax Amount", null, null, null,
        "GSTR-1/5 Period", "GSTR-1/5 Filing Date", "ITC Availability", "Reason"],
      [null, null, "Invoice number", "Invoice type", "Invoice Date", "Invoice Value(₹)", null, null, null, null,
        "Integrated Tax(₹)", "Central Tax(₹)", "State/UT Tax(₹)", "Cess(₹)"],
      [GSTIN_A, "Sahyadri Steel Traders", "R-7", "Regular", "05/05/2026", 2300, "Maharashtra", "No", 18, 1000, 0, 90, 90, 0, "May-26", "11/06/2026", "Yes", null],
      [GSTIN_A, "Sahyadri Steel Traders", "R-7", "Regular", "05/05/2026", 2300, "Maharashtra", "No", 12, 1000, 0, 60, 60, 0, "May-26", "11/06/2026", "Yes", null],
    ]);
    const parsed = parseExcelUpload(workbook([["B2B", ws]]));
    expect(parsed.rows.map((r) => [r.invoice_no, r.rate, r.taxable_value, r.cgst])).toEqual([
      ["R-7", "18", 1000, 90], ["R-7", "12", 1000, 60],
    ]);
    expect(parsed.rows[0]).toMatchObject({ supplier_filing_period: "May-26", supplier_filing_date: "2026-06-11" });
  });

  it("skips blank rows, total rows and trailing text, and says so", () => {
    const rows: Cell[][] = [
      B2B_ROWS[0],
      [],
      B2B_ROWS[1],
      [null, "Total", null, null, null, 89385, null, null, 75750, 4635, 4500, 4500, 0],
      ["This is a system generated statement."],
    ];
    const parsed = parseExcelUpload(onlyB2b(rows));
    expect(parsed.rows.map((r) => r.invoice_no)).toEqual(["SST/26-27/041", "KP-0092"]);
    expect(parsed.gstr2b!.sheets[0]).toMatchObject({ rows: 2, skippedTotalRows: 1, skippedTextRows: 1 });
    expect(parsed.notes!.join("\n")).toContain("skipped 1 total row");
  });

  it("reads amounts written as text in Indian format, and a dash as zero", () => {
    const rows = [b2bRow({ no: "T-1", value: "77,32,703.00", taxable: "₹65,53,138.45", igst: "-", cgst: "5,89,782.46", sgst: "5,89,782.46", cess: "0.00" })];
    const [row] = parseExcelUpload(onlyB2b(rows)).rows;
    expect(row).toMatchObject({ invoice_value: 7732703, taxable_value: 6553138.45, igst: 0, cgst: 589782.46, sgst: 589782.46, cess: 0 });
  });

  it("keeps an invoice number that Excel stored as a number", () => {
    const rows = [b2bRow({ no: 491, taxable: 100 }), b2bRow({ no: fmt(491, "0000"), taxable: 100 })];
    const parsed = parseExcelUpload(onlyB2b(rows));
    expect(parsed.rows.map((r) => r.invoice_no)).toEqual(["491", "0491"]);
  });
});

// ─── Dates and periods ────────────────────────────────────────────────────────

describe("GSTR-2B portal workbook — dates are read exactly or left blank", () => {
  // 46163 is the Excel serial for 21 May 2026; 46182 for 9 June 2026.
  it("reads text dates day-first and Excel serial dates by calendar arithmetic", () => {
    const rows = [
      b2bRow({ no: "D-1", taxable: 1, date: "07/05/2026", filed: "15-11-2026" }),
      b2bRow({ no: "D-2", taxable: 1, date: fmt(46163, "dd/mm/yyyy"), filed: fmt(46182, "dd-mmm-yy") }),
      b2bRow({ no: "D-3", taxable: 1, date: 46163, filed: "9-Jun-2026" }),
      b2bRow({ no: "D-4", taxable: 1, date: fmt(46163.75, "dd/mm/yyyy hh:mm"), filed: "2026-06-09" }),
    ];
    const parsed = parseExcelUpload(onlyB2b(rows));
    expect(parsed.rows.map((r) => [r.invoice_date, r.supplier_filing_date])).toEqual([
      ["2026-05-07", "2026-11-15"],   // 7 May, never 5 July
      ["2026-05-21", "2026-06-09"],
      ["2026-05-21", "2026-06-09"],
      ["2026-05-21", "2026-06-09"],
    ]);
    expect(parsed.gstr2b!.sheets[0].unreadDates).toBe(0);
  });

  it("leaves a date blank, and counts it, when it cannot be read with certainty", () => {
    const rows = [
      b2bRow({ no: "X-1", taxable: 1, date: "05/13/2026" }),          // no 13th month: not day-first
      b2bRow({ no: "X-2", taxable: 1, date: "31/02/2026" }),          // no such day
      b2bRow({ no: "X-3", taxable: 1, date: "sometime in May" }),
      b2bRow({ no: "X-4", taxable: 1, date: 12 }),                    // a bare small number is not a date
      b2bRow({ no: "X-5", taxable: 1, date: "" }),                    // genuinely blank: not counted
    ];
    const parsed = parseExcelUpload(onlyB2b(rows));
    expect(parsed.rows.map((r) => r.invoice_date)).toEqual(["", "", "", "", ""]);
    expect(parsed.gstr2b!.sheets[0].unreadDates).toBe(4);
    expect(parsed.notes!.join("\n")).toContain("4 date or period values could not be read with certainty");
  });

  it("passes period text through and converts a period Excel turned into a date only when it is the 1st", () => {
    // 46296 = 1 Oct 2026, 46321 = 26 Oct 2026 (what Excel makes of a typed "Oct-26")
    const rows = [
      b2bRow({ no: "P-1", taxable: 1, period: "Oct'26" }),
      b2bRow({ no: "P-2", taxable: 1, period: "Oct-26" }),
      b2bRow({ no: "P-3", taxable: 1, period: "102026" }),
      b2bRow({ no: "P-4", taxable: 1, period: 102026 }),
      b2bRow({ no: "P-5", taxable: 1, period: fmt(46296, "mmm-yy") }),
      b2bRow({ no: "P-6", taxable: 1, period: fmt(46321, "d-mmm") }),
    ];
    const parsed = parseExcelUpload(onlyB2b(rows));
    expect(parsed.rows.map((r) => r.supplier_filing_period)).toEqual(["Oct'26", "Oct-26", "102026", "102026", "102026", ""]);
    // …and the parser turns every readable form into MMYYYY, the unreadable one into null.
    expect(parseGstr2B(parsed.rows).map((r) => r.supplierFiledPeriod)).toEqual([
      "102026", "102026", "102026", "102026", "102026", null,
    ]);
  });
});

// ─── Other sections ───────────────────────────────────────────────────────────

describe("GSTR-2B portal workbook — credit notes and amendments are never invoices", () => {
  it("returns credit/debit notes tagged CDNR, with no invoice number", () => {
    const parsed = parseExcelUpload(fullWorkbook());
    const notes = parsed.rows.filter((r) => r.supply_type === "CDNR");
    expect(notes).toHaveLength(2);
    expect(notes[0]).toMatchObject({
      supply_type: "CDNR", source_sheet: "B2B-CDNR", supplier_gstin: GSTIN_A,
      invoice_no: "", invoice_date: "", invoice_value: "",
      note_no: "CN/26-27/007", note_type: "Credit Note", note_supply_type: "Regular",
      note_date: "2026-05-25", note_value: 5900, taxable_value: 5000, igst: 900,
    });
    expect(notes[1]).toMatchObject({ note_no: "DN-0011", note_type: "Debit Note" });
    expect(parsed.gstr2b!.counts).toEqual({ B2B: 3, B2BA: 1, CDNR: 2, CDNRA: 0 });
  });

  it("tells original from revised on the amendments sheet", () => {
    const parsed = parseExcelUpload(fullWorkbook());
    const [amended] = parsed.rows.filter((r) => r.supply_type === "B2BA");
    expect(amended).toMatchObject({
      supply_type: "B2BA", source_sheet: "B2BA", supplier_gstin: GSTIN_C,
      original_invoice_no: "NC/101", original_invoice_date: "2026-03-12",
      invoice_no: "NC/101-R", invoice_date: "2026-03-12", taxable_value: 10000, igst: 1800,
    });
    expect(parsed.gstr2b!.sheets.find((s) => s.sheet === "B2BA")).toMatchObject({ headerRow: 3, headerRowCount: 3 });
  });

  it("treats a section sheet with no rows as empty, and lists the sheets it does not read", () => {
    const parsed = parseExcelUpload(fullWorkbook());
    expect(parsed.gstr2b!.sheets.find((s) => s.sheet === "B2B-CDNRA")).toMatchObject({ status: "empty", rows: 0 });
    expect(parsed.gstr2b!.sheetsNotRead).toEqual(["Read me", "ITC Available", "ITC not available", "ECO", "ISD", "IMPG"]);
    const notes = parsed.notes!.join("\n");
    expect(notes).toContain('Sheets not read');
    expect(notes).toContain("They are not counted as purchase invoices");
    expect(parsed.gstr2b!.returnPeriod).toEqual({ month: 5, year: 2026 });
  });

  it("parseGstr2B, as every caller uses it today, sees only the B2B invoices", () => {
    const parsed = parseExcelUpload(fullWorkbook());
    const rows = parseGstr2B(parsed.rows);
    expect(rows.map((r) => r.invoiceNo)).toEqual(["SST/26-27/041", "KP-0092", "NC/118"]);
    expect(rows.every((r) => r.supplyType === "B2B")).toBe(true);
    // Purchases are the three invoices: no credit note, no amendment added in.
    expect(rows.reduce((s, r) => s + r.taxableValue, 0)).toBe(25750 + 50000 + 6200);
  });

  it("a caller that asks for everything gets each row with its section", () => {
    const parsed = parseExcelUpload(fullWorkbook());
    const rows = parseGstr2B(parsed.rows, { include: "all" });
    expect(rows.map((r) => [r.supplyType, r.invoiceNo])).toEqual([
      ["B2B", "SST/26-27/041"], ["B2B", "KP-0092"], ["B2B", "NC/118"],
      ["B2BA", "NC/101-R"],
      ["CDNR", "CN/26-27/007"], ["CDNR", "DN-0011"],
    ]);
    const credit = rows.find((r) => r.invoiceNo === "CN/26-27/007")!;
    expect(credit._raw.note_type).toBe("Credit Note");
    expect(credit.invoiceDate?.getDate()).toBe(25);
    expect(credit.invoiceValue).toBe(5900);
  });

  it("a section sheet that cannot be read is reported, and does not cost the invoices", () => {
    const badCdnr = sheetFrom([
      [TITLE_1],
      ["GSTIN of supplier", "Trade/Legal name", "Taxable Value (₹)", "Integrated Tax(₹)", "Central Tax(₹)", "State/UT Tax(₹)"],
      [GSTIN_A, "Sahyadri Steel Traders", 5000, 900, 0, 0],
    ]);
    const parsed = parseExcelUpload(workbook([["B2B", b2bSheet()], ["B2B-CDNR", badCdnr]]));
    expect(parsed.rows).toHaveLength(3);
    expect(parsed.rows.every((r) => r.supply_type === "B2B")).toBe(true);
    const cdnr = parsed.gstr2b!.sheets.find((s) => s.sheet === "B2B-CDNR")!;
    expect(cdnr.status).toBe("not_read");
    expect(cdnr.problem).toContain("note number");
    expect(parsed.notes!.join("\n")).toContain('Sheet "B2B-CDNR" was NOT read');
  });

  it("reads a lone table whose sheet is not named after its section, deciding the section from its columns", () => {
    const parsed = parseExcelUpload(workbook([["Sheet1", cdnrSheet()]]));
    expect(parsed.recognisedLayout).toBe("GSTR_2B_PORTAL");
    expect(parsed.rows.map((r) => r.supply_type)).toEqual(["CDNR", "CDNR"]);
    expect(parseGstr2B(parsed.rows)).toEqual([]);
  });
});

// ─── Failing safely ───────────────────────────────────────────────────────────

describe("GSTR-2B portal workbook — fails clearly instead of guessing", () => {
  it("names the missing column and the headings it did see", () => {
    const top = B2B_HEAD_TOP.map((h) => (h === "Taxable Value (₹)" ? "Assessable Amt" : h));
    const ws = sheetFrom([[TITLE_1], [TITLE_B2B], top, B2B_HEAD_SUB, ...B2B_ROWS], b2bMerges(3));
    const err = expectLayoutError(() => parseExcelUpload(workbook([["Read me", readMeSheet()], ["B2B", ws]])));

    expect(err.sheet).toBe("B2B");
    expect(err.missing).toEqual(["taxable_value"]);
    expect(err.message).toContain('Sheet "B2B"');
    expect(err.message).toContain("taxable value");
    expect(err.message).toContain("row 3");
    expect(err.headingsSeen).toEqual(expect.arrayContaining(["GSTIN of supplier", "Invoice number", "Assessable Amt", "Integrated Tax(₹)"]));
    expect(err.message).toContain('"Assessable Amt"');
  });

  it("refuses when the invoice number column is missing", () => {
    const sub = B2B_HEAD_SUB.map((h) => (h === "Invoice number" ? "Doc ref" : h));
    const ws = sheetFrom([[TITLE_1], [TITLE_B2B], B2B_HEAD_TOP, sub, ...B2B_ROWS], b2bMerges(3));
    const err = expectLayoutError(() => parseExcelUpload(workbook([["B2B", ws]])));
    expect(err.missing).toEqual(["invoice_no"]);
    expect(err.message).toContain("invoice number");
  });

  it("refuses when a tax column is missing, rather than reading that tax as zero", () => {
    const sub = B2B_HEAD_SUB.map((h) => (h === "Central Tax(₹)" ? "C Tax" : h));
    const ws = sheetFrom([[TITLE_1], [TITLE_B2B], B2B_HEAD_TOP, sub, ...B2B_ROWS], b2bMerges(3));
    const err = expectLayoutError(() => parseExcelUpload(workbook([["B2B", ws]])));
    expect(err.missing).toEqual(["cgst"]);
  });

  it("refuses a workbook that is plainly a GSTR-2B but whose heading row cannot be found", () => {
    const ws = sheetFrom([
      [TITLE_1], [TITLE_B2B],
      ["Supplier GSTIN", "Supplier", "Invoice number", "Taxable Value (₹)"],
      [GSTIN_A, "Sahyadri Steel Traders", "A-1", 1000],
    ]);
    const err = expectLayoutError(() => parseExcelUpload(workbook([["Read me", readMeSheet()], ["B2B", ws]])));
    expect(err.missing).toEqual(["heading row"]);
    expect(err.message).toContain('"GSTIN of supplier"');
    expect(err.message).toContain('"Supplier GSTIN"');     // what it saw instead
  });

  it("refuses when the heading row is beyond the rows it scans", () => {
    const titles: Cell[][] = Array.from({ length: 20 }, (_, i) => [i === 0 ? TITLE_1 : `note line ${i}`]);
    const err = expectLayoutError(() => parseExcelUpload(onlyB2b(undefined, { titles })));
    expect(err.missing).toEqual(["heading row"]);
  });

  it("refuses when two columns carry the same heading and nothing tells them apart", () => {
    const ws = sheetFrom([
      ["GSTIN of supplier", "Invoice number", "Invoice number", "Taxable Value (₹)", "Integrated Tax(₹)", "Central Tax(₹)", "State/UT Tax(₹)"],
      [GSTIN_A, "A-1", "A-1-R", 1000, 180, 0, 0],
    ]);
    const err = expectLayoutError(() => parseExcelUpload(workbook([["B2B", ws]])));
    expect(err.message).toContain("2 columns are headed");
    expect(err.message).toContain("Not choosing one");
  });

  it("refuses a row that has amounts but no supplier GSTIN", () => {
    const orphan = b2bRow({ no: "Z-9", taxable: 9000, igst: 1620 });
    orphan[0] = null;
    const err = expectLayoutError(() => parseExcelUpload(onlyB2b([B2B_ROWS[0], orphan])));
    expect(err.message).toContain("row 6");
    expect(err.message).toContain("not a GSTIN");
  });

  it("refuses a row with a GSTIN but no invoice number, a blank taxable value, or text where an amount belongs", () => {
    expect(expectLayoutError(() => parseExcelUpload(onlyB2b([b2bRow({ no: null, taxable: 100 })]))).message)
      .toContain("no invoice number");
    expect(expectLayoutError(() => parseExcelUpload(onlyB2b([b2bRow({ no: "A-1", taxable: null })]))).message)
      .toContain("taxable value is blank");
    expect(expectLayoutError(() => parseExcelUpload(onlyB2b([b2bRow({ no: "A-1", taxable: 100, igst: "eighteen" })]))).message)
      .toContain('reads "eighteen", which is not an amount');
  });
});

// ─── Generic uploads are untouched ────────────────────────────────────────────

describe("parseExcelUpload — ordinary Excel files behave exactly as before", () => {
  it("returns exactly what parseExcel returns for a ledger", () => {
    const ledger = workbook([
      ["Day Book", sheetFrom([
        ["Date", "Account Name", "Voucher Type", "Dr Amt", "Cr Amt", "Narration"],
        ["01/08/2026", "Rent", "Payment", 5000, 0, "August rent"],
        [fmt(46235, "dd/mm/yyyy"), "Sales", "Sales", 0, fmt(118000, "#,##0.00"), "Invoice S-12"],
      ])],
      ["Notes", sheetFrom([["ignored"]])],
    ]);
    const viaUpload = parseExcelUpload(ledger);
    expect(viaUpload).toEqual(parseExcel(ledger));
    expect(viaUpload.recognisedLayout).toBeUndefined();
    expect(viaUpload.notes).toBeUndefined();
    expect(viaUpload.headers).toEqual(["Date", "Account Name", "Voucher Type", "Dr Amt", "Cr Amt", "Narration"]);
  });

  it("returns exactly what parseExcel returns for a flat GSTR-2B file", () => {
    const flat = workbook([["Sheet1", sheetFrom([
      ["supplier_gstin", "invoice_no", "invoice_date", "taxable_value", "igst", "supfildt", "supprd"],
      [GSTIN_A, "F-1", "04-05-2026", 89000, 16020, "09-05-2026", "042026"],
    ])]]);
    const viaUpload = parseExcelUpload(flat);
    expect(viaUpload).toEqual(parseExcel(flat));
    expect(viaUpload.headers[0]).toBe("supplier_gstin");
    const [row] = parseGstr2B(viaUpload.rows);
    expect(row).toMatchObject({ supplierGstin: GSTIN_A, invoiceNo: "F-1", taxableValue: 89000, igst: 16020, supplierFiledPeriod: "042026" });
  });

  it("the generic reader on a portal workbook reads the Read me sheet — the gap this reader closes", () => {
    const generic = parseExcel(fullWorkbook());
    expect(generic.sheetName).toBe("Read me");
    expect(parseGstr2B(generic.rows)).toEqual([]);
  });
});

// ─── End to end: workbook → stored columns → parseGstr2B ──────────────────────

describe("GSTR-2B portal workbook — end to end through parseGstr2B", () => {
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

  const ymd = (d: Date | null) => (d ? [d.getFullYear(), d.getMonth() + 1, d.getDate()] : null);

  it.each([
    ["straight from the reader", (p: ReturnType<typeof parseExcelUpload>) => p.rows],
    ["after being stored as text columns and read back", (p: ReturnType<typeof parseExcelUpload>) => asStored(p.headers, p.rows)],
  ])("gives the right supplier, invoice, amounts and filing details — %s", (_label, via) => {
    const rows = parseGstr2B(via(parseExcelUpload(fullWorkbook())));
    expect(rows).toHaveLength(3);

    const [a, b, c] = rows;
    expect(a).toMatchObject({
      supplierGstin: GSTIN_A, supplierName: "Sahyadri Steel Traders", invoiceNo: "SST/26-27/041",
      invoiceValue: 30385, taxableValue: 25750, igst: 4635, cgst: 0, sgst: 0, cess: 0,
      itcEligible: true, itcEligibleAmount: 4635, itcReason: null,
      supplyType: "B2B", placeOfSupply: "Maharashtra", supplierFiledPeriod: "052026",
    });
    expect(ymd(a.invoiceDate)).toEqual([2026, 5, 21]);
    expect(ymd(a.supplierFiledDate)).toEqual([2026, 6, 9]);

    expect(b).toMatchObject({
      supplierGstin: GSTIN_B, invoiceNo: "KP-0092", taxableValue: 50000, igst: 0, cgst: 4500, sgst: 4500,
      itcEligible: true, itcEligibleAmount: 9000, supplierFiledPeriod: "052026",
    });
    expect(ymd(b.invoiceDate)).toEqual([2026, 5, 3]);
    expect(ymd(b.supplierFiledDate)).toEqual([2026, 6, 17]);

    expect(c).toMatchObject({
      supplierGstin: GSTIN_C, invoiceNo: "NC/118", taxableValue: 6200, cgst: 558, sgst: 558,
      itcEligible: false, supplierFiledPeriod: "042026",
      itcReason: "POS and supplier state are same but recipient state is different",
    });
    expect(ymd(c.invoiceDate)).toEqual([2026, 4, 18]);
    expect(ymd(c.supplierFiledDate)).toEqual([2026, 5, 14]);
  });

  it("parseGstr2bPortalExcel reads the same thing as the upload entry point", () => {
    expect(parseGstr2bPortalExcel(fullWorkbook())).toEqual(parseExcelUpload(fullWorkbook()));
  });
});

// ─── Return period from the portal file name ──────────────────────────────────

describe("gstr2bPeriodFromFilename", () => {
  it("reads <MMYYYY>_<GSTIN>_GSTR2B_<date>", () => {
    expect(gstr2bPeriodFromFilename(`102026_${GSTIN_A}_GSTR2B_14112026.xlsx`)).toEqual({ month: 10, year: 2026 });
    expect(gstr2bPeriodFromFilename(`012027_${GSTIN_B}_GSTR2B_15022027 (1).xlsx`)).toEqual({ month: 1, year: 2027 });
    expect(gstr2bPeriodFromFilename(`C:\\Downloads\\052026_${GSTIN_C}_gstr2b_10062026.xlsx`)).toEqual({ month: 5, year: 2026 });
  });

  it("returns null for anything else", () => {
    expect(gstr2bPeriodFromFilename("2B oct.xlsx")).toBeNull();
    expect(gstr2bPeriodFromFilename(`132026_${GSTIN_A}_GSTR2B_14112026.xlsx`)).toBeNull();
    expect(gstr2bPeriodFromFilename(`102026_${GSTIN_A}_GSTR1_14112026.xlsx`)).toBeNull();
    expect(gstr2bPeriodFromFilename("GSTR2B_102026.xlsx")).toBeNull();
  });
});
