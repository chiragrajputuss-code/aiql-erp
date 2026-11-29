import type { GlRow } from "./types";
import { parseNum, parseIndianDate } from "../coerce";

// ─── Parse raw DB rows into typed GlRows ─────────────────────────────────────
// Amount/date coercion is delegated to the shared robust parsers so Tally/Busy
// exports (₹, Dr/Cr, day-first dates, "1-Apr-2026") are read correctly.

const num = parseNum;

function str(v: unknown): string | null {
  if (v === null || v === undefined || String(v).trim() === "") return null;
  return String(v).trim();
}

const parseDate = parseIndianDate;

export function parseGlRows(rows: Record<string, unknown>[]): GlRow[] {
  return rows.map((r) => ({
    transaction_date: parseDate(r["transaction_date"]),
    account_name:     str(r["account_name"]),
    account_group:    str(r["account_group"]),
    party_name:       str(r["party_name"]),
    vendor_name:      str(r["vendor_name"]),
    customer_name:    str(r["customer_name"]),
    debit_amount:     num(r["debit_amount"]),
    credit_amount:    num(r["credit_amount"]),
    net_amount:       num(r["net_amount"]),
    tax_amount:       num(r["tax_amount"]),
    description:      str(r["description"]),
    reference_number: str(r["reference_number"]),
    voucher_type:     str(r["voucher_type"]),
    _raw:             r,
  }));
}

// ─── TDS keyword filter ───────────────────────────────────────────────────────
// Return GL rows that look like TDS entries (booked as expense or liability)

const TDS_KEYWORDS = [
  "tds", "tax deducted", "tax deduction", "tax at source",
  "tds payable", "tds liability", "tds deducted",
  "194c", "194j", "194h", "194a", "194i", "194q", "206c",
];

function matchesTds(row: GlRow): boolean {
  const fields = [
    row.account_name,
    row.account_group,
    row.description,
    row.voucher_type,
  ].filter(Boolean).map((f) => f!.toLowerCase());
  return fields.some((f) => TDS_KEYWORDS.some((kw) => f.includes(kw)));
}

export function filterTdsRows(rows: GlRow[]): GlRow[] {
  return rows.filter(matchesTds);
}

// ─── Sales keyword filter ─────────────────────────────────────────────────────

const SALES_KEYWORDS = [
  "sales", "revenue", "income", "turnover", "sale",
  "outward supply", "gst sales", "tax invoice",
];

const SALES_VOUCHER_TYPES = ["sales", "sale", "invoice", "tax invoice"];

export function filterSalesRows(rows: GlRow[]): GlRow[] {
  return rows.filter((row) => {
    const fields = [row.account_name, row.account_group, row.description]
      .filter(Boolean).map((f) => f!.toLowerCase());
    const voucher = (row.voucher_type ?? "").toLowerCase();
    return (
      fields.some((f) => SALES_KEYWORDS.some((kw) => f.includes(kw))) ||
      SALES_VOUCHER_TYPES.some((vt) => voucher.includes(vt))
    );
  });
}

// ─── Purchase keyword filter ──────────────────────────────────────────────────

const PURCHASE_KEYWORDS = [
  "purchase", "inward supply", "purchase invoice", "expense", "gst purchase",
  "purc", "creditor", "raw material", "input",
];

const PURCHASE_VOUCHER_TYPES = [
  "purchase", "purchase invoice", "bill", "purc", "purchase a/c", "gst purchase",
];

// When the export carries voucher types (every Tally export does), a purchase is
// a Purchase voucher. Keyword matching is only the fallback for files without
// them: on a full ledger it would also catch salaries and electricity, whose
// group ("Indirect Expenses") contains "expense", and payments to creditors.
const isPurchaseVoucher = (vt: string | null) =>
  PURCHASE_VOUCHER_TYPES.some((t) => (vt ?? "").toLowerCase().includes(t));

export function filterPurchaseRows(rows: GlRow[]): GlRow[] {
  const byVoucher = rows.filter((row) => isPurchaseVoucher(row.voucher_type));
  if (byVoucher.length > 0) return byVoucher;
  return rows.filter((row) => {
    const fields = [row.account_name, row.account_group, row.description]
      .filter(Boolean).map((f) => f!.toLowerCase());
    const voucher = (row.voucher_type ?? "").toLowerCase();
    return (
      fields.some((f) => PURCHASE_KEYWORDS.some((kw) => f.includes(kw))) ||
      PURCHASE_VOUCHER_TYPES.some((vt) => voucher.includes(vt))
    );
  });
}

// ─── Payment keyword filter ───────────────────────────────────────────────────
// Payments made out — the pool the duplicate-payment investigation scans.

const PAYMENT_KEYWORDS = ["payment to", "paid to", "vendor payment", "supplier payment"];

const PAYMENT_VOUCHER_TYPES = [
  "payment", "bank payment", "cash payment", "contra", "pymt", "bank pymt", "payment voucher",
];

export function filterPaymentRows(rows: GlRow[]): GlRow[] {
  return rows.filter((row) => {
    const fields = [row.account_name, row.account_group, row.description]
      .filter(Boolean).map((f) => f!.toLowerCase());
    const voucher = (row.voucher_type ?? "").toLowerCase();
    return (
      PAYMENT_VOUCHER_TYPES.some((vt) => voucher.includes(vt)) ||
      fields.some((f) => PAYMENT_KEYWORDS.some((kw) => f.includes(kw)))
    );
  });
}

// ─── Invoice-number normalisation ─────────────────────────────────────────────
// Strip separators and leading zeros so "INV/2024/001" and "INV-2024-1" match.

export function normalizeInvoiceNo(ref: string | null | undefined): string {
  if (!ref) return "";
  return String(ref)
    .toUpperCase()
    .trim()
    // Drop leading zeros from every numeric run — while separators still mark
    // the run boundaries. Must run BEFORE separators are stripped, else e.g.
    // "MSRM/26/0412" fuses to "MSRM260412" and the zero on "0412" is no longer
    // at a boundary. `(^|[^0-9])` = a run starts at string-start, a letter, or a
    // separator, so this catches "0412", "INV0412" and "0001" alike.
    .replace(/(^|[^0-9])0+(\d)/g, "$1$2")
    .replace(/[\s/\-_.#]/g, "")           // then drop separators
    .trim();
}

// ─── Amount helpers ───────────────────────────────────────────────────────────

export function effectiveAmount(row: GlRow): number {
  if (row.net_amount !== 0) return Math.abs(row.net_amount);
  // For TDS: debit side increases TDS asset, credit side increases TDS liability
  return Math.abs(row.debit_amount || row.credit_amount);
}

export function sumAmount(rows: GlRow[]): number {
  return rows.reduce((acc, r) => acc + effectiveAmount(r), 0);
}

// ─── Fuzzy name matching ──────────────────────────────────────────────────────
// Simple token overlap; avoids dependency on external libraries

export function normaliseName(name: string): string {
  return name
    .toLowerCase()
    .replace(/\bpvt\b|\bltd\b|\blimited\b|\bprivate\b|\bllp\b/g, "")
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function nameSimilarity(a: string, b: string): number {
  const tokA = new Set(normaliseName(a).split(" ").filter(Boolean));
  const tokB = new Set(normaliseName(b).split(" ").filter(Boolean));
  if (tokA.size === 0 || tokB.size === 0) return 0;
  let overlap = 0;
  for (const t of tokA) if (tokB.has(t)) overlap++;
  return overlap / Math.max(tokA.size, tokB.size);
}
