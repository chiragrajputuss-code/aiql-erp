// Run: node --test tools/gstr1-check/
// The portal's error report layout is not officially documented, so the
// reader is tested on several plausible layouts. A real file must still
// confirm it (see README).
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { deflateRawSync, inflateRawSync, crc32 } from "node:zlib";
const require = createRequire(import.meta.url);
const C = require("./core.js");
const E = require("./errors.js");
const F = require("./formats.js");

const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const sample = JSON.parse(read("./sample-gstr1.json"));
const master = new Map(Object.entries(JSON.parse(read("./data/hsn-master.json")).codes));
const ctinOf = (inum) => sample.b2b.find((b) => b.inv.some((i) => i.inum === inum)).ctin;
const TYPO = ctinOf("BA/105"), CANCELLED = ctinOf("BA/106"), OTHER = ctinOf("BA/104");

// Layout A: GSTR-1 shape, message on each rejected invoice and HSN row,
// wrapped, with a general status message on top.
const layoutA = {
  status: "PE", error_msg: "Processed with error",
  error_report: {
    b2b: [
      { ctin: TYPO, inv: [{ inum: "BA/105", idt: "15-10-2026", error_cd: "RET191113", error_msg: "The GSTIN is invalid" }] },
      { ctin: CANCELLED, inv: [
        { inum: "BA/106", error_cd: "RET191113", error_msg: "Recipient GSTIN is cancelled" },
        { inum: "BA/109", error_cd: "RET191113", error_msg: "Recipient GSTIN is cancelled" },
      ] },
      { ctin: OTHER, inv: [{ inum: "BA/104", error_cd: "RET191106", error_msg: "Invoice date is beyond the tax period" }] },
    ],
    hsn: { hsn_b2b: [
      { num: 7, hsn_sc: "84A1", error_msg: "The HSN code entered is not valid" },
      { num: 8, hsn_sc: "998", error_msg: "The HSN code entered is not valid" },
      { num: 9, hsn_sc: "8499", error_msg: "The HSN code entered is not valid" },
    ] },
  },
};
// Layout B: the error sits on the buyer, nested as an object.
const layoutB = { b2b: [{ ctin: CANCELLED, error: { code: "RET191113", message: "GSTIN is cancelled" }, inv: [{ inum: "BA/106" }, { inum: "BA/109" }] }] };
// Layout C: a flat list with other spellings.
const layoutC = [{ section: "B2B", gstin: TYPO, invoiceNo: "BA/105", errorCd: "RET191113", errorMsg: "Invalid GSTIN of recipient" }];

test("layout A: every rejected record read, general status kept apart", () => {
  const { records, general } = E.readErrorReport(layoutA);
  assert.equal(records.length, 7);
  assert.deepEqual(general, ["Processed with error"]);
  assert.equal(records.find((r) => r.inum === "BA/106").kind, "gstin");
  assert.equal(records.find((r) => r.hsn === "8499").kind, "hsn");
  assert.equal(records.find((r) => r.inum === "BA/104").kind, "other");
  assert.equal(records.find((r) => r.inum === "BA/105").ctin, TYPO);
});

test("layout B: a buyer-level error applies to each invoice under it", () => {
  const { records } = E.readErrorReport(layoutB);
  assert.deepEqual(records.map((r) => r.inum).sort(), ["BA/106", "BA/109"]);
  assert.ok(records.every((r) => r.ctin === CANCELLED && r.kind === "gstin" && r.code === "RET191113"));
});

test("layout C: flat list, camelCase names", () => {
  const { records } = E.readErrorReport(layoutC);
  assert.equal(records.length, 1);
  assert.equal(records[0].inum, "BA/105");
  assert.equal(records[0].ctin, TYPO);
});

test("a GSTR-1 JSON is never mistaken for an error report", () => {
  assert.equal(E.isErrorReport(sample), false);
  assert.equal(E.isErrorReport(layoutA), true);
  assert.equal(E.isErrorReport(layoutC), true);
});

test("compared with the GSTR-1: predicted drops confirmed, missed ones listed", () => {
  const { records } = E.readErrorReport(layoutA);
  const r = C.analyse(sample, { master, portalErrors: records });
  assert.equal(r.portal.total, 7);
  assert.equal(r.portal.predicted, 4, "BA/105 typo + 3 bad HSN lines");
  assert.equal(r.portal.missed, 3, "BA/106 and BA/109 (cancelled buyer), BA/104 (date)");
  assert.deepEqual(r.portal.rejectedGstins.sort(), [CANCELLED, TYPO].sort());
  const miss = r.issues.filter((i) => i.missedByUs).map((i) => i.ref.inum).sort();
  assert.deepEqual(miss, ["BA/104", "BA/106", "BA/109"]);
  assert.ok(r.issues.find((i) => i.ref && i.ref.inum === "BA/105").confirmed);
  // Missed bills now count in the drop totals too.
  assert.equal(r.droppedBills.txval, 64000 + 32000 + 12000 + 15600);
});

test("once the cancelled buyer is remembered, next month the checker predicts it", () => {
  const { records } = E.readErrorReport(layoutA);
  const r = C.analyse(sample, { master, portalErrors: records, cancelled: new Map([[CANCELLED, { date: null }]]) });
  assert.equal(r.portal.missed, 1, "only the date error remains");
});

// Minimal zip writer, to test the reader on a real deflate archive.
function zip(name, text) {
  const data = Buffer.from(text), comp = deflateRawSync(data), nameB = Buffer.from(name), crc = crc32(data);
  const local = Buffer.alloc(30); local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt16LE(8, 8);
  local.writeUInt32LE(crc, 14); local.writeUInt32LE(comp.length, 18); local.writeUInt32LE(data.length, 22); local.writeUInt16LE(nameB.length, 26);
  const cen = Buffer.alloc(46); cen.writeUInt32LE(0x02014b50, 0); cen.writeUInt16LE(20, 4); cen.writeUInt16LE(20, 6); cen.writeUInt16LE(8, 10);
  cen.writeUInt32LE(crc, 16); cen.writeUInt32LE(comp.length, 20); cen.writeUInt32LE(data.length, 24); cen.writeUInt16LE(nameB.length, 28); cen.writeUInt32LE(0, 42);
  const body = Buffer.concat([local, nameB, comp]);
  const end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(1, 8); end.writeUInt16LE(1, 10);
  end.writeUInt32LE(46 + nameB.length, 12); end.writeUInt32LE(body.length, 16);
  return Buffer.concat([body, cen, nameB, end]);
}

test("zip from the portal: unpacked and read like the JSON inside", async () => {
  const files = await E.unzip(zip("27AABCB1234K1ZX_102026_R1_error.json", JSON.stringify(layoutA)), (u8) => inflateRawSync(u8));
  assert.equal(files.length, 1);
  const { report, portalErrors } = F.fromFiles([{ name: "sample-gstr1.json", text: JSON.stringify(sample) }, ...files]);
  assert.equal(report[1].kind, "error report");
  assert.equal(portalErrors.length, 7);
});
