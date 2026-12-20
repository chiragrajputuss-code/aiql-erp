// Run: node --test tools/gstr1-check/
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
const require = createRequire(import.meta.url);
const C = require("./core.js");

test("GSTIN check digit: published example validates, one-character typo does not", () => {
  assert.equal(C.checkGstin("27AAPFU0939F1ZV").ok, true);
  assert.equal(C.checkGstin("27AAPFU0939F1ZW").ok, false);
  assert.match(C.checkGstin("27AAPFU0939F1ZW").reason, /should be V/);
  assert.equal(C.checkGstin("27AAPFU0939F1Z").ok, false);
  assert.equal(C.checkGstin("").ok, false);
  assert.match(C.checkGstin("40AAPFU0939F1ZV").reason, /State code/);
});

test("HSN format and turnover digit rule", () => {
  assert.equal(C.checkHsn("8708").ok, true);
  assert.equal(C.checkHsn("870899").ok, true);
  assert.equal(C.checkHsn("998").ok, false);
  assert.equal(C.checkHsn("84A1").ok, false);
  assert.equal(C.checkHsn("8708", { minDigits: 6 }).ok, false);
  const master = C.loadMaster("HSN,Description\n8708,Parts\n870899,Other\n");
  assert.equal(C.checkHsn("8708", { master }).ok, true);
  assert.equal(C.checkHsn("8471", { master }).ok, false);
});

test("sample file: finds every planted problem and nothing else as dropped", () => {
  const json = JSON.parse(readFileSync(new URL("./sample-gstr1.json", import.meta.url)));
  const key = JSON.parse(readFileSync(new URL("./sample-answer-key.json", import.meta.url)));
  const data = JSON.parse(readFileSync(new URL("./data/hsn-master.json", import.meta.url)));
  const master = new Map(Object.entries(data.codes));
  const r = C.analyse(json, { master });
  const dropped = r.issues.filter((i) => i.dropped);

  assert.ok(dropped.some((i) => i.kind === "gstin" && i.where.includes(key.badGstinInvoice)));
  for (const h of key.badHsnLines) assert.ok(dropped.some((i) => i.kind === "hsn" && i.where.includes(`(${h}`)), h);
  assert.equal(dropped.length, 4, JSON.stringify(dropped, null, 1));

  assert.ok(r.issues.some((i) => i.kind === "tax" && i.where.includes(key.taxMismatchInvoice)));
  assert.ok(r.issues.some((i) => i.kind === "duplicate" && i.reason.includes("Same HSN")));
  assert.ok(r.issues.some((i) => i.kind === "pos" && i.where.includes(key.posMismatchInvoice) && /Should be IGST/.test(i.reason)));
  assert.equal(r.issues.filter((i) => i.kind === "pos").length, 1, "no false place-of-supply alarms");
  assert.ok(r.issues.every((i) => i.fix), "every problem has a suggested fix");

  // As filed, B2B HSN total matches documents. After the portal drops the
  // bad-GSTIN invoice and the 3 bad HSN rows, they no longer match by exactly
  // the difference between those amounts: the CA's "total mismatch".
  const b2b = r.totals.find((t) => t.label === "B2B");
  assert.equal(b2b.diffAsFiled.txval, 0);
  assert.equal(b2b.diffAfterPortal.txval, 64000 - (21000 + 9000 + 12000));

  // Every line shows what its code officially means; the bad ones show nothing.
  const line = (h) => r.hsnLines.find((l) => l.hsn === h);
  assert.match(line("8708").official, /MOTOR VEHICLES/);
  assert.match(line("870899").official, /MOTOR VEHICLES.*> /);
  assert.equal(line("8499").official, "");
});

test("official HSN list: real codes pass, a format-valid code that does not exist fails", () => {
  const data = JSON.parse(readFileSync(new URL("./data/hsn-master.json", import.meta.url)));
  const master = new Map(Object.entries(data.codes));
  assert.ok(master.size > 20000);
  assert.ok(master.has("0101"), "leading zero kept");
  assert.equal(C.checkHsn("8708", { master }).ok, true);
  assert.equal(C.checkHsn("9965", { master }).ok, true);
  const bad = C.checkHsn("8499", { master });
  assert.equal(bad.ok, false);
  assert.match(bad.reason, /official HSN list/);
});

test("old single HSN table format still parses", () => {
  const r = C.analyse({ gstin: "x", b2b: [], hsn: { data: [{ num: 1, hsn_sc: "8708", uqc: "NOS", rt: 18, txval: 100, camt: 9, samt: 9 }] } });
  assert.equal(r.totals[0].label, "All supplies");
  assert.equal(r.droppedCount, 0);
});

test("cancelled buyer: dropped when cancelled on or before the invoice date, not after", () => {
  const json = JSON.parse(readFileSync(new URL("./sample-gstr1.json", import.meta.url)));
  const buyer = json.b2b.find((b) => b.inv.some((i) => i.inum === "BA/106")).ctin;

  const master = new Map(Object.entries(JSON.parse(readFileSync(new URL("./data/hsn-master.json", import.meta.url))).codes));
  const noDate = C.analyse(json, { master, cancelled: new Map([[buyer, { date: null }]]) });
  const hit = noDate.issues.find((i) => i.kind === "cancelled" && i.where.includes("BA/106"));
  assert.ok(hit && hit.dropped);
  assert.ok(noDate.droppedValue.txval > C.analyse(json).droppedValue.txval);

  // Invoices are dated 15-10-2026. Cancelled from 01-11-2026: invoice predates it.
  // BA/109 is both a cancelled-buyer bill and a bad HSN line: reported in
  // each bucket once, never added together as one figure.
  assert.equal(noDate.droppedBills.count, 3);
  assert.equal(noDate.droppedBills.txval, 64000 + 32000 + 12000);
  assert.equal(noDate.droppedHsn.txval, 21000 + 9000 + 12000);

  const later = C.analyse(json, { cancelled: new Map([[buyer, { date: "01-11-2026" }]]) });
  const soft = later.issues.find((i) => i.kind === "cancelled" && i.where.includes("BA/106"));
  assert.ok(soft && !soft.dropped);

  const earlier = C.analyse(json, { cancelled: new Map([[buyer, { date: "01-10-2026" }]]) });
  assert.ok(earlier.issues.find((i) => i.kind === "cancelled" && i.where.includes("BA/106")).dropped);
});

test("CSV export: dropped problems first, Excel-safe quoting", () => {
  const json = JSON.parse(readFileSync(new URL("./sample-gstr1.json", import.meta.url)));
  const csv = C.toCsv(C.analyse(json));
  const lines = csv.replace(/^\ufeff/, "").split("\r\n");
  assert.ok(csv.startsWith("\ufeff"));
  assert.match(lines[0], /^Will portal drop it,/);
  assert.match(lines[1], /^Yes,/);
  assert.ok(lines.length > 5);
  assert.match(csv, /"[^"]*,[^"]*"/, "fields with commas are quoted");
});

test("nil-rated and exempt sales (Table 8) count toward document totals, no false mismatch", () => {
  const json = {
    gstin: "27AAPFU0939F1ZV", fp: "112026",
    b2b: [{ ctin: "29AAPFU0939F1ZT", inv: [{ inum: "1", idt: "02-11-2026", val: 1050, pos: "29", inv_typ: "R",
      itms: [{ num: 1, itm_det: { txval: 1000, rt: 5, iamt: 50, camt: 0, samt: 0, csamt: 0 } }] }] }],
    b2cs: [{ typ: "OE", sply_ty: "INTRA", rt: 5, pos: "27", txval: 200, camt: 5, samt: 5, csamt: 0 }],
    nil: { inv: [
      { sply_ty: "INTRAB2B", nil_amt: 0, expt_amt: 3000, ngsup_amt: 0 },
      { sply_ty: "INTRAB2C", nil_amt: 400, expt_amt: 600, ngsup_amt: 999 },
    ] },
    hsn: {
      hsn_b2b: [{ num: 1, hsn_sc: "1902", txval: 1000, rt: 5, iamt: 50, camt: 0, samt: 0, csamt: 0, uqc: "KGS", qty: 1 },
                { num: 2, hsn_sc: "1103", txval: 3000, rt: 0, iamt: 0, camt: 0, samt: 0, csamt: 0, uqc: "BAG", qty: 1 }],
      hsn_b2c: [{ num: 1, hsn_sc: "1902", txval: 200, rt: 5, iamt: 0, camt: 5, samt: 5, csamt: 0, uqc: "KGS", qty: 1 },
                { num: 2, hsn_sc: "1103", txval: 1000, rt: 0, iamt: 0, camt: 0, samt: 0, csamt: 0, uqc: "BAG", qty: 1 }],
    },
  };
  const r = C.analyse(json);
  for (const t of r.totals) assert.deepEqual(t.diffAsFiled, { txval: 0, tax: 0 }, t.label);
});

// Made-up figures shaped like a food trader with mostly exempt sales.
const bigMonth = () => ({
  gstin: "27AAPFU0939F1ZV", fp: "112026",
  b2b: [{ ctin: "29AAPFU0939F1ZR", inv: [{ inum: "7", idt: "05-11-2026", val: 10500000, pos: "29", inv_typ: "R",
    itms: [{ num: 1, itm_det: { txval: 10000000, rt: 5, iamt: 500000, camt: 0, samt: 0, csamt: 0 } }] }] }],
  nil: { inv: [{ sply_ty: "INTRAB2B", nil_amt: 0, expt_amt: 40000000, ngsup_amt: 0 }] },
  hsn: { hsn_b2b: [
    { num: 1, hsn_sc: "1902", txval: 10000000, rt: 5, iamt: 500000, camt: 0, samt: 0, csamt: 0, uqc: "KGS", qty: 1 },
    { num: 2, hsn_sc: "110100", txval: 40000000, rt: 0, iamt: 0, camt: 0, samt: 0, csamt: 0, uqc: "KGS", qty: 1 },
  ] },
});

test("sales split: taxable, exempt and the exempt share come from the filed return", () => {
  const r = C.analyse(bigMonth());
  assert.equal(r.sales.taxable, 10000000);
  assert.equal(r.sales.nilExempt, 40000000);
  assert.equal(r.sales.tax, 500000);
  assert.equal(r.sales.exemptShare, 0.8);
});

test("turnover hint: a month that implies over ₹5 crore a year asks to confirm 4-digit HSN lines", () => {
  const r = C.analyse(bigMonth(), { minDigits: 4 });
  assert.ok(r.turnoverHint, "hint expected");
  assert.equal(r.turnoverHint.shortLines, 1);
  assert.deepEqual(r.turnoverHint.shortCodes, ["1902"]);
  assert.equal(r.issues.filter((i) => i.kind === "hsn").length, 0, "a hint is not a dropped line");
  assert.equal(C.analyse(bigMonth(), { minDigits: 6 }).turnoverHint, null, "no hint once 6 digits is chosen");
  const small = bigMonth(); small.nil.inv[0].expt_amt = 0; small.hsn.hsn_b2b.pop();
  small.b2b[0].inv[0].itms[0].itm_det.txval = 100000; small.hsn.hsn_b2b[0].txval = 100000;
  small.b2b[0].inv[0].itms[0].itm_det.iamt = 5000; small.hsn.hsn_b2b[0].iamt = 5000;
  assert.equal(C.analyse(small).turnoverHint, null, "small month, no hint");
});

test("credit view: opening + new credit - tax used = closing, growth, months covered, year-end projection", () => {
  const c = C.creditView({ opening: 300000, itc: 200000, outputTax: 50000, exemptShare: 0.8, fp: "112026" });
  assert.equal(c.used, 50000);
  assert.equal(c.cash, 0);
  assert.equal(c.closing, 450000);
  assert.equal(c.growth, 150000);
  assert.equal(c.monthsCovered, 9);
  assert.equal(c.monthsLeft, 4, "Dec, Jan, Feb, Mar");
  assert.equal(c.fyEndYear, 2027);
  assert.equal(c.projected, 1050000);
  assert.equal(c.commonCeiling, 160000, "ceiling = this month's ITC x exempt share");
  assert.equal(c.worthALook, true);
  assert.deepEqual(c.reasons.sort(), ["exempt", "fast", "months"]);
});

test("credit view: tax larger than credit is paid in cash, nothing piles up", () => {
  const c = C.creditView({ opening: 10000, itc: 20000, outputTax: 50000, fp: "022027" });
  assert.equal(c.used, 30000);
  assert.equal(c.cash, 20000);
  assert.equal(c.closing, 0);
  assert.equal(c.projected, null);
  assert.equal(c.monthsLeft, 1, "only March left");
  assert.equal(c.fyEndYear, 2027);
  assert.equal(c.worthALook, false);
});

test("department view: never claims what it cannot see", () => {
  const r = C.analyse(bigMonth());
  const rows = C.departmentView(r, null);
  const by = Object.fromEntries(rows.map((x) => [x.key, x.status]));
  assert.equal(by.bills_vs_hsn, "ok");
  assert.equal(by.hsn_digits, "check");
  assert.equal(by.credit, "need", "exempt-heavy month without credit figures asks for them");
  assert.equal(by.gstr1_vs_3b, "need");
  assert.equal(by.gstr2b_vs_books, "need");
  const withCredit = C.departmentView(r, C.creditView({ opening: 1, itc: 100, outputTax: 500000, fp: r.period }));
  assert.equal(withCredit.find((x) => x.key === "credit").status, "ok");
});
