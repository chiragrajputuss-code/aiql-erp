// ─── GSTR-2B portal workbook reader ──────────────────────────────────────────
//
// The Excel file the GST portal exports for GSTR-2B is not a flat table:
//   - the first sheet is a "Read me" sheet, not data
//   - invoices are on a sheet named "B2B"; amendments on "B2BA"; credit/debit
//     notes on "B2B-CDNR"; their amendments on "B2B-CDNRA"
//   - each data sheet starts with title rows ("Goods and Services Tax - GSTR-2B",
//     "Taxable inward supplies received from registered persons")
//   - the column headings span TWO rows with merged cells: a group such as
//     "Invoice Details" over "Invoice number / Invoice type / Invoice Date /
//     Invoice Value(₹)", and "Tax Amount" over the four tax columns
//
// The generic parseExcel() reads the first sheet and treats row 1 as headings,
// which on this file produces the "Read me" text as data. This module reads
// the workbook the way it is actually laid out and returns FLAT rows whose
// headings parseGstr2B (packages/doc-parsers) already understands.
//
// Rules this reader holds to:
//   - Nothing is located by fixed row or column number. The header row is
//     found by scanning for "GSTIN of supplier"; columns are found by heading.
//   - Nothing is guessed. If the invoice sheet's header row, or a column the
//     numbers depend on, cannot be found, it throws Gstr2bLayoutError naming
//     what is missing and which headings were seen.
//   - Credit/debit notes and amendments are never emitted as invoices. They
//     come back tagged (supply_type = CDNR / CDNRA / B2BA) with their document
//     number in note_no, and invoice_no left blank on note rows.
//   - A date that cannot be read with certainty is left blank, never coerced.
//
// Pure: no DB, no network.

import * as XLSX from "xlsx";
import type { ParsedFile } from "./parser";

// ─── Public types ─────────────────────────────────────────────────────────────

export type Gstr2bSection = "B2B" | "B2BA" | "CDNR" | "CDNRA";

export interface Gstr2bSheetSummary {
  sheet:     string;
  section:   Gstr2bSection;
  /** read = rows returned · empty = heading only, no documents · not_read = layout problem, rows NOT included */
  status:    "read" | "empty" | "not_read";
  /** 1-based Excel row where the column headings start. */
  headerRow: number | null;
  /** How many rows the headings span (2 on the portal layout). */
  headerRowCount: number;
  rows:      number;
  skippedTotalRows: number;
  skippedTextRows:  number;
  /** Date cells that could not be read with certainty and were left blank. */
  unreadDates: number;
  /** Headings on the sheet this reader has no meaning for (kept as extra_* columns). */
  unknownColumns: string[];
  problem?:  string;
}

export interface Gstr2bWorkbookSummary {
  /** Title text found above the invoice table, e.g. "Goods and Services Tax - GSTR-2B". */
  formTitle:   string | null;
  sheets:      Gstr2bSheetSummary[];
  /** Sheets present in the workbook that this reader does not read (Read me, ITC Available, ISD, IMPG, …). */
  sheetsNotRead: string[];
  counts:      Record<Gstr2bSection, number>;
  /** Return period stated inside the workbook ("Tax Period" / "Financial Year" cells), when present. */
  returnPeriod: { month: number; year: number } | null;
}

/** Thrown when a workbook is recognisably a GSTR-2B but cannot be read safely. */
export class Gstr2bLayoutError extends Error {
  readonly code = "GSTR2B_LAYOUT";
  readonly sheet: string | null;
  readonly missing: string[];
  readonly headingsSeen: string[];

  constructor(message: string, detail: { sheet?: string | null; missing?: string[]; headingsSeen?: string[] } = {}) {
    super(message);
    this.name = "Gstr2bLayoutError";
    this.sheet = detail.sheet ?? null;
    this.missing = detail.missing ?? [];
    this.headingsSeen = detail.headingsSeen ?? [];
  }
}

// ─── Reading options ──────────────────────────────────────────────────────────
// Deliberately NOT cellDates: SheetJS builds its Date objects from the local
// 1899 timezone offset, which in Asia/Kolkata is not a whole number of minutes
// from today's — a date can land seconds before midnight on the previous day.
// Serial numbers are converted here by calendar arithmetic instead.

export const GSTR2B_READ_OPTIONS: XLSX.ParsingOptions = {
  type:     "buffer",
  cellNF:   true,
  cellText: true,
};

// ─── Layout constants ─────────────────────────────────────────────────────────

const HEADER_SCAN_ROWS = 15;
const MAX_COLUMNS = 200;

/** Sheet name (letters and digits only, lower case) → section. */
const SECTION_BY_SHEET: Record<string, Gstr2bSection> = {
  b2b:      "B2B",
  b2ba:     "B2BA",
  b2bcdnr:  "CDNR",
  b2bcdnra: "CDNRA",
  cdnr:     "CDNR",
  cdnra:    "CDNRA",
};

const SECTION_ORDER: Gstr2bSection[] = ["B2B", "B2BA", "CDNR", "CDNRA"];

/** Sheet names that only a GSTR-2B workbook has (used when the heading itself is unrecognisable). */
const GSTR2B_ONLY_SHEETS = new Set(["b2bcdnr", "b2bcdnra", "itcavailable", "itcnotavailable", "itcreversal", "itcrejected"]);

/** Heading (letters and digits only, lower case, units in brackets removed) → output column. */
const FIELD_BY_HEADING: Record<string, string> = {
  gstinofsupplier:             "supplier_gstin",
  tradelegalname:              "supplier_name",
  tradelegalnameofthesupplier: "supplier_name",
  tradelegalnameofsupplier:    "supplier_name",
  invoicenumber:               "invoice_no",
  invoiceno:                   "invoice_no",
  invoicetype:                 "invoice_type",
  invoicedate:                 "invoice_date",
  invoicevalue:                "invoice_value",
  notenumber:                  "note_no",
  noteno:                      "note_no",
  notetype:                    "note_type",
  notesupplytype:              "note_supply_type",
  notedate:                    "note_date",
  notevalue:                   "note_value",
  placeofsupply:               "place_of_supply",
  supplyattractreversecharge:  "reverse_charge",
  rate:                        "rate",
  taxablevalue:                "taxable_value",
  integratedtax:               "igst",
  igst:                        "igst",
  centraltax:                  "cgst",
  cgst:                        "cgst",
  stateuttax:                  "sgst",
  statetax:                    "sgst",
  sgst:                        "sgst",
  sgstutgst:                   "sgst",
  cess:                        "cess",
  itcavailability:             "itc_availability",
  reason:                      "itc_reason",
  applicableoftaxrate:         "applicable_tax_rate_pct",
  source:                      "source",
  irn:                         "irn",
  irndate:                     "irn_date",
};

// The portal has reworded this pair over time ("GSTR-1/5 Period",
// "GSTR-1/IFF/GSTR-5 Period", …). Any heading that starts with GSTR-1 and ends
// in "Period" / "Filing Date" is the supplier's return period / filing date.
const FILING_PERIOD_RE = /^gstr1[a-z0-9]*period$/;
const FILING_DATE_RE   = /^gstr1[a-z0-9]*filingdate$/;

/** Columns that can also appear under an "Original Details" group on the amendment sheets. */
const ORIGINAL_CAPABLE = new Set([
  "supplier_gstin", "supplier_name", "invoice_no", "invoice_type", "invoice_date", "invoice_value",
  "note_no", "note_type", "note_supply_type", "note_date", "note_value",
]);

const MONEY_FIELDS  = new Set(["invoice_value", "taxable_value", "igst", "cgst", "sgst", "cess", "note_value"]);
const DATE_FIELDS   = new Set([
  "invoice_date", "note_date", "supplier_filing_date", "irn_date",
  "original_invoice_date", "original_note_date",
]);
const PERIOD_FIELDS = new Set(["supplier_filing_period"]);

/** Without these the numbers cannot be trusted, so their absence is an error, not a default. */
const REQUIRED: Record<Gstr2bSection, string[]> = {
  B2B:   ["supplier_gstin", "invoice_no", "taxable_value", "igst", "cgst", "sgst"],
  B2BA:  ["supplier_gstin", "invoice_no", "taxable_value", "igst", "cgst", "sgst"],
  CDNR:  ["supplier_gstin", "note_no", "taxable_value", "igst", "cgst", "sgst"],
  CDNRA: ["supplier_gstin", "note_no", "taxable_value", "igst", "cgst", "sgst"],
};

const FIELD_LABEL: Record<string, string> = {
  supplier_gstin: "supplier GSTIN (\"GSTIN of supplier\")",
  invoice_no:     "invoice number (\"Invoice number\")",
  note_no:        "note number (\"Note number\")",
  taxable_value:  "taxable value (\"Taxable Value (₹)\")",
  igst:           "integrated tax (\"Integrated Tax(₹)\")",
  cgst:           "central tax (\"Central Tax(₹)\")",
  sgst:           "state/UT tax (\"State/UT Tax(₹)\")",
};

/** Output column order. Columns this reader adds come first; unknown sheet columns follow as extra_*. */
const OUTPUT_ORDER = [
  "supply_type", "source_sheet", "source_row",
  "supplier_gstin", "supplier_name",
  "invoice_no", "invoice_type", "invoice_date", "invoice_value",
  "note_no", "note_type", "note_supply_type", "note_date", "note_value",
  "original_supplier_gstin", "original_supplier_name",
  "original_invoice_no", "original_invoice_type", "original_invoice_date", "original_invoice_value",
  "original_note_no", "original_note_type", "original_note_supply_type", "original_note_date", "original_note_value",
  "place_of_supply", "reverse_charge", "rate",
  "taxable_value", "igst", "cgst", "sgst", "cess",
  "supplier_filing_period", "supplier_filing_date",
  "itc_availability", "itc_reason", "applicable_tax_rate_pct",
  "source", "irn", "irn_date",
];

// A supplier GSTIN: two-digit state code followed by 13 letters/digits. Kept
// loose on purpose (non-resident and OIDAR registrations do not follow the
// PAN-based shape) — it only has to tell a data row from a total or note row.
const GSTIN_RE = /^\d{2}[A-Z0-9]{13}$/;

const MONTHS: Record<string, number> = {
  jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6,
  jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12,
};

const MONTH_NAMES = [
  "january", "february", "march", "april", "may", "june",
  "july", "august", "september", "october", "november", "december",
];

// ─── Small helpers ────────────────────────────────────────────────────────────

/** Letters and digits only, lower case. "B2B-CDNR" → "b2bcdnr". */
function alnum(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

/** Heading key: drop bracketed units ("(₹)", "(%)") then letters and digits only. */
function headingKey(label: string): string {
  return alnum(label.replace(/\([^)]*\)/g, " "));
}

function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

function isRealDate(y: number, m: number, d: number): boolean {
  if (y < 2000 || y > 2099 || m < 1 || m > 12 || d < 1 || d > 31) return false;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

function iso(y: number, m: number, d: number): string {
  return `${y}-${pad2(m)}-${pad2(d)}`;
}

// ─── Grid ─────────────────────────────────────────────────────────────────────
// A sheet as a sparse grid, sized from the cells that exist (the sheet's
// declared range is not trusted — it can be far larger than the data).

interface Grid {
  cells: Map<number, Map<number, XLSX.CellObject>>;
  nRows: number;
  nCols: number;
  /** "r:c" of a cell inside a merged range → the range's top-left cell. */
  mergeMaster: Map<string, { r: number; c: number }>;
}

function buildGrid(ws: XLSX.WorkSheet, maxRows = Infinity): Grid {
  const cells = new Map<number, Map<number, XLSX.CellObject>>();
  let nRows = 0, nCols = 0;

  for (const addr of Object.keys(ws)) {
    if (addr.charCodeAt(0) === 33 /* "!" */) continue;
    const cell = ws[addr] as XLSX.CellObject | undefined;
    if (!cell || cell.v === undefined || cell.v === null || cell.v === "") continue;
    const { r, c } = XLSX.utils.decode_cell(addr);
    if (c >= MAX_COLUMNS || r >= maxRows) continue;
    let row = cells.get(r);
    if (!row) { row = new Map(); cells.set(r, row); }
    row.set(c, cell);
    if (r + 1 > nRows) nRows = r + 1;
    if (c + 1 > nCols) nCols = c + 1;
  }

  const mergeMaster = new Map<string, { r: number; c: number }>();
  for (const m of (ws["!merges"] ?? []) as XLSX.Range[]) {
    // Only header-area merges matter; skip anything absurdly large.
    if (m.s.r > HEADER_SCAN_ROWS + 4) continue;
    const lastR = Math.min(m.e.r, m.s.r + 4);
    const lastC = Math.min(m.e.c, MAX_COLUMNS - 1);
    for (let r = m.s.r; r <= lastR; r++) {
      for (let c = m.s.c; c <= lastC; c++) {
        if (r === m.s.r && c === m.s.c) continue;
        mergeMaster.set(`${r}:${c}`, { r: m.s.r, c: m.s.c });
      }
    }
  }

  return { cells, nRows, nCols, mergeMaster };
}

function cellAt(g: Grid, r: number, c: number): XLSX.CellObject | undefined {
  return g.cells.get(r)?.get(c);
}

/** A cell as the text a person sees, whitespace collapsed. */
function cellText(cell: XLSX.CellObject | undefined): string {
  if (!cell || cell.v === undefined || cell.v === null) return "";
  if (cell.t === "e") return "";
  if (cell.t === "n") {
    const n = cell.v as number;
    const general = !cell.z || cell.z === "General";
    if (general) return String(n);
    return cell.w !== undefined ? String(cell.w).trim() : String(n);
  }
  if (cell.t === "b") return cell.v ? "TRUE" : "FALSE";
  // Only reachable if the workbook was opened with cellDates; show what Excel shows.
  if (cell.v instanceof Date) return cell.w !== undefined ? String(cell.w).trim() : "";
  return String(cell.v).replace(/\s+/g, " ").trim();
}

function textAt(g: Grid, r: number, c: number): string {
  return cellText(cellAt(g, r, c));
}

/** Heading text at (r,c): the cell's own text, or the merged range it sits in. */
function headingAt(g: Grid, r: number, c: number): string {
  const own = textAt(g, r, c);
  if (own) return own;
  const master = g.mergeMaster.get(`${r}:${c}`);
  return master ? textAt(g, master.r, master.c) : "";
}

function rowIsBlank(g: Grid, r: number): boolean {
  const row = g.cells.get(r);
  if (!row) return true;
  for (const cell of row.values()) if (cellText(cell) !== "") return false;
  return true;
}

// ─── Header location ──────────────────────────────────────────────────────────

/** First cell in the top rows whose text is "GSTIN of supplier". */
function findAnchor(g: Grid): { r: number; c: number } | null {
  const last = Math.min(g.nRows, HEADER_SCAN_ROWS);
  for (let r = 0; r < last; r++) {
    const row = g.cells.get(r);
    if (!row) continue;
    const cols = [...row.keys()].sort((a, b) => a - b);
    for (const c of cols) {
      if (headingKey(cellText(row.get(c))) === "gstinofsupplier") return { r, c };
    }
  }
  return null;
}

/**
 * Is row r a second (or third) heading row under the one above it?
 * It is when: the supplier-GSTIN column is empty on this row (that heading is
 * merged downward), every filled cell is text, and at least one filled cell
 * sits under an empty or merged-across cell — i.e. under a group heading.
 */
function isSubHeadingRow(g: Grid, r: number, anchorCol: number): boolean {
  const row = g.cells.get(r);
  if (!row) return false;
  if (textAt(g, r, anchorCol) !== "") return false;

  let filled = 0, underGroup = 0;
  for (const [c, cell] of row) {
    const t = cellText(cell);
    if (t === "") continue;
    if (cell.t !== "s") return false;                       // a number: this is data or a total
    if (GSTIN_RE.test(t.toUpperCase().replace(/\s/g, ""))) return false;
    filled++;
    const above = textAt(g, r - 1, c);
    const nextAbove = textAt(g, r - 1, c + 1);
    const nextHere = textAt(g, r, c + 1);
    // under an empty cell (the continuation of a merged group heading), or
    // under a heading whose neighbour is empty while this row continues (the
    // group heading's own first column)
    if (above === "" || (nextAbove === "" && nextHere !== "")) underGroup++;
  }
  return filled > 0 && underGroup > 0;
}

/** Is row r (above the anchor) an "Original Details / Revised Details" band? */
function isOriginalRevisedBand(g: Grid, r: number): boolean {
  const row = g.cells.get(r);
  if (!row) return false;
  for (const cell of row.values()) {
    const k = headingKey(cellText(cell));
    if (k.startsWith("original") || k.startsWith("revised")) return true;
  }
  return false;
}

interface ColumnDef {
  col:     number;
  /** Heading as printed on the sheet (deepest heading row). */
  label:   string;
  /** Output column name. */
  field:   string;
  known:   boolean;
}

interface HeaderInfo {
  top:     number;
  bottom:  number;
  columns: ColumnDef[];
  /** Every distinct heading seen, for error messages. */
  headingsSeen: string[];
}

function safeName(label: string): string {
  return label.toLowerCase().trim().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 48);
}

function readHeader(g: Grid, anchor: { r: number; c: number }): HeaderInfo {
  let top = anchor.r, bottom = anchor.r;
  while (bottom + 1 < g.nRows && bottom - anchor.r < 2 && isSubHeadingRow(g, bottom + 1, anchor.c)) bottom++;
  if (top > 0 && isOriginalRevisedBand(g, top - 1)) top--;

  // Per heading row, the label over each column: own text, else merged range,
  // else (when a deeper heading exists in this column) the group to the left.
  const labels: string[][] = [];
  for (let r = top; r <= bottom; r++) {
    const rowLabels: string[] = [];
    for (let c = 0; c < g.nCols; c++) rowLabels.push(headingAt(g, r, c));
    labels.push(rowLabels);
  }
  for (let i = 0; i < labels.length - 1; i++) {
    for (let c = 1; c < g.nCols; c++) {
      if (labels[i][c] !== "") continue;
      const hasDeeper = labels.slice(i + 1).some((row) => row[c] !== "");
      if (hasDeeper) labels[i][c] = labels[i][c - 1];
    }
  }

  const columns: ColumnDef[] = [];
  const seenHeadings: string[] = [];
  const usedExtra = new Set<string>();

  for (let c = 0; c < g.nCols; c++) {
    const path = labels.map((row) => row[c]).filter((l) => l !== "");
    if (path.length === 0) continue;
    const leaf = path[path.length - 1];
    const ancestors = path.slice(0, -1);
    if (!seenHeadings.includes(leaf)) seenHeadings.push(leaf);
    for (const a of ancestors) if (!seenHeadings.includes(a)) seenHeadings.push(a);

    // "Original Invoice number" / "Revised Invoice number" written as one heading.
    let key = headingKey(leaf);
    let prefixedOriginal = false;
    const prefixed = /^(original|revised)(.+)$/.exec(key);
    if (prefixed && FIELD_BY_HEADING[prefixed[2]]) {
      key = prefixed[2];
      prefixedOriginal = prefixed[1] === "original";
    }
    let field: string | undefined = FIELD_BY_HEADING[key];
    if (!field && FILING_PERIOD_RE.test(key)) field = "supplier_filing_period";
    if (!field && FILING_DATE_RE.test(key))   field = "supplier_filing_date";

    const underOriginal = prefixedOriginal || ancestors.some((a) => headingKey(a).startsWith("original"));
    if (field && underOriginal && ORIGINAL_CAPABLE.has(field)) field = `original_${field}`;

    if (field) {
      columns.push({ col: c, label: leaf, field, known: true });
    } else {
      // Unknown heading: keep the data, under a name no parser alias can match.
      const base = `extra_${safeName(leaf) || `column_${c + 1}`}`;
      let name = base, n = 2;
      while (usedExtra.has(name)) name = `${base}_${n++}`;
      usedExtra.add(name);
      columns.push({ col: c, label: leaf, field: name, known: false });
    }
  }

  return { top, bottom, columns, headingsSeen: seenHeadings };
}

// ─── Cell value readers ───────────────────────────────────────────────────────

type MoneyResult = { ok: true; value: number | "" } | { ok: false; text: string };

/** A rupee amount. Blank stays blank; a dash is the portal's zero; anything else must be a number. */
function readMoney(cell: XLSX.CellObject | undefined): MoneyResult {
  if (!cell || cell.v === undefined || cell.v === null) return { ok: true, value: "" };
  if (cell.t === "n") {
    const n = cell.v as number;
    return Number.isFinite(n) ? { ok: true, value: n } : { ok: false, text: String(cell.v) };
  }
  const text = String(cell.v).trim();
  if (text === "") return { ok: true, value: "" };
  let s = text.replace(/[₹\s ,]/g, "").replace(/^(rs\.?|inr)/i, "");
  if (/^[-–—]$/.test(s)) return { ok: true, value: 0 };
  let negative = false;
  const paren = /^\((.*)\)$/.exec(s);
  if (paren) { negative = true; s = paren[1]; }
  if (s.startsWith("-")) { negative = true; s = s.slice(1); }
  if (!/^\d+(\.\d+)?$|^\.\d+$/.test(s)) return { ok: false, text };
  const n = Number(s);
  return { ok: true, value: negative ? -n : n };
}

/** Excel serial → calendar date, by arithmetic (no timezone involved). */
function serialToIso(serial: number, date1904: boolean): string | null {
  if (!Number.isFinite(serial)) return null;
  const parsed = XLSX.SSF.parse_date_code(Math.floor(serial), { date1904 }) as { y: number; m: number; d: number } | null;
  if (!parsed) return null;
  return isRealDate(parsed.y, parsed.m, parsed.d) ? iso(parsed.y, parsed.m, parsed.d) : null;
}

/** Text date in the forms the portal and Indian exports use. Day first. Null when not certain. */
function textToIso(text: string): string | null {
  const s = text.trim();
  let m = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T\s].*)?$/.exec(s);
  if (m) return isRealDate(+m[1], +m[2], +m[3]) ? iso(+m[1], +m[2], +m[3]) : null;

  m = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4}|\d{2})$/.exec(s);
  if (m) {
    const y = m[3].length === 2 ? 2000 + +m[3] : +m[3];
    return isRealDate(y, +m[2], +m[1]) ? iso(y, +m[2], +m[1]) : null;
  }

  m = /^(\d{1,2})[-/ .]([A-Za-z]{3,9})[-/ .,']+(\d{4}|\d{2})$/.exec(s);
  if (m) {
    const mon = MONTHS[m[2].toLowerCase().slice(0, 3)];
    if (!mon) return null;
    const y = m[3].length === 2 ? 2000 + +m[3] : +m[3];
    return isRealDate(y, mon, +m[1]) ? iso(y, mon, +m[1]) : null;
  }
  return null;
}

/** A date cell → "yyyy-mm-dd", "" when blank, null when it cannot be read with certainty. */
function readDate(cell: XLSX.CellObject | undefined, date1904: boolean): string | null {
  if (!cell || cell.v === undefined || cell.v === null) return "";
  if (cell.v instanceof Date) return null; // opened with cellDates: not a value this reader vouches for
  if (cell.t === "n") {
    const n = cell.v as number;
    const dateFormatted = !!cell.z && XLSX.SSF.is_date(String(cell.z));
    // An unformatted number is accepted only inside the serial range for
    // 2000-01-01 … 2099-12-31; anything else is not a date we can vouch for.
    if (dateFormatted || (n >= 36526 && n < 73051)) return serialToIso(n, date1904);
    return null;
  }
  const text = String(cell.v).trim();
  if (text === "" || /^[-–—]$/.test(text)) return "";
  return textToIso(text);
}

/**
 * A return-period cell. Text ("May'26", "052026") is passed through unchanged:
 * parseGstr2B owns the conversion to "MMYYYY". A cell Excel has turned into a
 * date is converted here, and only when it is the 1st of a month — any other
 * day means Excel read "Oct-26" as 26 October, which cannot be undone safely.
 */
function readPeriod(cell: XLSX.CellObject | undefined, date1904: boolean): string | null {
  if (!cell || cell.v === undefined || cell.v === null) return "";
  if (cell.v instanceof Date) return null;
  if (cell.t === "n") {
    const n = cell.v as number;
    if (cell.z && XLSX.SSF.is_date(String(cell.z))) {
      const d = serialToIso(n, date1904);
      if (!d || !d.endsWith("-01")) return null;
      return `${d.slice(5, 7)}${d.slice(0, 4)}`;
    }
    return Number.isInteger(n) ? String(n) : null;
  }
  return String(cell.v).replace(/\s+/g, " ").trim();
}

// ─── Sheet reader ─────────────────────────────────────────────────────────────

interface SheetRead {
  summary: Gstr2bSheetSummary;
  rows:    Record<string, unknown>[];
  fields:  string[];
  titles:  string[];
}

function emptySummary(sheet: string, section: Gstr2bSection): Gstr2bSheetSummary {
  return {
    sheet, section, status: "empty", headerRow: null, headerRowCount: 0, rows: 0,
    skippedTotalRows: 0, skippedTextRows: 0, unreadDates: 0, unknownColumns: [],
  };
}

function sheetHasGstin(g: Grid): boolean {
  for (const row of g.cells.values()) {
    for (const cell of row.values()) {
      if (cell.t === "s" && GSTIN_RE.test(String(cell.v).toUpperCase().replace(/\s/g, ""))) return true;
    }
  }
  return false;
}

function topTexts(g: Grid, uptoRow: number): string[] {
  const out: string[] = [];
  for (let r = 0; r < Math.min(uptoRow, g.nRows); r++) {
    const row = g.cells.get(r);
    if (!row) continue;
    for (const c of [...row.keys()].sort((a, b) => a - b)) {
      const t = cellText(row.get(c));
      if (t) out.push(t);
    }
  }
  return out;
}

/** Reads one section sheet. Throws Gstr2bLayoutError on anything that cannot be read safely. */
function readSectionSheet(
  ws: XLSX.WorkSheet,
  sheetName: string,
  section: Gstr2bSection,
  date1904: boolean,
): SheetRead {
  const g = buildGrid(ws);
  const summary = emptySummary(sheetName, section);

  const anchor = findAnchor(g);
  if (!anchor) {
    // A sheet with no heading and no supplier rows is simply an empty section.
    if (!sheetHasGstin(g)) return { summary, rows: [], fields: [], titles: topTexts(g, HEADER_SCAN_ROWS) };
    throw new Gstr2bLayoutError(
      `Sheet "${sheetName}": could not find the heading row. Looked for a cell reading "GSTIN of supplier" ` +
      `in the first ${HEADER_SCAN_ROWS} rows and did not find one. Text seen at the top of the sheet: ` +
      `${quoteList(topTexts(g, HEADER_SCAN_ROWS).slice(0, 30)) || "(nothing)"}.`,
      { sheet: sheetName, missing: ["heading row"], headingsSeen: topTexts(g, HEADER_SCAN_ROWS).slice(0, 30) },
    );
  }

  const header = readHeader(g, anchor);
  summary.headerRow = header.top + 1;
  summary.headerRowCount = header.bottom - header.top + 1;
  summary.unknownColumns = header.columns.filter((c) => !c.known).map((c) => c.label);

  // Two columns that read as the same field (e.g. two "Invoice number"
  // columns with nothing to tell original from revised) is ambiguity.
  const byField = new Map<string, ColumnDef[]>();
  for (const col of header.columns) {
    const list = byField.get(col.field) ?? [];
    list.push(col);
    byField.set(col.field, list);
  }
  for (const [field, cols] of byField) {
    if (cols.length > 1 && cols[0].known) {
      throw new Gstr2bLayoutError(
        `Sheet "${sheetName}": ${cols.length} columns are headed "${cols[0].label}" and nothing on the sheet ` +
        `tells them apart (columns ${cols.map((c) => XLSX.utils.encode_col(c.col)).join(", ")}). ` +
        `Not choosing one. Headings seen: ${quoteList(header.headingsSeen)}.`,
        { sheet: sheetName, missing: [`a single ${field} column`], headingsSeen: header.headingsSeen },
      );
    }
  }

  const missing = REQUIRED[section].filter((f) => !byField.has(f));
  if (missing.length > 0) {
    throw new Gstr2bLayoutError(
      `Sheet "${sheetName}": found the heading row (row ${summary.headerRow}) but not the column for ` +
      `${missing.map((f) => FIELD_LABEL[f] ?? f).join(", ")}. ` +
      `Headings seen: ${quoteList(header.headingsSeen)}.`,
      { sheet: sheetName, missing, headingsSeen: header.headingsSeen },
    );
  }

  const colOf = (field: string) => byField.get(field)?.[0];
  const gstinCol = colOf("supplier_gstin")!.col;
  const docField = section === "B2B" || section === "B2BA" ? "invoice_no" : "note_no";
  const docCol   = colOf(docField)!.col;
  const moneyCols = header.columns.filter((c) => MONEY_FIELDS.has(c.field));

  const rows: Record<string, unknown>[] = [];

  for (let r = header.bottom + 1; r < g.nRows; r++) {
    if (rowIsBlank(g, r)) continue;
    const excelRow = r + 1;

    const gstin = textAt(g, r, gstinCol).toUpperCase().replace(/\s/g, "");
    if (!GSTIN_RE.test(gstin)) {
      // Not a document row. A total row or a line of text is skipped and
      // counted; a row carrying a document number or amounts is not.
      const texts = [...(g.cells.get(r)?.values() ?? [])].map(cellText).filter(Boolean);
      const isTotal = texts.some((t) => /^(grand\s+|sub\s*-?\s*)?totals?\b/i.test(t));
      if (isTotal) { summary.skippedTotalRows++; continue; }
      const hasDoc = textAt(g, r, docCol) !== "";
      const hasAmount = moneyCols.some((c) => {
        const m = readMoney(cellAt(g, r, c.col));
        return m.ok && m.value !== "" && m.value !== 0;
      });
      if (!hasDoc && !hasAmount) { summary.skippedTextRows++; continue; }
      throw new Gstr2bLayoutError(
        `Sheet "${sheetName}" row ${excelRow}: the row has ${hasDoc ? "a document number" : "amounts"} but ` +
        `the supplier GSTIN cell reads "${textAt(g, r, gstinCol)}", which is not a GSTIN. ` +
        `Not reading the sheet rather than dropping or guessing this row.`,
        { sheet: sheetName, missing: [`supplier GSTIN on row ${excelRow}`], headingsSeen: header.headingsSeen },
      );
    }

    if (textAt(g, r, docCol) === "") {
      throw new Gstr2bLayoutError(
        `Sheet "${sheetName}" row ${excelRow}: supplier ${gstin} has no ` +
        `${docField === "invoice_no" ? "invoice number" : "note number"}. Not reading the sheet rather than dropping this row.`,
        { sheet: sheetName, missing: [`${docField} on row ${excelRow}`], headingsSeen: header.headingsSeen },
      );
    }

    const out: Record<string, unknown> = {
      supply_type:  section,
      source_sheet: sheetName,
      source_row:   excelRow,
    };

    for (const col of header.columns) {
      const cell = cellAt(g, r, col.col);
      if (MONEY_FIELDS.has(col.field)) {
        const m = readMoney(cell);
        if (!m.ok) {
          throw new Gstr2bLayoutError(
            `Sheet "${sheetName}" row ${excelRow}: "${col.label}" reads "${m.text}", which is not an amount.`,
            { sheet: sheetName, missing: [`a numeric ${col.field} on row ${excelRow}`], headingsSeen: header.headingsSeen },
          );
        }
        if (col.field === "taxable_value" && m.value === "") {
          throw new Gstr2bLayoutError(
            `Sheet "${sheetName}" row ${excelRow}: the taxable value is blank. Not reading it as zero.`,
            { sheet: sheetName, missing: [`taxable_value on row ${excelRow}`], headingsSeen: header.headingsSeen },
          );
        }
        out[col.field] = m.value;
      } else if (DATE_FIELDS.has(col.field)) {
        const d = readDate(cell, date1904);
        if (d === null) { summary.unreadDates++; out[col.field] = ""; }
        else out[col.field] = d;
      } else if (PERIOD_FIELDS.has(col.field)) {
        const p = readPeriod(cell, date1904);
        if (p === null) { summary.unreadDates++; out[col.field] = ""; }
        else out[col.field] = p;
      } else if (col.field === "supplier_gstin") {
        out[col.field] = gstin;
      } else {
        out[col.field] = cellText(cell);
      }
    }

    rows.push(out);
  }

  summary.rows = rows.length;
  summary.status = rows.length > 0 ? "read" : "empty";
  return {
    summary,
    rows,
    fields: header.columns.map((c) => c.field),
    titles: topTexts(g, header.top),
  };
}

function quoteList(items: string[]): string {
  return items.map((s) => `"${s}"`).join(", ");
}

// ─── Workbook-level ───────────────────────────────────────────────────────────

interface SectionSheet { name: string; section: Gstr2bSection }

function sectionSheets(wb: XLSX.WorkBook): SectionSheet[] {
  const out: SectionSheet[] = [];
  for (const name of wb.SheetNames) {
    const section = SECTION_BY_SHEET[alnum(name)];
    if (section) out.push({ name, section });
  }
  return out;
}

/**
 * Text of the filled cells in the top rows of a sheet, row by row, read by
 * direct cell lookup. This runs on every Excel upload (to decide whether the
 * file is a GSTR-2B at all), so it must not walk the whole sheet.
 */
function earlyRows(ws: XLSX.WorkSheet | undefined): string[][] {
  if (!ws) return [];
  const range = XLSX.utils.decode_range((ws["!ref"] as string | undefined) ?? "A1");
  const lastCol = Math.min(range.e.c, MAX_COLUMNS - 1);
  const lastRow = Math.min(range.e.r, HEADER_SCAN_ROWS - 1);
  const out: string[][] = [];
  for (let r = 0; r <= lastRow; r++) {
    const row: string[] = [];
    for (let c = 0; c <= lastCol; c++) {
      const t = cellText(ws[XLSX.utils.encode_cell({ r, c })] as XLSX.CellObject | undefined);
      if (t) row.push(t);
    }
    out.push(row);
  }
  return out;
}

function earlyTexts(ws: XLSX.WorkSheet | undefined): string[] {
  return earlyRows(ws).flat();
}

/** Does this text name the form? "Goods and Services Tax - GSTR-2B" → true. */
function mentions2B(text: string): boolean {
  return /gstr\s*-?\s*2\s*b/i.test(text);
}

/** Top rows of a sheet as heading keys, row by row. */
function earlyHeadingRows(ws: XLSX.WorkSheet | undefined): string[][] {
  return earlyRows(ws).map((row) => row.map(headingKey));
}

function hasSupplierHeading(ws: XLSX.WorkSheet | undefined): boolean {
  return earlyHeadingRows(ws).some((row) => row.includes("gstinofsupplier"));
}

/**
 * A single-table export whose sheet is not named after its section: the first
 * sheet carries the GSTR-2B title and a heading ROW holding both "GSTIN of
 * supplier" and "Taxable Value". (The "Read me" sheet mentions those headings
 * too, but one per line, as a list of field names — never side by side.)
 * The table's section is decided by its columns, not by its name.
 */
function loneTableSheet(wb: XLSX.WorkBook): string | null {
  const first = wb.SheetNames[0];
  if (!first || alnum(first) === "readme") return null;
  const ws = wb.Sheets[first];
  if (!earlyTexts(ws).some(mentions2B)) return null;
  const isHeadingRow = (row: string[]) => row.includes("gstinofsupplier") && row.includes("taxablevalue");
  return earlyHeadingRows(ws).some(isHeadingRow) ? first : null;
}

/**
 * True when the workbook is laid out like the GST portal's GSTR-2B export:
 * a sheet named "B2B" (case and spacing ignored; likewise B2BA, B2B-CDNR,
 * B2B-CDNRA) whose top rows carry the "GSTIN of supplier" heading — or,
 * failing that, unmistakable GSTR-2B markers, so that a 2B whose heading has
 * changed is reported as a 2B that could not be read instead of being handed
 * to the generic reader, which would return its "Read me" sheet as data.
 */
export function isGstr2bPortalWorkbook(wb: XLSX.WorkBook): boolean {
  const sections = sectionSheets(wb);
  if (sections.some((s) => hasSupplierHeading(wb.Sheets[s.name]))) return true;

  const b2b = sections.find((s) => s.section === "B2B");
  if (b2b) {
    if (earlyTexts(wb.Sheets[b2b.name]).some(mentions2B)) return true;
    if (wb.SheetNames.some((n) => GSTR2B_ONLY_SHEETS.has(alnum(n)))) return true;
    return false;
  }
  return loneTableSheet(wb) !== null;
}

/** "Tax Period" + "Financial Year" cells, where the workbook states them. */
function findReturnPeriod(wb: XLSX.WorkBook): { month: number; year: number } | null {
  for (const name of wb.SheetNames) {
    const ws = wb.Sheets[name];
    if (!ws) continue;
    let monthText = "", fyText = "";
    for (const row of earlyRows(ws)) {
      for (let i = 0; i < row.length - 1; i++) {
        const key = headingKey(row[i]);
        if (key === "taxperiod" && !monthText) monthText = row[i + 1];
        if (key === "financialyear" && !fyText) fyText = row[i + 1];
      }
    }
    if (!monthText || !fyText) continue;
    const monthName = monthText.trim().toLowerCase();
    const month = MONTHS[monthName.slice(0, 3)];
    const fy = /^(\d{4})\s*[-–/]\s*(\d{2}|\d{4})$/.exec(fyText.trim());
    // A month by its three-letter or full name only (a quarter such as "Apr-Jun" is not one month).
    if (!month || !(monthName.length === 3 || monthName === MONTH_NAMES[month - 1]) || !fy) continue;
    const startYear = +fy[1];
    const endYear = fy[2].length === 2 ? Math.floor(startYear / 100) * 100 + +fy[2] : +fy[2];
    if (endYear !== startYear + 1) continue;
    // Indian financial year: April–December fall in the first calendar year.
    return { month, year: month >= 4 ? startYear : endYear };
  }
  return null;
}

/**
 * The portal names the file "<MMYYYY>_<GSTIN>_GSTR2B_<DDMMYYYY>.xlsx" — return
 * period, taxpayer GSTIN, generation date. Returns the return period, or null
 * when the name is not in that form.
 */
export function gstr2bPeriodFromFilename(filename: string): { month: number; year: number } | null {
  const base = filename.replace(/^.*[\\/]/, "");
  const m = /^(\d{2})(\d{4})_[0-9A-Za-z]{15}_GSTR-?2B(?:[_\-. (]|$)/i.exec(base);
  if (!m) return null;
  const month = +m[1], year = +m[2];
  if (month < 1 || month > 12 || year < 2017 || year > 2099) return null;
  return { month, year };
}

const SECTION_NOUN: Record<Gstr2bSection, string> = {
  B2B:   "invoice",
  B2BA:  "amended invoice",
  CDNR:  "credit/debit note",
  CDNRA: "amended credit/debit note",
};

function plural(n: number, noun: string): string {
  return `${n} ${noun}${n === 1 ? "" : "s"}`;
}

/** Decide a lone table's section from its columns. */
function sectionFromColumns(fields: string[]): Gstr2bSection {
  const has = (f: string) => fields.includes(f);
  if (has("note_no")) return has("original_note_no") ? "CDNRA" : "CDNR";
  return has("original_invoice_no") ? "B2BA" : "B2B";
}

/**
 * Read a GSTR-2B portal workbook (already opened with GSTR2B_READ_OPTIONS)
 * into flat rows.
 *
 * The invoice sheet (B2B) is strict: any layout problem throws. The other
 * section sheets are read on the same rules, but a problem on one of them does
 * not discard the invoices — that sheet is reported as not read in `notes` and
 * `gstr2b.sheets`, and none of its rows are returned.
 */
export function readGstr2bPortalWorkbook(wb: XLSX.WorkBook): ParsedFile {
  const date1904 = !!wb.Workbook?.WBProps?.date1904;
  const notes: string[] = [];
  const summaries: Gstr2bSheetSummary[] = [];
  const rowsBySection: Record<Gstr2bSection, Record<string, unknown>[]> = { B2B: [], B2BA: [], CDNR: [], CDNRA: [] };
  const fieldsSeen = new Set<string>(["supply_type", "source_sheet", "source_row"]);
  let formTitle: string | null = null;

  let targets = sectionSheets(wb);
  // The sheet whose problems are fatal: the invoice sheet. Without one, the
  // first section sheet present (or a lone table).
  let strictSheet = targets.find((t) => t.section === "B2B")?.name ?? null;
  const readNames = new Set<string>();

  if (!strictSheet) {
    if (targets.length > 0) {
      strictSheet = targets[0].name;
      notes.push(`There is no sheet named "B2B" in this workbook, so no invoices were read.`);
    } else {
      // No section sheet at all: the only way in is a lone, titled table, whose
      // section is decided by its columns rather than by its sheet name.
      const lone = loneTableSheet(wb);
      if (!lone) {
        throw new Gstr2bLayoutError(
          `This does not look like a GSTR-2B workbook: there is no sheet named "B2B". Sheets found: ${quoteList(wb.SheetNames)}.`,
          { missing: ["sheet B2B"], headingsSeen: wb.SheetNames },
        );
      }
      const g = buildGrid(wb.Sheets[lone], HEADER_SCAN_ROWS + 3);
      const anchor = findAnchor(g);
      if (!anchor) {
        throw new Gstr2bLayoutError(
          `Sheet "${lone}": could not find the heading row ("GSTIN of supplier").`,
          { sheet: lone, missing: ["heading row"], headingsSeen: topTexts(g, HEADER_SCAN_ROWS).slice(0, 30) },
        );
      }
      const section = sectionFromColumns(readHeader(g, anchor).columns.map((c) => c.field));
      targets = [{ name: lone, section }];
      strictSheet = lone;
    }
  }

  const seenSections = new Set<Gstr2bSection>();
  for (const target of targets) {
    readNames.add(target.name);
    if (seenSections.has(target.section)) {
      // Two sheets for one section (e.g. "B2B-CDNR" and "CDNR"): read neither twice.
      const s = emptySummary(target.name, target.section);
      s.status = "not_read";
      s.problem = `A second sheet for section ${target.section}; only the first was read.`;
      summaries.push(s);
      notes.push(`Sheet "${target.name}" was NOT read: ${s.problem}`);
      continue;
    }
    seenSections.add(target.section);

    let read: SheetRead;
    try {
      read = readSectionSheet(wb.Sheets[target.name], target.name, target.section, date1904);
    } catch (err) {
      if (!(err instanceof Gstr2bLayoutError) || target.name === strictSheet) throw err;
      const s = emptySummary(target.name, target.section);
      s.status = "not_read";
      s.problem = err.message;
      summaries.push(s);
      notes.push(
        `Sheet "${target.name}" was NOT read and none of its rows are included. ${err.message}`,
      );
      continue;
    }

    summaries.push(read.summary);
    rowsBySection[target.section].push(...read.rows);
    for (const f of read.fields) fieldsSeen.add(f);
    if (target.section === "B2B" || formTitle === null) {
      const title = read.titles.find((t) => /gstr\s*-?\s*2/i.test(t));
      if (title) formTitle = title;
    }
  }

  // ── Flatten: one header list, every row carrying every column ──
  const headers = [
    ...OUTPUT_ORDER.filter((f) => fieldsSeen.has(f)),
    ...[...fieldsSeen].filter((f) => !OUTPUT_ORDER.includes(f)),
  ];
  const rows: Record<string, unknown>[] = [];
  for (const section of SECTION_ORDER) {
    for (const row of rowsBySection[section]) {
      const full: Record<string, unknown> = {};
      for (const h of headers) full[h] = row[h] ?? "";
      rows.push(full);
    }
  }

  // ── Notes: say plainly what was and was not read ──
  for (const s of summaries) {
    if (s.status === "not_read") continue;
    const noun = SECTION_NOUN[s.section];
    if (s.status === "empty") {
      notes.push(`Sheet "${s.sheet}": no ${noun}s.`);
      continue;
    }
    const where = `headings on row${s.headerRowCount > 1 ? "s" : ""} ${s.headerRow}` +
      (s.headerRowCount > 1 ? `-${s.headerRow! + s.headerRowCount - 1}` : "");
    notes.push(`Sheet "${s.sheet}": read ${plural(s.rows, noun)} (${where}).`);
    if (s.skippedTotalRows > 0) notes.push(`Sheet "${s.sheet}": skipped ${plural(s.skippedTotalRows, "total row")}.`);
    if (s.skippedTextRows > 0)  notes.push(`Sheet "${s.sheet}": skipped ${plural(s.skippedTextRows, "row")} of text with no document or amount.`);
    if (s.unreadDates > 0)      notes.push(`Sheet "${s.sheet}": ${plural(s.unreadDates, "date or period value")} could not be read with certainty and ${s.unreadDates === 1 ? "was" : "were"} left blank.`);
    if (s.unknownColumns.length > 0) notes.push(`Sheet "${s.sheet}": columns kept without interpretation: ${quoteList(s.unknownColumns)}.`);
  }

  const counts: Record<Gstr2bSection, number> = {
    B2B: rowsBySection.B2B.length, B2BA: rowsBySection.B2BA.length,
    CDNR: rowsBySection.CDNR.length, CDNRA: rowsBySection.CDNRA.length,
  };
  const nonInvoice = counts.B2BA + counts.CDNR + counts.CDNRA;
  if (nonInvoice > 0) {
    notes.push(
      `${plural(nonInvoice, "amendment / credit-debit note row")} ${nonInvoice === 1 ? "is" : "are"} stored and tagged by section ` +
      `(supply_type B2BA / CDNR / CDNRA). They are not counted as purchase invoices.`,
    );
  }
  if (formTitle && /gstr\s*-?\s*2\s*a/i.test(formTitle) && !mentions2B(formTitle)) {
    notes.push(`The sheet title reads "${formTitle}". This looks like a GSTR-2A, not a GSTR-2B.`);
  }

  const sheetsNotRead = wb.SheetNames.filter((n) => !readNames.has(n));
  if (sheetsNotRead.length > 0) {
    notes.push(`Sheets not read (no document-level reader for them): ${quoteList(sheetsNotRead)}.`);
  }

  const b2bSheet = targets.find((t) => t.section === "B2B")?.name ?? targets[0]?.name;

  return {
    headers,
    rows,
    rowCount: rows.length,
    sheetName: b2bSheet,
    recognisedLayout: "GSTR_2B_PORTAL",
    notes,
    gstr2b: {
      formTitle,
      sheets: summaries,
      sheetsNotRead,
      counts,
      returnPeriod: findReturnPeriod(wb),
    },
  };
}

/** Open a buffer the way this reader needs and read it. */
export function parseGstr2bPortalExcel(buffer: Buffer): ParsedFile {
  return readGstr2bPortalWorkbook(XLSX.read(buffer, GSTR2B_READ_OPTIONS));
}
