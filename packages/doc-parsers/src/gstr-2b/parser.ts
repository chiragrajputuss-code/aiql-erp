import type { Gstr2BRow } from "../types";
import { parseNum, parseIndianDate } from "../coerce";

// ─── Column aliases (for Excel exports — already-flat rows) ──────────────────

type Gstr2BField = keyof Omit<Gstr2BRow, "_rowIndex" | "_raw">;

const ALIASES: Record<Gstr2BField, string[]> = {
  supplierGstin: [
    "supplier_gstin", "gstin_of_supplier", "seller_gstin", "ctin", "gstin",
  ],
  supplierName: [
    "supplier_name", "seller_name", "trade_name", "trdnm", "vendor_name", "party_name",
    "trade_legal_name",                       // portal Excel: "Trade/Legal name"
  ],
  invoiceNo: [
    "invoice_no", "invoice_number", "invoice num", "bill_no", "doc_no",
    "inv_no", "inum", "reference_no",
  ],
  invoiceDate: [
    "invoice_date", "invoice date", "bill_date", "doc_date", "idt", "date",
  ],
  invoiceValue: [
    "invoice_value", "invoice value", "total_invoice_value", "total_value",
    "gross_value", "inv_value", "val",
  ],
  taxableValue: [
    "taxable_value", "taxable value", "assessable_value",
    "net_amount", "base_amount", "txval",
  ],
  igst: ["igst", "igst_amount", "integrated_tax", "igst_amt"],
  cgst: ["cgst", "cgst_amount", "central_tax", "cgst_amt"],
  sgst: ["sgst", "sgst_amount", "state_tax", "sgst_amt", "utgst", "state_ut_tax", "sgst_utgst"],
  cess: ["cess", "cess_amount", "compensation_cess", "cess_amt"],
  itcEligible: [
    "itc_eligible", "eligible_for_itc", "is_itc_eligible", "itc_eligibility",
    "itcavl", "credit_eligibility",
    "itc_availability", "itc_available",      // portal Excel: "ITC Availability" (Yes / No)
  ],
  itcEligibleAmount: [
    "itc_eligible_amount", "itc_amount", "eligible_itc", "itc_credit_amount",
  ],
  itcReason: [
    "itc_reason", "rejection_reason", "ineligibility_reason", "rsn", "remarks",
    "reason",                                 // portal Excel: "Reason"
  ],
  supplyType: [
    "supply_type", "type", "document_type", "invoice_type", "transaction_type",
  ],
  hsnCode: ["hsn_code", "hsn", "sac_code", "sac", "hsn_sac"],
  placeOfSupply: ["place_of_supply", "pos", "supply_state", "state_code", "state"],
  // GSTN carries the supplier's actual GSTR-1 filing date and period on every
  // 2B record. Most tools ignore these; they are what distinguishes "vendor
  // never filed" from "vendor always files late".
  supplierFiledDate: [
    "supfildt", "supplier_filing_date", "supplier_filed_date", "gstr1_filing_date",
    "filing_date", "date_of_filing", "supplier_gstr1_filed_on",
    // portal Excel: "GSTR-1/IFF/GSTR-5 Filing Date" and its earlier wordings
    "gstr_1_iff_gstr_5_filing_date", "gstr_1_1a_iff_gstr_5_filing_date",
    "gstr_1_5_filing_date", "gstr_1_iff_filing_date", "gstr_1_filing_date",
  ],
  supplierFiledPeriod: [
    "supprd", "supplier_filing_period", "supplier_period", "gstr1_period",
    "return_period", "filing_period",
    // portal Excel: "GSTR-1/IFF/GSTR-5 Period" and its earlier wordings
    "gstr_1_iff_gstr_5_period", "gstr_1_1a_iff_gstr_5_period",
    "gstr_1_5_period", "gstr_1_iff_period", "gstr_1_period",
  ],
};

// Credit/debit note rows (portal sheets B2B-CDNR / B2B-CDNRA) carry their
// document in note_* columns and leave the invoice columns blank, so that no
// reader can mistake a credit note for an invoice.
const NOTE_ALIASES = {
  noteNo:    ["note_no", "note_number", "note_num", "ntnum"],
  noteDate:  ["note_date", "nt_dt"],
  noteValue: ["note_value"],
  noteType:  ["note_type", "ntty"],
};

// ─── Sections ─────────────────────────────────────────────────────────────────
// GSTR-2B lists four kinds of document from registered suppliers. Only the
// first is a purchase invoice:
//   B2B    original invoices
//   B2BA   amendments to invoices reported in an earlier period (the row shows
//          the full revised value; the credit effect is only the difference)
//   CDNR   credit and debit notes (a credit note REDUCES purchases and credit)
//   CDNRA  amendments to those notes

export type Gstr2bSection = "B2B" | "B2BA" | "CDNR" | "CDNRA";

const SECTION_CODES: Record<string, Gstr2bSection> = {
  b2ba: "B2BA", cdnr: "CDNR", cdnra: "CDNRA", b2bcdnr: "CDNR", b2bcdnra: "CDNRA",
};

/** Section a supply-type value names. Anything that is not an explicit B2BA / CDNR / CDNRA code is B2B. */
export function gstr2bSection(supplyType: string | null | undefined): Gstr2bSection {
  const code = String(supplyType ?? "").toLowerCase().replace(/[^a-z0-9]+/g, "");
  return SECTION_CODES[code] ?? "B2B";
}

export interface ParseGstr2BOptions {
  /**
   * "invoices" (default): original invoices only — section B2B. This is what
   * every caller has always received (the JSON path only ever read `b2b`), and
   * what the reconciliation sums as purchases.
   *
   * "all": also return amendments and credit/debit notes, with `supplyType`
   * set to "B2BA" / "CDNR" / "CDNRA". Amounts are as printed on the portal —
   * a credit note's amounts are POSITIVE. The caller must apply the sign
   * (see gstr2bNoteKind) and must not add these to purchases as they stand.
   */
  include?: "invoices" | "all";
}

/** For a CDNR / CDNRA row: is it a credit note or a debit note? Null when the row does not say. */
export function gstr2bNoteKind(row: Pick<Gstr2BRow, "_raw">): "credit" | "debit" | null {
  const raw = row._raw ?? {};
  const v = str(pick(raw, buildLookup(raw), NOTE_ALIASES.noteType)).toLowerCase();
  if (!v) return null;
  if (v === "c" || v.includes("credit")) return "credit";
  if (v === "d" || v.includes("debit"))  return "debit";
  return null;
}

// ─── Return period ────────────────────────────────────────────────────────────

const PERIOD_MONTHS: Record<string, number> = {
  jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6,
  jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12,
};
const FULL_MONTHS = [
  "january", "february", "march", "april", "may", "june",
  "july", "august", "september", "october", "november", "december",
];

function mmyyyy(month: number, year: number): string | null {
  // GST began in July 2017; a period outside 2017–2099 is a misread, not a period.
  if (!Number.isInteger(month) || !Number.isInteger(year)) return null;
  if (month < 1 || month > 12 || year < 2017 || year > 2099) return null;
  return `${month < 10 ? "0" : ""}${month}${year}`;
}

/**
 * A return period in any form the portal or a spreadsheet writes it, as the
 * "MMYYYY" string the rest of the pipeline expects (GSTN's own `supprd` form).
 *
 *   "102026" · "52026" (leading zero lost) · "202610" · "Oct'26" · "Oct-26"
 *   "Oct 2026" · "October 2026" · "10/2026" · "10-2026" · "2026-10" · "2026-10-01"
 *
 * Returns null — never a guess — for anything else, including "10/26" (which
 * could be 26 October) and a full date that is not the 1st of a month.
 */
export function normaliseReturnPeriod(v: unknown): string | null {
  if (v === null || v === undefined) return null;
  if (v instanceof Date) return null; // a period is a month, not an instant; no safe reading
  if (typeof v === "number") {
    if (!Number.isInteger(v)) return null;
    v = String(v);
  }
  const s = String(v).replace(/\s+/g, " ").trim();
  if (!s) return null;

  // MMYYYY, or MYYYY where a spreadsheet dropped the leading zero
  let m = /^(\d{1,2})(\d{4})$/.exec(s);
  if (m) {
    const direct = mmyyyy(+m[1], +m[2]);
    if (direct) return direct;
    // YYYYMM. Cannot collide with MMYYYY: no year 2017–2099 starts with a valid month.
    const ym = /^(\d{4})(\d{2})$/.exec(s);
    return ym ? mmyyyy(+ym[2], +ym[1]) : null;
  }

  // Mon'YY · Mon-YY · Mon YY · Mon/YYYY · October 2026
  m = /^([A-Za-z]{3,9})\.?[\s'’`\-\/,]*(\d{4}|\d{2})$/.exec(s);
  if (m) {
    const name = m[1].toLowerCase();
    const month = PERIOD_MONTHS[name.slice(0, 3)];
    // a three-letter abbreviation, "Sept", or the full month name — nothing else
    const valid = month !== undefined && (name.length === 3 || name === "sept" || name === FULL_MONTHS[month - 1]);
    if (!valid) return null;
    return mmyyyy(month, m[2].length === 2 ? 2000 + +m[2] : +m[2]);
  }

  // MM/YYYY · MM-YYYY · MM.YYYY
  m = /^(\d{1,2})[\/\-.](\d{4})$/.exec(s);
  if (m) return mmyyyy(+m[1], +m[2]);

  // YYYY-MM · YYYY/MM
  m = /^(\d{4})[\/\-.](\d{1,2})$/.exec(s);
  if (m) return mmyyyy(+m[2], +m[1]);

  // ISO date, only the 1st of a month (how a spreadsheet stores a month)
  m = /^(\d{4})-(\d{2})-01(?:[T\s].*)?$/.exec(s);
  if (m) return mmyyyy(+m[2], +m[1]);

  return null;
}

// ─── Helpers (shared parsing primitives — same pattern as gstr-1/parser.ts) ──

/** How headings have always been matched: lower case, spaces to underscores. */
function legacyKey(key: string): string {
  return key.toLowerCase().trim().replace(/\s+/g, "_");
}

/**
 * Looser form for headings copied straight off the portal sheet: bracketed
 * units dropped and every run of punctuation collapsed, so
 * "Taxable Value (₹)" → "taxable_value", "State/UT Tax(₹)" → "state_ut_tax",
 * "GSTR-1/IFF/GSTR-5 Period" → "gstr_1_iff_gstr_5_period". This is also the
 * form a heading takes once it has been stored as a database column.
 */
function looseKey(key: string): string {
  return key.toLowerCase().replace(/\([^)]*\)/g, " ").replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
}

function buildLookup(raw: Record<string, unknown>): Map<string, string> {
  const map = new Map<string, string>();
  for (const key of Object.keys(raw)) map.set(legacyKey(key), key);
  // Loose forms only fill gaps — they never displace a heading that already matched.
  for (const key of Object.keys(raw)) {
    const loose = looseKey(key);
    if (loose && !map.has(loose)) map.set(loose, key);
  }
  return map;
}

function pick(raw: Record<string, unknown>, lookup: Map<string, string>, aliases: string[]): unknown {
  for (const alias of aliases) {
    const normalised = alias.toLowerCase().trim().replace(/\s+/g, "_");
    const actualKey  = lookup.get(normalised);
    if (actualKey !== undefined && raw[actualKey] !== undefined && raw[actualKey] !== null && raw[actualKey] !== "") {
      return raw[actualKey];
    }
  }
  return null;
}

function str(v: unknown): string {
  return v === null || v === undefined ? "" : String(v).trim();
}

const num = parseNum;

// Kept as a named wrapper so existing call sites read unchanged. Robust to
// GSTN-portal date formats, Tally "d-Mon-yyyy", and Indian day-first ordering.
function parseDate(v: unknown): Date | null {
  return parseIndianDate(v);
}

function bool(v: unknown): boolean {
  if (!v) return false;
  const s = String(v).trim().toLowerCase();
  return s === "y" || s === "yes" || s === "true" || s === "1";
}

// ─── JSON flattening ──────────────────────────────────────────────────────────
// GSTN's GSTR-2B JSON export nests invoices three levels deep:
//   data.docdata.b2b[] (one per supplier) -> inv[] (one per invoice) -> items[] (tax lines)
// Flatten to one row per invoice (summing tax across items) using the same
// field names as the Excel export, so the alias table above applies to both.

interface Gstr2bJsonItem {
  txval?: number; igst?: number; cgst?: number; sgst?: number; cess?: number;
}
interface Gstr2bJsonInvoice {
  inum?: string; idt?: string; dt?: string; val?: number; pos?: string;
  itcavl?: string; rsn?: string; typ?: string;
  items?: Gstr2bJsonItem[];
}
interface Gstr2bJsonSupplier {
  ctin?: string; trdnm?: string;
  // Supplier's GSTR-1 filing date and period sit on the supplier, not the invoice.
  supfildt?: string; supprd?: string;
  inv?: Gstr2bJsonInvoice[];
}

function isNestedJson(input: unknown): input is Record<string, unknown> {
  if (typeof input !== "object" || input === null) return false;
  const obj = input as Record<string, unknown>;
  const docdata = (obj.docdata ?? (obj.data as Record<string, unknown> | undefined)?.docdata) as
    | Record<string, unknown>
    | undefined;
  return Array.isArray(docdata?.b2b);
}

function flattenGstr2bJson(input: Record<string, unknown>): Record<string, unknown>[] {
  const docdata = (input.docdata ?? (input.data as Record<string, unknown>).docdata) as Record<string, unknown>;
  const suppliers = (docdata.b2b ?? []) as Gstr2bJsonSupplier[];
  const flat: Record<string, unknown>[] = [];

  for (const supplier of suppliers) {
    for (const inv of supplier.inv ?? []) {
      const items = inv.items ?? [];
      const taxable = items.reduce((s, i) => s + (i.txval ?? 0), 0);
      const igst    = items.reduce((s, i) => s + (i.igst ?? 0), 0);
      const cgst    = items.reduce((s, i) => s + (i.cgst ?? 0), 0);
      const sgst    = items.reduce((s, i) => s + (i.sgst ?? 0), 0);
      const cess    = items.reduce((s, i) => s + (i.cess ?? 0), 0);

      flat.push({
        ctin:   supplier.ctin,
        trdnm:  supplier.trdnm,
        inum:   inv.inum,
        idt:    inv.idt ?? inv.dt,
        val:    inv.val,
        pos:    inv.pos,
        itcavl: inv.itcavl,
        rsn:    inv.rsn,
        type:   inv.typ ?? "B2B",
        txval:  taxable,
        igst, cgst, sgst, cess,
        supfildt: supplier.supfildt,
        supprd:   supplier.supprd,
      });
    }
  }

  return flat;
}

// ─── Parser ───────────────────────────────────────────────────────────────────

export function parseGstr2B(
  rows: Record<string, unknown>[] | Record<string, unknown>,
  opts: ParseGstr2BOptions = {},
): Gstr2BRow[] {
  const flatRows = isNestedJson(rows)
    ? flattenGstr2bJson(rows)
    : (rows as Record<string, unknown>[]);

  if (flatRows.length === 0) return [];
  const lookup = buildLookup(flatRows[0]);
  const includeAll = opts.include === "all";

  return flatRows
    .map((raw, idx): Gstr2BRow | null => {
      const supplyTypeRaw = str(pick(raw, lookup, ALIASES.supplyType));
      const section = gstr2bSection(supplyTypeRaw);
      // Amendments and credit/debit notes are not purchase invoices. They are
      // returned only to a caller that asks for them and will treat them as
      // what they are.
      if (section !== "B2B" && !includeAll) return null;
      const isNote = section === "CDNR" || section === "CDNRA";

      let invoiceNo = str(pick(raw, lookup, ALIASES.invoiceNo));
      if (!invoiceNo && isNote) invoiceNo = str(pick(raw, lookup, NOTE_ALIASES.noteNo));
      if (!invoiceNo) return null;
      if (invoiceNo.toLowerCase() === "invoice_no" || invoiceNo.toLowerCase() === "invoice no") return null;

      const supplierGstin = str(pick(raw, lookup, ALIASES.supplierGstin));
      const itcRaw = pick(raw, lookup, ALIASES.itcEligible);
      // GSTN JSON uses itcavl: "Y"/"N"; treat missing as eligible (Excel
      // exports without this column are assumed to be eligible by default)
      const itcEligible = itcRaw === null ? true : bool(itcRaw);

      const taxableValue = num(pick(raw, lookup, ALIASES.taxableValue));
      const totalTax = num(pick(raw, lookup, ALIASES.igst))
        + num(pick(raw, lookup, ALIASES.cgst))
        + num(pick(raw, lookup, ALIASES.sgst))
        + num(pick(raw, lookup, ALIASES.cess));

      const dateRaw  = pick(raw, lookup, ALIASES.invoiceDate)  ?? (isNote ? pick(raw, lookup, NOTE_ALIASES.noteDate)  : null);
      const valueRaw = pick(raw, lookup, ALIASES.invoiceValue) ?? (isNote ? pick(raw, lookup, NOTE_ALIASES.noteValue) : null);

      return {
        supplierGstin: supplierGstin || null,
        supplierName:  str(pick(raw, lookup, ALIASES.supplierName)) || null,
        invoiceNo,
        invoiceDate:   parseDate(dateRaw),
        invoiceValue:  num(valueRaw),
        taxableValue,
        igst:          num(pick(raw, lookup, ALIASES.igst)),
        cgst:          num(pick(raw, lookup, ALIASES.cgst)),
        sgst:          num(pick(raw, lookup, ALIASES.sgst)),
        cess:          num(pick(raw, lookup, ALIASES.cess)),
        itcEligible,
        itcEligibleAmount: itcEligible ? totalTax : num(pick(raw, lookup, ALIASES.itcEligibleAmount)),
        itcReason:     str(pick(raw, lookup, ALIASES.itcReason)) || null,
        // A section code is normalised ("B2B-CDNR" → "CDNR"); any other value
        // (an invoice type such as "Regular" or "R") is kept as it was.
        supplyType:    section !== "B2B" ? section : (supplyTypeRaw || "B2B"),
        hsnCode:       str(pick(raw, lookup, ALIASES.hsnCode)) || null,
        placeOfSupply: str(pick(raw, lookup, ALIASES.placeOfSupply)),
        supplierFiledDate:   parseDate(pick(raw, lookup, ALIASES.supplierFiledDate)),
        // Always "MMYYYY" or null: "May'26", "Oct-26", "52026" are converted,
        // anything that cannot be read with certainty is dropped.
        supplierFiledPeriod: normaliseReturnPeriod(pick(raw, lookup, ALIASES.supplierFiledPeriod)),
        _rowIndex:     idx,
        _raw:          raw,
      };
    })
    .filter((r): r is Gstr2BRow => r !== null);
}
