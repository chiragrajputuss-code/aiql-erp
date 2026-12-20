// GL ↔ GSTR-2B Reconciliation
// Unlike GL ↔ GSTR-1 (which checks the business's own outward filing),
// this checks whether the business is actually getting the Input Tax
// Credit its books assume it's getting — which depends on whether each
// *vendor* filed their own GSTR-1 in time. A purchase booked in the GL
// with no matching GSTR-2B entry means the vendor hasn't filed and the
// credit is at risk of being blocked or reversed.

import type { Gstr2BRow } from "../types";
import type { ReconGap, ReconResult } from "./types";
import { parseGlRows, filterPurchaseRows, effectiveAmount, sumAmount, nameSimilarity, normalizeInvoiceNo } from "./gl-utils";
import { calendarDay } from "../coerce";

const TOLERANCE = 100; // ₹100 — invoices can round differently
const CRITICAL_THRESHOLD = 10_000; // ITC at risk above this is critical, not just a review item

interface InvoiceSummary {
  invoiceNo:    string;
  taxableValue: number;
  totalTax:     number;
  itcEligible:  boolean;
  rows:         Gstr2BRow[];
}

function groupByInvoice(rows: Gstr2BRow[]): Map<string, InvoiceSummary> {
  const map = new Map<string, InvoiceSummary>();
  for (const row of rows) {
    const key = normalizeInvoiceNo(row.invoiceNo);
    if (!key) continue;
    const existing = map.get(key);
    if (existing) {
      existing.taxableValue += row.taxableValue;
      existing.totalTax     += row.igst + row.cgst + row.sgst + row.cess;
      existing.itcEligible   = existing.itcEligible && row.itcEligible;
      existing.rows.push(row);
    } else {
      map.set(key, {
        invoiceNo:    key,
        taxableValue: row.taxableValue,
        totalTax:     row.igst + row.cgst + row.sgst + row.cess,
        itcEligible:  row.itcEligible,
        rows:         [row],
      });
    }
  }
  return map;
}

export interface Gstr2BReconOptions {
  // The month this GSTR-2B covers. A CA uploads a year-to-date ledger and one
  // month's 2B: only that month's bills should be expected in it. Without a
  // period every bill in the file is compared, which is right only when the
  // ledger itself is a single month. Both are calendar days and the end day
  // is included in full, whatever time of day or timezone the Date carries.
  periodStart?: Date | null;
  periodEnd?:   Date | null;
}

export function reconcileGlGstr2B(
  glRawRows:    Record<string, unknown>[],
  gstr2bRows:   Gstr2BRow[],
  connectionId: string,
  opts:         Gstr2BReconOptions = {},
): ReconResult {
  const t0 = Date.now();
  const gaps: ReconGap[] = [];

  const allPurchases = filterPurchaseRows(parseGlRows(glRawRows));
  const { periodStart, periodEnd } = opts;
  // Whole calendar days, both ends inclusive. Comparing instants here made the
  // result depend on the machine's timezone: see calendarDate() in coerce.ts.
  const firstDay = periodStart ? calendarDay(periodStart) : -Infinity;
  const lastDay  = periodEnd   ? calendarDay(periodEnd)   : Infinity;
  const inPeriod = (d: Date | null) => {
    if (!d) return true;
    const day = calendarDay(d);
    return day >= firstDay && day <= lastDay;
  };
  const glRows   = allPurchases.filter((r) => inPeriod(r.transaction_date));
  const glTotal  = sumAmount(glRows);
  const docTotal = gstr2bRows.reduce((acc, r) => acc + r.taxableValue, 0);

  // ── Check 1: Overall GL purchases vs GSTR-2B taxable total ───────────────
  const overallVariance = Math.abs(glTotal - docTotal);
  if (overallVariance > TOLERANCE) {
    gaps.push({
      code:        "G2BGL-001",
      severity:    overallVariance > 50_000 ? "critical" : "review",
      title:       "Purchases booked in GL differ from GSTR-2B taxable value",
      description: `GL purchase total: ₹${glTotal.toFixed(2)}, GSTR-2B taxable value: ₹${docTotal.toFixed(2)}. Difference: ₹${overallVariance.toFixed(2)}.`,
      glAmount:    glTotal,
      docAmount:   docTotal,
      variance:    overallVariance,
      party:       null,
      reference:   null,
      glRows:      glRows.map((r) => r._raw),
      docRows:     gstr2bRows.map((r) => r._raw),
    });
  }

  const invoiceMap = groupByInvoice(gstr2bRows);

  // ── Check 2: GL purchase invoices with no GSTR-2B entry at all ────────────
  // This is the headline bucket: the business claimed/booked the purchase,
  // but the vendor hasn't filed, so GSTN shows nothing — ITC is at risk.
  for (const gl of glRows) {
    const ref = normalizeInvoiceNo(gl.reference_number);
    if (!ref) continue;
    if (!invoiceMap.has(ref)) {
      const amount = effectiveAmount(gl);
      gaps.push({
        itcAmount:   gl.tax_amount > 0 ? gl.tax_amount : null,
        code:        "G2BGL-002",
        severity:    amount > CRITICAL_THRESHOLD ? "critical" : "review",
        title:       `Invoice ${ref} in GL not found in GSTR-2B: vendor may not have filed`,
        description: `GL records a purchase of ₹${amount.toFixed(2)} against invoice ${ref}, but it does not appear in GSTR-2B. The supplier has likely not filed their GSTR-1 for this period. The related ITC is at risk of being blocked or reversed.`,
        glAmount:    amount,
        docAmount:   null,
        variance:    amount,
        party:       gl.vendor_name ?? gl.party_name,
        reference:   ref,
        glRows:      [gl._raw],
        docRows:     [],
      });
    }
  }

  // ── Check 3: GSTR-2B invoices with no GL entry — ITC available but unclaimed
  // Looked up across the whole ledger, not just this month: a late-filing
  // supplier's bill booked last month shows up in this month's 2B and is not
  // missing from the books.
  const glRefSet = new Set(
    allPurchases.map((r) => normalizeInvoiceNo(r.reference_number)).filter(Boolean)
  );
  for (const [invoiceNo, inv] of invoiceMap) {
    if (!glRefSet.has(invoiceNo)) {
      gaps.push({
        itcAmount:   inv.totalTax,
        code:        "G2BGL-003",
        severity:    "review",
        title:       `Invoice ${invoiceNo} in GSTR-2B not found in GL`,
        description: `GSTR-2B shows invoice ${invoiceNo} (taxable ₹${inv.taxableValue.toFixed(2)}) as available for ITC, but it has not been booked in the GL. This credit may be going unclaimed.`,
        glAmount:    null,
        docAmount:   inv.taxableValue,
        variance:    inv.taxableValue,
        party:       inv.rows[0]?.supplierName ?? null,
        reference:   invoiceNo,
        glRows:      [],
        docRows:     inv.rows.map((r) => r._raw),
      });
    }
  }

  // ── Check 4: Matched invoices where ITC is marked ineligible ──────────────
  for (const gl of glRows) {
    const ref = normalizeInvoiceNo(gl.reference_number);
    if (!ref) continue;
    const inv = invoiceMap.get(ref);
    if (!inv || inv.itcEligible) continue;
    const reason = inv.rows[0]?.itcReason;
    gaps.push({
      code:        "G2BGL-004",
      severity:    "review",
      title:       `ITC ineligible for invoice ${ref} despite being booked`,
      description: `Invoice ${ref} is booked in the GL but GSTR-2B marks the credit as ineligible${reason ? ` (${reason})` : ""}. Verify whether ITC was claimed on this invoice.`,
      glAmount:    effectiveAmount(gl),
      docAmount:   inv.taxableValue,
      variance:    inv.totalTax,
      party:       gl.vendor_name ?? gl.party_name,
      reference:   ref,
      glRows:      [gl._raw],
      docRows:     inv.rows.map((r) => r._raw),
    });
  }

  // ── Check 5: Party name mismatches on matched invoices ────────────────────
  for (const gl of glRows) {
    const ref = normalizeInvoiceNo(gl.reference_number);
    if (!ref) continue;
    const inv = invoiceMap.get(ref);
    if (!inv) continue;
    const glParty  = gl.vendor_name ?? gl.party_name ?? "";
    const docParty = inv.rows[0]?.supplierName ?? "";
    if (glParty && docParty && nameSimilarity(glParty, docParty) < 0.4) {
      gaps.push({
        code:        "G2BGL-005",
        severity:    "info",
        title:       `Supplier name mismatch for invoice ${ref}`,
        description: `GL: "${glParty}" vs GSTR-2B: "${docParty}". May indicate a data entry error or GSTIN mismatch.`,
        glAmount:    effectiveAmount(gl),
        docAmount:   inv.taxableValue,
        variance:    0,
        party:       glParty,
        reference:   ref,
        glRows:      [gl._raw],
        docRows:     inv.rows.map((r) => r._raw),
      });
    }
  }

  // ── Check 6: the same bill booked twice ───────────────────────────────────
  // GSTR-2B has the invoice once, the books have it twice (two entries of the
  // same amount, together one full bill more than 2B). Strict on purpose: a
  // bill legitimately split over several ledger lines does not look like this.
  const byRef = new Map<string, typeof glRows>();
  for (const gl of glRows) {
    const ref = normalizeInvoiceNo(gl.reference_number);
    if (!ref || !invoiceMap.has(ref)) continue;
    byRef.set(ref, [...(byRef.get(ref) ?? []), gl]);
  }
  for (const [ref, rows] of byRef) {
    if (rows.length < 2) continue;
    const inv = invoiceMap.get(ref)!;
    const extra = sumAmount(rows) - inv.taxableValue;
    if (extra <= TOLERANCE) continue;
    const copy = rows.find((a, i) => rows.some((b, j) => j !== i
      && Math.abs(effectiveAmount(a) - effectiveAmount(b)) <= TOLERANCE)
      && Math.abs(effectiveAmount(a) - extra) <= TOLERANCE);
    if (!copy) continue;
    const same = rows.filter((r) => Math.abs(effectiveAmount(r) - effectiveAmount(copy)) <= TOLERANCE);
    // The number as booked ("INV-7"), not the matching key ("INV7"): the CA
    // searches the ledger for it.
    const asBooked = String(copy.reference_number ?? ref).trim();
    gaps.push({
      code:        "G2BGL-006",
      severity:    extra > CRITICAL_THRESHOLD ? "critical" : "review",
      title:       `Invoice ${asBooked} booked twice in GL, once in GSTR-2B`,
      description: `Invoice ${asBooked} (taxable ₹${inv.taxableValue.toFixed(2)} in GSTR-2B) is booked ${same.length} times in the GL for ₹${effectiveAmount(copy).toFixed(2)} each. The books carry ₹${extra.toFixed(2)} more than the bill.`,
      glAmount:    sumAmount(rows),
      docAmount:   inv.taxableValue,
      variance:    extra,
      itcAmount:   copy.tax_amount > 0 ? copy.tax_amount : null,
      party:       copy.vendor_name ?? copy.party_name ?? inv.rows[0]?.supplierName ?? null,
      reference:   asBooked,
      glRows:      same.map((r) => r._raw),
      docRows:     inv.rows.map((r) => r._raw),
    });
  }

  // ── Bridge: split the overall difference into the parts above ────────────
  const periodRefs = new Set(glRows.map((r) => normalizeInvoiceNo(r.reference_number)).filter(Boolean));
  let bookedNotInDoc = 0, bookedNotInDocCount = 0, docNotBooked = 0, docNotBookedCount = 0;
  let bookedTwice = 0, bookedTwiceCount = 0;
  for (const g of gaps) {
    if (g.code === "G2BGL-006") { bookedTwice += g.variance; bookedTwiceCount++; }
    if (g.code === "G2BGL-002") { bookedNotInDoc += g.variance; bookedNotInDocCount++; }
    if (g.code === "G2BGL-003") { docNotBooked += g.variance; docNotBookedCount++; }
  }
  let docBookedOtherPeriod = 0, docBookedOtherCount = 0;
  for (const [invoiceNo, inv] of invoiceMap) {
    if (glRefSet.has(invoiceNo) && !periodRefs.has(invoiceNo)) {
      docBookedOtherPeriod += inv.taxableValue;
      docBookedOtherCount++;
    }
  }
  const difference = glTotal - docTotal;
  const bridge = {
    difference, bookedNotInDoc, bookedNotInDocCount,
    docBookedOtherPeriod, docBookedOtherCount, docNotBooked, docNotBookedCount,
    bookedTwice, bookedTwiceCount,
    other: difference - bookedNotInDoc + docBookedOtherPeriod + docNotBooked - bookedTwice,
  };

  // ── Build result ───────────────────────────────────────────────────────────
  const bySeverity = { critical: 0, review: 0, info: 0 };
  let totalVariance = 0;
  for (const g of gaps) {
    bySeverity[g.severity]++;
    totalVariance += g.variance;
  }

  return {
    type:           "GL_GSTR2B",
    connectionId,
    reconciledAt:   new Date(),
    durationMs:     Date.now() - t0,
    glTotal,
    docTotal,
    matchedTotal:   Math.max(0, Math.min(glTotal, docTotal) - overallVariance),
    unmatchedTotal: totalVariance,
    totalGaps:      gaps.length,
    bridge,
    bySeverity,
    gaps,
  };
}
