import { describe, it, expect } from "vitest";
import {
  parseGstr2B, normaliseReturnPeriod, gstr2bSection, gstr2bNoteKind,
} from "../gstr-2b/parser";

// All GSTINs, names and amounts below are made up.
const GSTIN = "27ABCDE1234F1Z5";

const ymd = (d: Date | null) => (d ? [d.getFullYear(), d.getMonth() + 1, d.getDate()] : null);

// ─── Headings exactly as printed on the portal's B2B sheet ────────────────────

describe("parseGstr2B — headings copied straight from the portal sheet", () => {
  // A person who deletes the title rows and keeps the lower heading row gets
  // these column names. They must map without any renaming.
  const portalRow = {
    "GSTIN of supplier":             GSTIN,
    "Trade/Legal name":              "Sahyadri Steel Traders",
    "Invoice number":                "SST/26-27/041",
    "Invoice type":                  "Regular",
    "Invoice Date":                  "21/05/2026",
    "Invoice Value(₹)":              "30,385.00",
    "Place of supply":               "Maharashtra",
    "Supply Attract Reverse Charge": "No",
    "Taxable Value (₹)":             "25,750.00",
    "Integrated Tax(₹)":             "4,635.00",
    "Central Tax(₹)":                "-",
    "State/UT Tax(₹)":               "-",
    "Cess(₹)":                       "0.00",
    "GSTR-1/IFF/GSTR-5 Period":      "May'26",
    "GSTR-1/IFF/GSTR-5 Filing Date": "09/06/2026",
    "ITC Availability":              "Yes",
    "Reason":                        "",
    "Applicable % of Tax Rate":      "100%",
  };

  it("maps every portal heading, including the filing period and date", () => {
    const [row] = parseGstr2B([portalRow]);
    expect(row).toMatchObject({
      supplierGstin: GSTIN,
      supplierName:  "Sahyadri Steel Traders",
      invoiceNo:     "SST/26-27/041",
      invoiceValue:  30385,
      taxableValue:  25750,
      igst: 4635, cgst: 0, sgst: 0, cess: 0,
      itcEligible:   true,
      itcEligibleAmount: 4635,
      itcReason:     null,
      placeOfSupply: "Maharashtra",
      supplierFiledPeriod: "052026",
    });
    expect(ymd(row.invoiceDate)).toEqual([2026, 5, 21]);
    expect(ymd(row.supplierFiledDate)).toEqual([2026, 6, 9]);
  });

  it("maps the same headings once they have been stored as database column names", () => {
    const stored: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(portalRow)) {
      stored[k.toLowerCase().trim().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "")] = v === "" ? null : v;
    }
    expect(Object.keys(stored)).toContain("gstr_1_iff_gstr_5_filing_date");
    const [row] = parseGstr2B([stored]);
    expect(row).toMatchObject({
      supplierGstin: GSTIN, supplierName: "Sahyadri Steel Traders", invoiceNo: "SST/26-27/041",
      taxableValue: 25750, igst: 4635, itcEligible: true, supplierFiledPeriod: "052026",
    });
    expect(ymd(row.supplierFiledDate)).toEqual([2026, 6, 9]);
  });

  it("reads 'ITC Availability: No' with its reason", () => {
    const [row] = parseGstr2B([{ ...portalRow, "ITC Availability": "No", "Reason": "Return filed after the due date" }]);
    expect(row.itcEligible).toBe(false);
    expect(row.itcReason).toBe("Return filed after the due date");
  });

  it("reads State/UT tax (previously unmatched, so SGST came out as zero)", () => {
    const [row] = parseGstr2B([{ ...portalRow, "Integrated Tax(₹)": "-", "Central Tax(₹)": "2,317.50", "State/UT Tax(₹)": "2,317.50" }]);
    expect(row).toMatchObject({ igst: 0, cgst: 2317.5, sgst: 2317.5, itcEligibleAmount: 4635 });
  });

  it("still prefers an exact heading match over a loose one", () => {
    const [row] = parseGstr2B([{ invoice_no: "EXACT-1", "Invoice No.": "LOOSE-1", taxable_value: 100 }]);
    expect(row.invoiceNo).toBe("EXACT-1");
  });
});

// ─── Return period ────────────────────────────────────────────────────────────

describe("normaliseReturnPeriod — always MMYYYY or null", () => {
  it.each([
    ["102026",        "102026"],
    ["042026",        "042026"],
    ["52026",         "052026"],   // leading zero lost in a spreadsheet
    [102026,          "102026"],
    [52026,           "052026"],
    ["202610",        "102026"],
    ["Oct'26",        "102026"],
    ["Oct’26",        "102026"],
    ["Oct-26",        "102026"],
    ["Oct 26",        "102026"],
    ["OCT-2026",      "102026"],
    ["Oct 2026",      "102026"],
    ["October 2026",  "102026"],
    ["Sept-26",       "092026"],
    ["May'26",        "052026"],
    ["10/2026",       "102026"],
    ["10-2026",       "102026"],
    ["5/2026",        "052026"],
    ["2026-10",       "102026"],
    ["2026-10-01",    "102026"],
    ["  Oct'26  ",    "102026"],
  ])("%s → %s", (input, expected) => {
    expect(normaliseReturnPeriod(input)).toBe(expected);
  });

  it.each([
    [""], [null], [undefined],
    ["10/26"],          // could be 26 October
    ["2026-10-26"],     // a day, not a month
    ["15-11-2026"],     // a filing date in the period column
    ["132026"],         // no 13th month
    ["002026"],
    ["101999"],         // before GST existed
    ["Octember 2026"],
    ["Q2 FY27"],
    ["Apr-Jun 2026"],
    ["46296"],          // an Excel serial number
    [46296],
    [10.5],
    [new Date(2026, 9, 1)],
  ])("%s → null, never a guess", (input) => {
    expect(normaliseReturnPeriod(input)).toBeNull();
  });

  it("is applied to every row, so filing-behaviour always sees MMYYYY", () => {
    const rows = parseGstr2B([
      { supplier_gstin: GSTIN, invoice_no: "A-1", taxable_value: 1, supplier_filing_period: "Oct'26" },
      { supplier_gstin: GSTIN, invoice_no: "A-2", taxable_value: 1, supplier_filing_period: "not a period" },
      { supplier_gstin: GSTIN, invoice_no: "A-3", taxable_value: 1, supplier_filing_period: "102026" },
    ]);
    expect(rows.map((r) => r.supplierFiledPeriod)).toEqual(["102026", null, "102026"]);
  });
});

// ─── Sections: invoices vs amendments vs credit/debit notes ───────────────────

describe("parseGstr2B — credit notes and amendments are not purchase invoices", () => {
  const invoice = {
    supply_type: "B2B", supplier_gstin: GSTIN, invoice_no: "INV-1", invoice_date: "2026-05-21",
    invoice_value: 11800, note_no: null, note_type: null, note_date: null, note_value: null,
    taxable_value: 10000, igst: 1800,
  };
  const amendment = { ...invoice, supply_type: "B2BA", invoice_no: "INV-0-R", taxable_value: 4000, igst: 720 };
  const creditNote = {
    ...invoice, supply_type: "CDNR", invoice_no: null, invoice_date: null, invoice_value: null,
    note_no: "CN-7", note_type: "Credit Note", note_date: "2026-05-25", note_value: 5900,
    taxable_value: 5000, igst: 900,
  };
  const debitNote = { ...creditNote, note_no: "DN-3", note_type: "Debit Note", taxable_value: 1000, igst: 180 };
  const all = [invoice, amendment, creditNote, debitNote];

  it("by default returns only original invoices, so purchases are not inflated", () => {
    const rows = parseGstr2B(all);
    expect(rows.map((r) => r.invoiceNo)).toEqual(["INV-1"]);
    expect(rows.reduce((s, r) => s + r.taxableValue, 0)).toBe(10000);
  });

  it("include: 'all' returns every row with its section in supplyType", () => {
    const rows = parseGstr2B(all, { include: "all" });
    expect(rows.map((r) => [r.supplyType, r.invoiceNo, r.taxableValue])).toEqual([
      ["B2B", "INV-1", 10000], ["B2BA", "INV-0-R", 4000], ["CDNR", "CN-7", 5000], ["CDNR", "DN-3", 1000],
    ]);
    expect(rows.map(gstr2bNoteKind)).toEqual([null, null, "credit", "debit"]);
    expect(ymd(rows[2].invoiceDate)).toEqual([2026, 5, 25]);
    expect(rows[2].invoiceValue).toBe(5900);
  });

  it("a note row has no invoice number, so it cannot pass for an invoice even untagged", () => {
    const untagged = { ...creditNote, supply_type: null };
    expect(parseGstr2B([invoice, untagged]).map((r) => r.invoiceNo)).toEqual(["INV-1"]);
  });

  it("recognises the section however the sheet name was written", () => {
    expect(gstr2bSection("B2B-CDNR")).toBe("CDNR");
    expect(gstr2bSection("b2b cdnra")).toBe("CDNRA");
    expect(gstr2bSection("CDNR")).toBe("CDNR");
    expect(gstr2bSection("B2BA")).toBe("B2BA");
    expect(gstr2bSection("B2B")).toBe("B2B");
  });

  it("leaves every other supply-type value alone — an invoice type is not a section", () => {
    expect(gstr2bSection("Regular")).toBe("B2B");
    expect(gstr2bSection("R")).toBe("B2B");
    expect(gstr2bSection("")).toBe("B2B");
    expect(gstr2bSection(null)).toBe("B2B");
    const rows = parseGstr2B([
      { supplier_gstin: GSTIN, invoice_no: "T-1", taxable_value: 1, invoice_type: "Regular" },
      { supplier_gstin: GSTIN, invoice_no: "T-2", taxable_value: 1, invoice_type: "SEZ supplies with payment" },
      { supplier_gstin: GSTIN, invoice_no: "T-3", taxable_value: 1 },
    ]);
    expect(rows.map((r) => r.supplyType)).toEqual(["Regular", "SEZ supplies with payment", "B2B"]);
  });
});

// ─── Existing inputs are unchanged ────────────────────────────────────────────

describe("parseGstr2B — existing inputs read as before", () => {
  it("flat rows in GSTN field names", () => {
    const [row] = parseGstr2B([{
      ctin: GSTIN, trdnm: "Mahalaxmi Steel", inum: "MSRM/26/0412", idt: "04-05-2026", val: "105020",
      txval: "89000", igst: "16020", itcavl: "Y", supfildt: "09-05-2026", supprd: "042026",
    }]);
    expect(row).toMatchObject({
      supplierGstin: GSTIN, supplierName: "Mahalaxmi Steel", invoiceNo: "MSRM/26/0412",
      invoiceValue: 105020, taxableValue: 89000, igst: 16020, itcEligible: true,
      supplyType: "B2B", supplierFiledPeriod: "042026",
    });
    expect(ymd(row.invoiceDate)).toEqual([2026, 5, 4]);
    expect(ymd(row.supplierFiledDate)).toEqual([2026, 5, 9]);
  });

  it("the portal's nested JSON, now carrying the supplier's filing date and period", () => {
    const rows = parseGstr2B({
      data: {
        docdata: {
          b2b: [{
            ctin: GSTIN, trdnm: "Mahalaxmi Steel", supfildt: "17-06-2026", supprd: "052026",
            inv: [
              { inum: "J-1", dt: "04-05-2026", val: 11800, pos: "27", itcavl: "Y", typ: "R",
                items: [{ txval: 6000, igst: 1080 }, { txval: 4000, igst: 720 }] },
              { inum: "J-2", idt: "06-05-2026", val: 1180, pos: "27", itcavl: "N", rsn: "P",
                items: [{ txval: 1000, cgst: 90, sgst: 90 }] },
            ],
          }],
        },
      },
    });
    expect(rows).toHaveLength(2);
    expect(rows[0]).toMatchObject({
      supplierGstin: GSTIN, invoiceNo: "J-1", taxableValue: 10000, igst: 1800, itcEligible: true,
      supplyType: "R", supplierFiledPeriod: "052026",
    });
    expect(ymd(rows[0].invoiceDate)).toEqual([2026, 5, 4]);
    expect(ymd(rows[0].supplierFiledDate)).toEqual([2026, 6, 17]);
    expect(rows[1]).toMatchObject({ invoiceNo: "J-2", itcEligible: false, cgst: 90, sgst: 90 });
    expect(ymd(rows[1].invoiceDate)).toEqual([2026, 5, 6]);
  });

  it("an empty input is an empty result", () => {
    expect(parseGstr2B([])).toEqual([]);
  });
});
