// Builds sample GSTR-1 JSONs for demo and tests. Fictional trading firm.
// Planted problems (the answer key) are listed in sample-answer-key.json.
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url);
const { gstinCheckChar } = require("./core.js");

const gstin = (first14) => first14 + gstinCheckChar(first14);
const seller = gstin("27AABCB1234K1Z");

// Buyers: all valid except one with a typing mistake in the last character.
const buyers = [
  gstin("27AAACM5521Q1Z"), gstin("27AADFS7788L1Z"), gstin("24AAGCP3312H1Z"),
  gstin("27AAKFR9090B1Z"), gstin("29AAJCK4545E1Z"),
];
const good = buyers[1];
const typo = good.slice(0, 14) + (good[14] === "A" ? "B" : "A"); // wrong check digit

const item = (txval, rt, inter) => ({
  num: 1,
  itm_det: inter
    ? { rt, txval, iamt: +(txval * rt / 100).toFixed(2), csamt: 0 }
    : { rt, txval, camt: +(txval * rt / 200).toFixed(2), samt: +(txval * rt / 200).toFixed(2), csamt: 0 },
});

// [buyer, invoice no, taxable, rate, hsn, desc, uqc, qty]
const lines = [
  [buyers[0], "BA/101", 120000, 18, "8708", "Auto parts", "NOS", 400],
  [buyers[0], "BA/102", 45000, 18, "4016", "Rubber gaskets", "NOS", 900],
  [buyers[2], "BA/103", 88000, 18, "8708", "Auto parts", "NOS", 260],
  [buyers[3], "BA/104", 15600, 5, "4011", "Tyres", "NOS", 12],
  [typo, "BA/105", 64000, 18, "8483", "Bearings", "NOS", 160],        // PLANTED: bad buyer GSTIN
  [buyers[4], "BA/106", 32000, 18, "870899", "Brake pads", "NOS", 80], // 6-digit, fine
  [buyers[0], "BA/107", 21000, 18, "84A1", "Fasteners", "KGS", 140],   // PLANTED: letter in HSN
  [buyers[3], "BA/108", 9000, 12, "998", "Delivery charges", "NA", 0], // PLANTED: 3-digit HSN
  [buyers[4], "BA/109", 12000, 18, "8499", "Machine parts", "NOS", 30], // PLANTED: looks fine, not in official list
  [buyers[2], "BA/110", 26000, 18, "4010", "Conveyor belts", "NOS", 4], // PLANTED below: Gujarat buyer billed CGST + SGST
];

const byBuyer = new Map();
for (const [ctin, inum, txval, rt, , , ,] of lines) {
  const inter = ctin.slice(0, 2) !== seller.slice(0, 2);
  const it = item(txval, rt, inter);
  const tax = (it.itm_det.iamt || 0) + (it.itm_det.camt || 0) + (it.itm_det.samt || 0);
  const inv = { inum, idt: "15-10-2026", val: +(txval + tax).toFixed(2), pos: ctin.slice(0, 2), rchrg: "N", inv_typ: "R", itms: [it] };
  if (!byBuyer.has(ctin)) byBuyer.set(ctin, []);
  byBuyer.get(ctin).push(inv);
}
// PLANTED: other-state (Gujarat) buyer, but the bill charges CGST + SGST.
{
  const inv = byBuyer.get(buyers[2]).find((i) => i.inum === "BA/110");
  inv.itms[0].itm_det = { rt: 18, txval: 26000, camt: 2340, samt: 2340, csamt: 0 };
}
// PLANTED: tax typed wrong on one invoice (18% of 45,000 is 8,100, entered 7,100 total).
byBuyer.get(buyers[0])[1].itms[0].itm_det.camt = 3550;
byBuyer.get(buyers[0])[1].itms[0].itm_det.samt = 3550;

// HSN summary B2B tab, built by the accountant from Tally: one row per line.
const hsnRows = lines.map(([ctin, , txval, rt, hsn, desc, uqc, qty], i) => {
  const inter = ctin.slice(0, 2) !== seller.slice(0, 2);
  const t = item(txval, rt, inter).itm_det;
  return { num: i + 1, hsn_sc: hsn, desc, uqc, qty, rt, txval, iamt: t.iamt || 0, camt: t.camt || 0, samt: t.samt || 0, csamt: 0 };
});
{
  const row = hsnRows.find((r) => r.hsn_sc === "4010");
  Object.assign(row, { iamt: 0, camt: 2340, samt: 2340 });
}
// PLANTED: the two "8708 / NOS / 18%" rows should have been one row.

const json = {
  gstin: seller, fp: "102026", version: "GST3.2.1", hash: "hash",
  b2b: [...byBuyer.entries()].map(([ctin, inv]) => ({ ctin, inv })),
  b2cs: [{ sply_ty: "INTRA", pos: "27", typ: "OE", rt: 18, txval: 18500, camt: 1665, samt: 1665, csamt: 0 }],
  hsn: {
    hsn_b2b: hsnRows,
    hsn_b2c: [{ num: 1, hsn_sc: "8708", desc: "Auto parts", uqc: "NOS", qty: 50, rt: 18, txval: 18500, iamt: 0, camt: 1665, samt: 1665, csamt: 0 }],
  },
};

writeFileSync(new URL("./sample-gstr1.json", import.meta.url), JSON.stringify(json, null, 1));
writeFileSync(new URL("./sample-answer-key.json", import.meta.url), JSON.stringify({
  badGstinInvoice: "BA/105", badGstin: typo,
  badHsnLines: ["84A1", "998", "8499"],
  taxMismatchInvoice: "BA/102",
  posMismatchInvoice: "BA/110",
  duplicateHsnCombo: "8708 NOS 18% appears on lines 1 and 3",
  serviceUqcOk: "998 uses NA, which is right for a service; it is flagged for its digit count",
}, null, 1));
console.log("seller", seller, "typo buyer", typo);

// ── Same business as CSV and Tally XML, for the format tests and demo ───────
import { mkdirSync } from "node:fs";
mkdirSync(new URL("./samples/", import.meta.url), { recursive: true });
const out = (n, s) => writeFileSync(new URL(`./samples/${n}`, import.meta.url), s);
const csv = (rows) => "\ufeff" + rows.map((r) => r.map((c) => (/[",\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : c)).join(",")).join("\r\n");
const STATE = { "27": "27-Maharashtra", "24": "24-Gujarat", "29": "29-Karnataka" };
const MON = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const offlineDate = (d) => { const [dd, mm, yy] = d.split("-"); return `${dd}-${MON[+mm - 1]}-${yy.slice(2)}`; };

// 1. GST offline tool sheets saved as CSV (title row above the headings, like the tool).
const b2bRows = [];
for (const p of json.b2b) for (const inv of p.inv) for (const it of inv.itms) {
  b2bRows.push([p.ctin, "Party " + p.ctin.slice(2, 7), inv.inum, offlineDate(inv.idt), inv.val, STATE[inv.pos] || inv.pos, "N", "", "Regular B2B", "", it.itm_det.rt, it.itm_det.txval, 0]);
}
out("offline-b2b.csv", csv([["Summary For B2B(4)"], ["GSTIN/UIN of Recipient", "Receiver Name", "Invoice Number", "Invoice date", "Invoice Value", "Place Of Supply", "Reverse Charge", "Applicable % of Tax Rate", "Invoice Type", "E-Commerce GSTIN", "Rate", "Taxable Value", "Cess Amount"], ...b2bRows]));
out("offline-b2cs.csv", csv([["Type", "Place Of Supply", "Applicable % of Tax Rate", "Rate", "Taxable Value", "Cess Amount", "E-Commerce GSTIN"], ["OE", "27-Maharashtra", "", 18, 18500, 0, ""]]));
const hsnHead = ["HSN", "Description", "UQC", "Total Quantity", "Total Value", "Rate", "Taxable Value", "Integrated Tax Amount", "Central Tax Amount", "State/UT Tax Amount", "Cess Amount"];
const hsnCsv = (rows) => csv([hsnHead, ...rows.map((r) => [r.hsn_sc, r.desc, r.uqc, r.qty, r.txval + r.iamt + r.camt + r.samt, r.rt, r.txval, r.iamt, r.camt, r.samt, 0])]);
out("offline-hsn-b2b.csv", hsnCsv(json.hsn.hsn_b2b));
out("offline-hsn-b2c.csv", hsnCsv(json.hsn.hsn_b2c));

// 2. Sales register, one row per item line, with tax columns and a price "Rate".
const reg = [["Date", "Invoice No", "Party Name", "GSTIN", "Place of Supply", "Item", "HSN Code", "Qty", "Unit", "Rate", "Taxable Value", "GST %", "IGST", "CGST", "SGST", "Invoice Value"]];
for (const p of json.b2b) for (const inv of p.inv) inv.itms.forEach((it, i) => {
  const row = hsnRows.find((h) => h.txval === it.itm_det.txval) || {};
  const d = it.itm_det;
  reg.push([inv.idt.split("-").join("/"), inv.inum, "Party " + p.ctin.slice(2, 7), p.ctin, STATE[inv.pos].split("-")[1], row.desc, row.hsn_sc, row.qty, row.uqc === "NA" ? "" : row.uqc,
    row.qty ? +(d.txval / row.qty).toFixed(2) : "", d.txval, d.rt, d.iamt || 0, d.camt || 0, d.samt || 0, inv.val]);
});
reg.push(["15/10/2026", "BA/C01", "Cash sale", "", "Maharashtra", "Auto parts", "8708", 50, "NOS", 370, 18500, 18, 0, 1665, 1665, 21830]);
out("sales-register.csv", csv(reg));

// 3. Tally XML voucher export (Day Book shape), plus a receipt and a cancelled
//    sale that must be ignored.
const x = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const STATE_NAME = { "27": "Maharashtra", "24": "Gujarat", "29": "Karnataka" };
const vch = [];
for (const p of json.b2b) for (const inv of p.inv) {
  const [dd, mm, yy] = inv.idt.split("-");
  const items = inv.itms.map((it) => {
    const row = hsnRows.find((h) => h.txval === it.itm_det.txval) || {};
    const d = it.itm_det;
    const rates = d.iamt
      ? `<RATEDETAILS.LIST><GSTRATEDUTYHEAD>IGST</GSTRATEDUTYHEAD><GSTRATE> ${d.rt}</GSTRATE></RATEDETAILS.LIST>`
      : `<RATEDETAILS.LIST><GSTRATEDUTYHEAD>CGST</GSTRATEDUTYHEAD><GSTRATE> ${d.rt / 2}</GSTRATE></RATEDETAILS.LIST><RATEDETAILS.LIST><GSTRATEDUTYHEAD>SGST/UTGST</GSTRATEDUTYHEAD><GSTRATE> ${d.rt / 2}</GSTRATE></RATEDETAILS.LIST>`;
    return `<ALLINVENTORYENTRIES.LIST><STOCKITEMNAME>${x(row.desc)}</STOCKITEMNAME><GSTHSNNAME>${x(row.hsn_sc)}</GSTHSNNAME>${rates}<BILLEDQTY> ${row.qty} ${row.uqc === "NA" ? "" : row.uqc}</BILLEDQTY><AMOUNT>${d.txval.toFixed(2)}</AMOUNT><ACCOUNTINGALLOCATIONS.LIST><LEDGERNAME>Sales GST</LEDGERNAME><AMOUNT>${d.txval.toFixed(2)}</AMOUNT></ACCOUNTINGALLOCATIONS.LIST></ALLINVENTORYENTRIES.LIST>`;
  }).join("");
  const sum = (f) => inv.itms.reduce((a, it) => a + (it.itm_det[f] || 0), 0);
  const led = (n, a) => (a ? `<LEDGERENTRIES.LIST><LEDGERNAME>${n}</LEDGERNAME><AMOUNT>${a.toFixed(2)}</AMOUNT></LEDGERENTRIES.LIST>` : "");
  vch.push(`<TALLYMESSAGE vchtype="Sales"><VOUCHER VCHTYPE="Sales" ACTION="Create"><DATE>${yy}${mm}${dd}</DATE><VOUCHERTYPENAME>Sales</VOUCHERTYPENAME><VOUCHERNUMBER>${x(inv.inum)}</VOUCHERNUMBER><PARTYLEDGERNAME>Party &amp; Co ${p.ctin.slice(2, 7)}</PARTYLEDGERNAME><PARTYGSTIN>${p.ctin}</PARTYGSTIN><PLACEOFSUPPLY>${STATE_NAME[inv.pos]}</PLACEOFSUPPLY><CMPGSTIN>${json.gstin}</CMPGSTIN>${items}${led("Party", -inv.val)}${led("Output IGST", sum("iamt"))}${led("Output CGST 9%", sum("camt"))}${led("Output SGST 9%", sum("samt"))}</VOUCHER></TALLYMESSAGE>`);
}
vch.push(`<TALLYMESSAGE><VOUCHER><DATE>20261016</DATE><VOUCHERTYPENAME>Receipt</VOUCHERTYPENAME><VOUCHERNUMBER>R/1</VOUCHERNUMBER></VOUCHER></TALLYMESSAGE>`);
vch.push(`<TALLYMESSAGE><VOUCHER><DATE>20261017</DATE><VOUCHERTYPENAME>Sales</VOUCHERTYPENAME><ISCANCELLED>Yes</ISCANCELLED><VOUCHERNUMBER>BA/999</VOUCHERNUMBER><PARTYGSTIN>BADGSTIN</PARTYGSTIN></VOUCHER></TALLYMESSAGE>`);
out("tally-daybook.xml", `<ENVELOPE><HEADER><TALLYREQUEST>Import Data</TALLYREQUEST></HEADER><BODY><IMPORTDATA><REQUESTDESC><REPORTNAME>Vouchers</REPORTNAME></REQUESTDESC><REQUESTDATA>${vch.join("")}</REQUESTDATA></IMPORTDATA></BODY></ENVELOPE>`);
console.log("samples written");

// 4. A portal error report for the sample month (layout as guides describe it,
//    not yet confirmed on a real file). The portal also rejects 2 bills the
//    checker cannot know about: a cancelled buyer and a date problem.
{
  const ctinOf = (inum) => json.b2b.find((b) => b.inv.some((i) => i.inum === inum)).ctin;
  const report = {
    status: "PE", error_msg: "Processed with error",
    error_report: {
      b2b: [
        { ctin: ctinOf("BA/105"), inv: [{ inum: "BA/105", idt: "15-10-2026", error_cd: "RET191113", error_msg: "The GSTIN is invalid" }] },
        { ctin: ctinOf("BA/106"), inv: [
          { inum: "BA/106", idt: "15-10-2026", error_cd: "RET191113", error_msg: "Recipient GSTIN is cancelled" },
          { inum: "BA/109", idt: "15-10-2026", error_cd: "RET191113", error_msg: "Recipient GSTIN is cancelled" }] },
        { ctin: ctinOf("BA/104"), inv: [{ inum: "BA/104", idt: "15-10-2026", error_cd: "RET191106", error_msg: "Invoice date is beyond the tax period" }] },
      ],
      hsn: { hsn_b2b: [
        { num: 7, hsn_sc: "84A1", error_msg: "The HSN code entered is not valid" },
        { num: 8, hsn_sc: "998", error_msg: "The HSN code entered is not valid" },
        { num: 9, hsn_sc: "8499", error_msg: "The HSN code entered is not valid" }] },
    },
  };
  out("portal-error-report.json", JSON.stringify(report, null, 1));
}
