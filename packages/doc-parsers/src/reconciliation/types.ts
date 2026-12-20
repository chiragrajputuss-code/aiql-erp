// ─── Cross-document reconciliation types ─────────────────────────────────────

export type ReconSeverity = "critical" | "review" | "info";

export interface ReconGap {
  code:        string;           // Stable check ID e.g. "GL26Q-001"
  severity:    ReconSeverity;
  title:       string;
  description: string;
  glAmount:    number | null;    // Amount per GL (null if not in GL)
  docAmount:   number | null;    // Amount per Form 26Q / GSTR-1 (null if not in doc)
  variance:    number;           // |glAmount - docAmount|, or full amount if one side missing
  party:       string | null;    // Deductee / customer name if available
  reference:   string | null;    // PAN / GSTIN / invoice number
  itcAmount?:  number | null;    // GST on the bill when the books carry it (GSTR-2B checks)
  glRows:      Record<string, unknown>[];
  docRows:     Record<string, unknown>[];
}

export interface ReconResult {
  type:             "GL_26Q" | "GL_GSTR1" | "GL_GSTR2B";
  connectionId:     string;
  reconciledAt:     Date;
  durationMs:       number;

  // Summary totals
  glTotal:          number;
  docTotal:         number;
  matchedTotal:     number;      // Amount reconciled (within tolerance)
  unmatchedTotal:   number;      // Total variance across all gaps

  totalGaps:        number;
  bySeverity:       Record<ReconSeverity, number>;

  gaps:             ReconGap[];

  /** GL vs GSTR-2B only: how the overall difference splits into known parts. */
  bridge?:          Gstr2bBridge;
}

/**
 * Why booked purchases differ from GSTR-2B, part by part. Signed so that
 *   glTotal - docTotal = bookedNotInDoc - docBookedOtherPeriod - docNotBooked + bookedTwice + other
 * "other" is what the parts do not explain (amount differences on matched
 * bills, bills booked without an invoice number). A CA would build this by
 * hand; with other ~ 0 the difference needs no hunting.
 */
export interface Gstr2bBridge {
  difference:           number;  // glTotal - docTotal (signed)
  bookedNotInDoc:       number;  // booked this period, not in this GSTR-2B
  bookedNotInDocCount:  number;
  docBookedOtherPeriod: number;  // in this GSTR-2B, booked in another period
  docBookedOtherCount:  number;
  docNotBooked:         number;  // in this GSTR-2B, not booked at all
  docNotBookedCount:    number;
  bookedTwice:          number;  // extra copies of bills booked more than once
  bookedTwiceCount:     number;
  other:                number;  // unexplained remainder (signed)
}

// GL row shape after reading from the dynamic table (canonical columns)
export interface GlRow {
  transaction_date: Date | null;
  account_name:     string | null;
  account_group:    string | null;
  party_name:       string | null;
  vendor_name:      string | null;
  customer_name:    string | null;
  debit_amount:     number;
  credit_amount:    number;
  net_amount:       number;
  tax_amount:       number;          // total GST on the voucher, 0 when the file has none
  description:      string | null;
  reference_number: string | null;
  voucher_type:     string | null;
  _raw:             Record<string, unknown>;
}
