// Run: node --test tools/gstr1-check/
// The same sample business in JSON, offline-tool CSVs, a sales register CSV
// and a Tally XML export must lead to the same portal drops.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
const require = createRequire(import.meta.url);
const C = require("./core.js");
const F = require("./formats.js");

const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const master = new Map(Object.entries(JSON.parse(read("./data/hsn-master.json")).codes));
const SELLER = JSON.parse(read("./sample-gstr1.json")).gstin;
const run = (files, home = "") => {
  const { json, report } = F.fromFiles(files.map((n) => ({ name: n.split("/").pop(), text: read(n) })), { home });
  return { r: C.analyse(json, { master }), report, json };
};
const droppedKeys = (r) => r.issues.filter((i) => i.dropped).map((i) => `${i.kind}:${(i.where.match(/BA\/\d+|\(([0-9A-Z]+)/) || [""])[0]}`).sort();

const viaJson = run(["./sample-gstr1.json"]).r;

test("helpers: CSV quoting, dates, state codes", () => {
  assert.deepEqual(F.parseCsv('a,"b, c","say ""hi"""\r\n1,"1,20,000",x\n'), [["a", "b, c", 'say "hi"'], ["1", "1,20,000", "x"]]);
  for (const d of ["15-10-2026", "15/10/2026", "15-Oct-26", "15-Oct-2026", "2026-10-15", "20261015"]) assert.equal(F.normDate(d), "15-10-2026", d);
  assert.equal(F.stateCode("27-Maharashtra"), "27");
  assert.equal(F.stateCode("Gujarat"), "24");
  assert.equal(F.stateCode("orissa"), "21");
  assert.equal(F.detect("x.csv", "a,b"), "csv");
  assert.equal(F.detect("export.txt", "<ENVELOPE>"), "xml");
});

test("offline tool CSVs (B2B + B2CS + HSN B2B + HSN B2C): same drops as the JSON", () => {
  const { r, report } = run(["./samples/offline-b2b.csv", "./samples/offline-b2cs.csv", "./samples/offline-hsn-b2b.csv", "./samples/offline-hsn-b2c.csv"], SELLER);
  assert.ok(report.every((x) => !x.problem), JSON.stringify(report));
  assert.match(report[0].note, /10 invoices/);
  assert.deepEqual(droppedKeys(r), droppedKeys(viaJson));
  assert.equal(r.droppedBills.txval, viaJson.droppedBills.txval);
  assert.equal(r.droppedHsn.txval, viaJson.droppedHsn.txval);
  // The B2B sheet has no tax columns (the tool computes tax), so the
  // CGST-instead-of-IGST mistake on BA/110 cannot exist in this format.
  assert.ok(!r.issues.some((i) => i.kind === "pos"));
});

test("sales register CSV: GST % column wins over the price 'Rate', drops and POS error found", () => {
  const { r, report } = run(["./samples/sales-register.csv"]);
  assert.ok(!report[0].problem, report[0].problem);
  assert.deepEqual(droppedKeys(r).filter((k) => !k.startsWith("hsn")), droppedKeys(viaJson).filter((k) => !k.startsWith("hsn")));
  for (const h of ["84A1", "998", "8499"]) assert.ok(r.issues.some((i) => i.dropped && i.kind === "hsn" && i.where.includes(`(${h}`)), h);
  assert.ok(r.issues.some((i) => i.kind === "pos" && i.where.includes("BA/110")), "IGST/CGST mistake kept from the tax columns");
  assert.ok(r.issues.some((i) => i.kind === "tax" && i.where.includes("BA/102")), "wrong tax amount kept");
  assert.ok(!r.issues.some((i) => i.kind === "rate"), "item price not mistaken for GST rate");
  assert.equal(r.totals.find((t) => t.label === "B2C").docs.txval, 18500, "cash sale counted as B2C");
});

test("Tally XML: sales vouchers read, receipt and cancelled voucher skipped, same drops", () => {
  const { r, report, json } = run(["./samples/tally-daybook.xml"]);
  assert.equal(json.gstin, SELLER, "company GSTIN from CMPGSTIN");
  assert.match(report[0].note, /10 sales vouchers/);
  assert.match(report[0].note, /2 non-sales or cancelled/);
  assert.deepEqual(droppedKeys(r), droppedKeys(viaJson));
  assert.ok(r.issues.some((i) => i.kind === "pos" && i.where.includes("BA/110")));
  assert.ok(!r.issues.some((i) => i.kind === "rate"));
  // HSN rows are built from the bills, one per HSN + unit + rate.
  assert.ok(!r.issues.some((i) => i.kind === "duplicate" && /Same HSN/.test(i.reason)));
});

test("unrecognised CSV says which headings it saw instead of failing silently", () => {
  const { report } = F.fromFiles([{ name: "random.csv", text: "Foo,Bar,Baz\n1,2,3\n" }]);
  assert.match(report[0].problem, /not recognised: Foo, Bar, Baz/);
});

test("section-wise GSTR-1 JSON files (B2B, HSN, NIL as separate files) merge without losing Table 8", () => {
  const files = [
    { name: "X_GSTR1_B2B_NOV-2026.json", text: JSON.stringify({ gstin: "27AAPFU0939F1ZV", fp: "112026", b2b: [{ ctin: "27AAPFU0939F1ZV", inv: [{ inum: "1", idt: "02-11-2026", val: 1050, pos: "27", inv_typ: "R", itms: [{ num: 1, itm_det: { txval: 1000, rt: 5, iamt: 0, camt: 25, samt: 25, csamt: 0 } }] }] }] }) },
    { name: "X_GSTR1_NIL_NOV-2026.json", text: JSON.stringify({ gstin: "27AAPFU0939F1ZV", fp: "112026", nil: { inv: [{ sply_ty: "INTRAB2B", nil_amt: 0, expt_amt: 3000, ngsup_amt: 0 }] } }) },
    { name: "X_GSTR1_HSN_NOV-2026.json", text: JSON.stringify({ gstin: "27AAPFU0939F1ZV", fp: "112026", hsn: { hsn_b2b: [
      { num: 1, hsn_sc: "1902", txval: 1000, rt: 5, iamt: 0, camt: 25, samt: 25, csamt: 0, uqc: "KGS", qty: 1 },
      { num: 2, hsn_sc: "1103", txval: 3000, rt: 0, iamt: 0, camt: 0, samt: 0, csamt: 0, uqc: "BAG", qty: 1 }] } }) },
  ];
  const { json } = F.fromFiles(files, {});
  assert.equal(json.nil.inv.length, 1);
  const b2b = C.analyse(json).totals.find((t) => t.label === "B2B");
  assert.deepEqual(b2b.diffAsFiled, { txval: 0, tax: 0 });
});
