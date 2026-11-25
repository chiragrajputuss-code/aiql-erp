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
