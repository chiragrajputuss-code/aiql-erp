// Turns CSV and Tally XML files into the GSTR-1 JSON shape that core.js
// analyses, so every check works the same whatever the CA has on hand.
//
//   JSON  GSTR-1 file from Tally or the GST offline tool (used as is)
//   CSV   offline tool sheets saved as CSV (B2B, B2CS, HSN), or a sales
//         register with one row per item line; recognised by column headings
//   XML   Tally voucher export (Day Book / Sales vouchers). Beta: Tally's
//         XML differs between releases, so the reader is deliberately tolerant.
//
// No DOM and no network: runs in the browser (window.GSTR1Formats) and Node.

(function (root) {
  "use strict";

  // ── Small helpers ────────────────────────────────────────────────────────
  const amount = (v) => {
    if (v === undefined || v === null) return 0;
    let t = String(v).trim().replace(/[₹,\s]/g, "").replace(/^Rs\.?/i, "");
    let neg = false;
    if (/^\(.*\)$/.test(t)) { neg = true; t = t.slice(1, -1); }
    const n = parseFloat(t);
    return Number.isFinite(n) ? (neg ? -n : n) : 0;
  };
  const r2 = (n) => Math.round(n * 100) / 100;
  const GST_RATES = new Set([0, 0.1, 0.25, 1, 1.5, 3, 5, 6, 7.5, 12, 18, 28, 40]);

  const STATES = {
    "01": ["jammu and kashmir", "jammu & kashmir"], "02": ["himachal pradesh"], "03": ["punjab"],
    "04": ["chandigarh"], "05": ["uttarakhand", "uttaranchal"], "06": ["haryana"], "07": ["delhi", "new delhi"],
    "08": ["rajasthan"], "09": ["uttar pradesh"], "10": ["bihar"], "11": ["sikkim"], "12": ["arunachal pradesh"],
    "13": ["nagaland"], "14": ["manipur"], "15": ["mizoram"], "16": ["tripura"], "17": ["meghalaya"], "18": ["assam"],
    "19": ["west bengal"], "20": ["jharkhand"], "21": ["odisha", "orissa"], "22": ["chhattisgarh", "chattisgarh"],
    "23": ["madhya pradesh"], "24": ["gujarat"], "25": ["daman and diu", "daman & diu"],
    "26": ["dadra and nagar haveli and daman and diu", "dadra and nagar haveli", "dadra & nagar haveli"],
    "27": ["maharashtra"], "29": ["karnataka"], "30": ["goa"], "31": ["lakshadweep"], "32": ["kerala"],
    "33": ["tamil nadu"], "34": ["puducherry", "pondicherry"], "35": ["andaman and nicobar islands", "andaman & nicobar islands"],
    "36": ["telangana"], "37": ["andhra pradesh"], "38": ["ladakh"], "97": ["other territory"],
  };
  const STATE_BY_NAME = new Map(Object.entries(STATES).flatMap(([code, names]) => names.map((n) => [n, code])));

  // "27", "27-Maharashtra", "Maharashtra" -> "27"
  function stateCode(v) {
    const t = String(v ?? "").trim();
    if (!t) return "";
    const m = /^(\d{1,2})\b/.exec(t);
    if (m) return m[1].padStart(2, "0");
    return STATE_BY_NAME.get(t.toLowerCase().replace(/\s+/g, " ")) || "";
  }

  const MON = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
  // Many date spellings -> "DD-MM-YYYY" (the GSTR-1 JSON form), or "" if unknown.
  function normDate(v) {
    const t = String(v ?? "").trim();
    let m;
    const out = (d, mo, y) => {
      y = Number(y); if (y < 100) y += 2000;
      return `${String(d).padStart(2, "0")}-${String(mo).padStart(2, "0")}-${y}`;
    };
    if ((m = /^(\d{4})(\d{2})(\d{2})$/.exec(t))) return out(m[3], m[2], m[1]);                  // 20261015 (Tally)
    if ((m = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/.exec(t))) return out(m[3], m[2], m[1]);     // 2026-10-15
    if ((m = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})$/.exec(t))) return out(m[1], m[2], m[3]);  // 15-10-2026
    if ((m = /^(\d{1,2})[-/ ]([A-Za-z]{3})[A-Za-z]*[-/ ](\d{2,4})$/.exec(t)) && MON[m[2].toLowerCase()]) {
      return out(m[1], MON[m[2].toLowerCase()], m[3]);                                          // 15-Oct-26
    }
    return "";
  }

  // ── CSV ──────────────────────────────────────────────────────────────────
  // RFC 4180 style: quotes, commas and line breaks inside quotes, CRLF.
  function parseCsv(text) {
    const s = String(text).replace(/^﻿/, "");
    const rows = []; let row = [], cell = "", q = false;
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (q) {
        if (ch === '"') { if (s[i + 1] === '"') { cell += '"'; i++; } else q = false; }
        else cell += ch;
      } else if (ch === '"') q = true;
      else if (ch === ",") { row.push(cell); cell = ""; }
      else if (ch === "\n" || ch === "\r") {
        if (ch === "\r" && s[i + 1] === "\n") i++;
        row.push(cell); rows.push(row); row = []; cell = "";
      } else cell += ch;
    }
    if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
    return rows.filter((r) => r.some((c) => String(c).trim() !== ""));
  }

  const key = (h) => String(h || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  // Column names seen in the offline tool templates, Tally and common Excel registers.
  const SYN = {
    gstin: ["gstinuinofrecipient", "gstinofrecipient", "gstinuin", "partygstin", "buyergstin", "customergstin", "recipientgstin", "gstinno", "gstin", "ctin"],
    name: ["receivername", "partyname", "customername", "buyername", "particulars", "party"],
    inum: ["invoicenumber", "invoiceno", "billno", "billnumber", "vouchernumber", "voucherno", "vchno", "documentnumber", "docno", "invno"],
    idt: ["invoicedate", "billdate", "voucherdate", "documentdate", "invdate", "date"],
    val: ["invoicevalue", "invoiceamount", "billamount", "billvalue", "grandtotal", "totalinvoicevalue"],
    pos: ["placeofsupply", "pos", "statecode", "state"],
    // GST rate names first: in a sales register a bare "Rate" is often the item price.
    rt: ["gstrate", "taxrate", "rateoftax", "gstpercent", "gst", "rate"],
    txval: ["taxablevalue", "taxableamount", "assessablevalue", "taxable"],
    iamt: ["integratedtaxamount", "igstamount", "integratedtax", "igst"],
    camt: ["centraltaxamount", "cgstamount", "centraltax", "cgst"],
    samt: ["stateuttaxamount", "statetaxamount", "sgstamount", "sgstutgstamount", "statetax", "sgstutgst", "sgst", "utgst"],
    csamt: ["cessamount", "cess"],
    hsn: ["hsnsaccode", "hsnsac", "hsncode", "hsnsc", "hsn"],
    desc: ["description", "itemname", "stockitem", "stockitemname", "productname", "item"],
    uqc: ["uqc", "unit", "uom", "units"],
    qty: ["totalquantity", "quantity", "qty"],
    hsnTotal: ["totalvalue"],
    typ: ["type", "invoicetype"],
  };

  function columns(header) {
    const ks = header.map(key);
    const col = {};
    for (const [field, names] of Object.entries(SYN)) {
      let idx = -1;
      for (const n of names) { idx = ks.indexOf(n.replace(/[^a-z0-9]/g, "")); if (idx >= 0) break; }
      if (idx < 0) {
        // Looser: heading that starts with a known name, e.g. "IGST Amount (Rs)".
        for (const n of names) { idx = ks.findIndex((k) => n.length >= 4 && k.startsWith(n)); if (idx >= 0) break; }
      }
      // "Applicable % of Tax Rate" (the 65% field) is not the GST rate.
      if (field === "rt" && idx >= 0 && /applicable/.test(ks[idx])) idx = ks.findIndex((k, i) => i !== idx && k === "rate");
      if (idx >= 0) col[field] = idx;
    }
    return col;
  }

  // The offline tool's CSVs have a title or summary row above the headings.
  // Use the first row that names at least three known columns.
  function findHeader(rows) {
    for (let i = 0; i < Math.min(rows.length, 6); i++) {
      if (Object.keys(columns(rows[i])).length >= 3) return i;
    }
    return 0;
  }

  function csvToGstr1(text, fileName = "", { home = "" } = {}) {
    const rows = parseCsv(text);
    if (!rows.length) return { json: empty(), note: "empty file" };
    const h = findHeader(rows);
    const col = columns(rows[h]);
    const data = rows.slice(h + 1).filter((r) => !/^total/i.test(String(r[0] || "").trim()));
    const get = (r, f) => (col[f] === undefined ? "" : r[col[f]]);
    const has = (...fs) => fs.every((f) => col[f] !== undefined);
    const json = empty();

    // HSN summary sheet: HSN + taxable value, no invoice numbers.
    if (has("hsn", "txval") && !has("inum")) {
      const section = /b2c/i.test(fileName) ? "hsn_b2c" : /b2b/i.test(fileName) ? "hsn_b2b" : "data";
      json.hsn[section] = data.map((r, i) => ({
        num: i + 1, hsn_sc: String(get(r, "hsn")).trim(), desc: get(r, "desc"), uqc: String(get(r, "uqc")).split("-")[0].trim(),
        qty: amount(get(r, "qty")), rt: amount(get(r, "rt")), txval: amount(get(r, "txval")),
        iamt: amount(get(r, "iamt")), camt: amount(get(r, "camt")), samt: amount(get(r, "samt")), csamt: amount(get(r, "csamt")),
      }));
      return { json, note: `${data.length} HSN lines (${section === "data" ? "HSN summary" : section === "hsn_b2b" ? "HSN summary, B2B" : "HSN summary, B2C"})` };
    }

    // B2CS sheet: place of supply + rate + taxable, no invoices, no GSTIN.
    if (has("pos", "rt", "txval") && !has("inum") && !has("gstin")) {
      json.b2cs = data.map((r) => {
        const pos = stateCode(get(r, "pos")), rt = amount(get(r, "rt")), txval = amount(get(r, "txval"));
        return { pos, rt, txval, ...splitTax(txval, rt, pos, home, r, get), csamt: amount(get(r, "csamt")) };
      });
      return { json, note: `${data.length} B2C (small) rows` };
    }

    // Invoice rows: offline tool B2B sheet (one row per rate) or a sales
    // register (one row per item). Grouped back into invoices.
    if (has("inum", "txval")) {
      const inv = new Map();
      const hsnRows = [];
      for (const r of data) {
        const ctin = String(get(r, "gstin")).trim().toUpperCase();
        const inum = String(get(r, "inum")).trim();
        if (!inum) continue;
        const pos = stateCode(get(r, "pos")) || (ctin ? ctin.slice(0, 2) : "");
        const txval = amount(get(r, "txval"));
        let rt = amount(get(r, "rt"));
        const given = amount(get(r, "iamt")) + amount(get(r, "camt")) + amount(get(r, "samt"));
        // A "Rate" that is not a GST rate is probably the item price: use the tax.
        if (!GST_RATES.has(rt) && given && txval) rt = Math.round((given / txval) * 1000) / 10;
        const tax = splitTax(txval, rt, pos, home, r, get);
        const k = `${ctin}|${inum}`;
        if (!inv.has(k)) inv.set(k, { ctin, inum, idt: normDate(get(r, "idt")), val: amount(get(r, "val")), pos, itms: [] });
        const v = inv.get(k);
        v.itms.push({ num: v.itms.length + 1, itm_det: { rt, txval, ...tax, csamt: amount(get(r, "csamt")) } });
        if (col.hsn !== undefined) {
          hsnRows.push({ section: ctin ? "hsn_b2b" : "hsn_b2c", hsn_sc: String(get(r, "hsn")).trim(), desc: get(r, "desc"),
            uqc: String(get(r, "uqc")).trim().toUpperCase(), qty: amount(get(r, "qty")), rt, txval, ...tax, csamt: amount(get(r, "csamt")) });
        }
      }
      placeInvoices(json, [...inv.values()]);
      let note = `${inv.size} invoices`;
      if (hsnRows.length) { buildHsn(json, hsnRows); note += `, HSN summary built from the item lines`; json._derivedHsn = true; }
      return { json, note };
    }

    return { json, note: "columns not recognised", unknown: true, headings: rows[h] };
  }

  // Use the tax columns when present, else work it out from the rate.
  function splitTax(txval, rt, pos, home, r, get) {
    const i = amount(get(r, "iamt")), c = amount(get(r, "camt")), s = amount(get(r, "samt"));
    if (i || c || s) return { iamt: i, camt: c, samt: s };
    const tax = (txval * rt) / 100;
    if (home && pos && pos === home) return { iamt: 0, camt: r2(tax / 2), samt: r2(tax / 2) };
    return { iamt: r2(tax), camt: 0, samt: 0 };
  }

  function placeInvoices(json, invoices) {
    const byParty = new Map();
    for (const v of invoices) {
      if (v.ctin) {
        if (!byParty.has(v.ctin)) byParty.set(v.ctin, []);
        const { ctin, ...rest } = v;
        if (!rest.val) rest.val = r2(rest.itms.reduce((a, it) => a + it.itm_det.txval + (it.itm_det.iamt || 0) + (it.itm_det.camt || 0) + (it.itm_det.samt || 0) + (it.itm_det.csamt || 0), 0));
        byParty.get(ctin).push({ ...rest, rchrg: "N", inv_typ: "R" });
      } else {
        // Unregistered buyers: reported as B2C small, by state and rate.
        for (const it of v.itms) json.b2cs.push({ pos: v.pos, rt: it.itm_det.rt, ...it.itm_det });
      }
    }
    json.b2b.push(...[...byParty.entries()].map(([ctin, inv]) => ({ ctin, inv })));
  }

  // The portal wants one HSN row per HSN + unit + rate, per tab.
  function buildHsn(json, rows) {
    const agg = new Map();
    for (const r of rows) {
      const k = `${r.section}|${r.hsn_sc}|${r.uqc}|${r.rt}`;
      if (!agg.has(k)) agg.set(k, { ...r, qty: 0, txval: 0, iamt: 0, camt: 0, samt: 0, csamt: 0 });
      const a = agg.get(k);
      for (const f of ["qty", "txval", "iamt", "camt", "samt", "csamt"]) a[f] = r2(a[f] + (r[f] || 0));
    }
    for (const a of agg.values()) {
      const { section, ...row } = a;
      json.hsn[section] = json.hsn[section] || [];
      row.num = json.hsn[section].length + 1;
      json.hsn[section].push(row);
    }
  }

  // ── Tally XML (beta) ─────────────────────────────────────────────────────
  const decode = (t) => String(t ?? "")
    .replace(/&#(\d+);/g, (_, n) => (Number(n) < 32 ? "" : String.fromCharCode(Number(n))))
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&")
    .trim();
  const esc = (tag) => tag.replace(/\./g, "\\.");
  const blocks = (xml, tag) => [...String(xml).matchAll(new RegExp(`<${esc(tag)}(?:\\s[^>]*)?>([\\s\\S]*?)</${esc(tag)}>`, "g"))].map((m) => m[1]);
  const val = (xml, ...tags) => {
    for (const t of tags) {
      const m = new RegExp(`<${esc(t)}(?:\\s[^>]*)?>([\\s\\S]*?)</${esc(t)}>`).exec(xml);
      if (m && decode(m[1])) return decode(m[1]);
    }
    return "";
  };
  // Inner blocks first, so the voucher-level ledger tags are not confused
  // with ledger allocations inside an inventory line.
  const strip = (xml, tags) => tags.reduce((x, t) => x.replace(new RegExp(`<${esc(t)}(?:\\s[^>]*)?>[\\s\\S]*?</${esc(t)}>`, "g"), ""), xml);

  function xmlToGstr1(text, { home = "" } = {}) {
    const json = empty();
    const vouchers = blocks(text, "VOUCHER");
    const invoices = [], hsnRows = [];
    let skipped = 0, noItems = 0, cmp = "";

    for (const v of vouchers) {
      const type = val(v, "VOUCHERTYPENAME");
      if (!/sale/i.test(type) || /yes/i.test(val(v, "ISCANCELLED")) || /yes/i.test(val(v, "ISOPTIONAL"))) { skipped++; continue; }
      cmp = cmp || val(v, "CMPGSTIN");
      const ctin = val(v, "PARTYGSTIN", "GSTIN", "BUYERGSTIN").toUpperCase();
      const pos = stateCode(val(v, "PLACEOFSUPPLY", "STATENAME", "CONSIGNEESTATENAME")) || (ctin ? ctin.slice(0, 2) : "");
      const inum = val(v, "VOUCHERNUMBER", "REFERENCE");
      const idt = normDate(val(v, "DATE"));

      const itemBlocks = [...blocks(v, "ALLINVENTORYENTRIES.LIST"), ...blocks(v, "INVENTORYENTRIES.LIST")];
      if (!itemBlocks.length) { noItems++; continue; }
      const items = itemBlocks.map((b) => {
        const qtyText = val(b, "BILLEDQTY", "ACTUALQTY");
        const qm = /([\d.,]+)\s*([A-Za-z]+)?/.exec(qtyText);
        return {
          hsn: val(b, "GSTHSNNAME", "HSNCODE", "GSTHSNCODE", "HSNSACCODE", "HSN").replace(/\s/g, ""),
          desc: val(b, "STOCKITEMNAME"),
          txval: Math.abs(amount(val(b, "AMOUNT"))),
          qty: qm ? amount(qm[1]) : 0, uqc: qm && qm[2] ? qm[2].toUpperCase() : "",
          rt: tallyRate(b),
        };
      });

      // Tax sits on the voucher's ledger lines, e.g. "Output CGST 9%".
      const top = strip(v, ["ALLINVENTORYENTRIES.LIST", "INVENTORYENTRIES.LIST"]);
      const tax = { iamt: 0, camt: 0, samt: 0, csamt: 0 };
      for (const l of [...blocks(top, "LEDGERENTRIES.LIST"), ...blocks(top, "ALLLEDGERENTRIES.LIST")]) {
        const name = val(l, "LEDGERNAME").toLowerCase(), a = Math.abs(amount(val(l, "AMOUNT")));
        if (/cess/.test(name)) tax.csamt += a;
        else if (/igst|integrated/.test(name)) tax.iamt += a;
        else if (/cgst|central/.test(name)) tax.camt += a;
        else if (/sgst|utgst|state tax|ut tax/.test(name)) tax.samt += a;
      }
      const base = items.reduce((a, it) => a + it.txval, 0) || 1;
      const totalTax = tax.iamt + tax.camt + tax.samt;
      const itms = items.map((it, i) => {
        const share = it.txval / base;
        const rt = it.rt || (totalTax ? Math.round((totalTax / base) * 1000) / 10 : 0);
        const det = { rt, txval: r2(it.txval), iamt: r2(tax.iamt * share), camt: r2(tax.camt * share), samt: r2(tax.samt * share), csamt: r2(tax.csamt * share) };
        hsnRows.push({ section: ctin ? "hsn_b2b" : "hsn_b2c", hsn_sc: it.hsn, desc: it.desc, uqc: it.uqc, qty: it.qty, ...det });
        return { num: i + 1, itm_det: det };
      });
      invoices.push({ ctin, inum, idt, pos, val: 0, itms });
    }

    if (cmp) json.gstin = cmp.toUpperCase();
    placeInvoices(json, invoices);
    buildHsn(json, hsnRows);
    json._derivedHsn = true;
    const extra = [skipped && `${skipped} non-sales or cancelled vouchers skipped`, noItems && `${noItems} sales vouchers without item lines skipped`].filter(Boolean);
    return { json, note: `${invoices.length} sales vouchers from Tally XML (beta)${extra.length ? "; " + extra.join("; ") : ""}`, beta: true };
  }

  // GST rate on a Tally inventory line: IGST rate, or CGST + SGST.
  function tallyRate(b) {
    let igst = 0, split = 0;
    for (const d of blocks(b, "RATEDETAILS.LIST")) {
      const head = val(d, "GSTRATEDUTYHEAD").toLowerCase(), rate = amount(val(d, "GSTRATE"));
      if (/integrated|igst/.test(head)) igst = rate;
      else if (/central|cgst|state|sgst|utgst/.test(head)) split += rate;
    }
    return igst || split || amount(val(b, "GSTRATE", "IGSTRATE"));
  }

  function inferHome(j) {
    const votes = new Map();
    const vote = (pos, det) => { if (pos && (det.camt > 0 || det.samt > 0)) votes.set(pos, (votes.get(pos) || 0) + 1); };
    for (const p of j.b2b) for (const inv of p.inv || []) for (const it of inv.itms || []) vote(inv.pos, it.itm_det || it);
    for (const r of j.b2cs) vote(r.pos, r);
    let best = "", n = 0;
    for (const [pos, c] of votes) if (c > n) { best = pos; n = c; }
    return best;
  }

  // ── Detect and merge ─────────────────────────────────────────────────────
  function empty() { return { gstin: "", fp: "", b2b: [], b2cl: [], b2cs: [], exp: [], cdnr: [], cdnur: [], hsn: {}, nil: { inv: [] } }; }

  function detect(name, text) {
    const n = String(name).toLowerCase(), t = String(text).replace(/^﻿/, "").trimStart();
    if (n.endsWith(".json") || t.startsWith("{")) return "json";
    if (n.endsWith(".xml") || t.startsWith("<")) return "xml";
    return "csv";
  }

  // files: [{ name, text }]. home: client's own GSTIN, used when a CSV has none.
  function fromFiles(files, { home = "" } = {}) {
    const merged = empty();
    const report = [];
    const portalErrors = [];
    let derived = false;
    const homeState = String(home || "").trim().slice(0, 2);
    for (const f of files) {
      const kind = detect(f.name, f.text);
      let part, note, problem = null, beta = false;
      try {
        if (kind === "json") {
          part = JSON.parse(f.text); note = "GSTR-1 JSON";
          const E = (typeof module !== "undefined" && module.exports) ? require("./errors.js") : root.GSTR1Errors;
          if (E && E.isErrorReport(part)) {
            const er = E.readErrorReport(part);
            portalErrors.push(...er.records);
            report.push({ name: f.name, kind: "error report", note: `${er.records.length} rejected records from the GST portal${er.general.length ? "; portal says: " + er.general.slice(0, 2).join("; ") : ""}`, problem: er.records.length ? null : "No rejected records found in this error report. Please share it so the reader can be improved", beta: true });
            continue;
          }
        }
        else if (kind === "xml") ({ json: part, note, beta } = xmlToGstr1(f.text, { home: homeState }));
        else {
          const out = csvToGstr1(f.text, f.name, { home: homeState });
          part = out.json; note = out.note;
          if (out.unknown) problem = `Column headings not recognised: ${(out.headings || []).slice(0, 8).join(", ")}`;
        }
      } catch (e) { problem = `Could not read: ${e.message}`; part = empty(); }
      report.push({ name: f.name, kind, note, problem, beta });
      if (part._derivedHsn) derived = true;
      merged.gstin = merged.gstin || part.gstin || "";
      merged.fp = merged.fp || part.fp || "";
      for (const k of ["b2b", "b2cl", "b2cs", "exp", "cdnr", "cdnur"]) merged[k].push(...(part[k] || []));
      for (const [k, rows] of Object.entries(part.hsn || {})) merged.hsn[k] = [...(merged.hsn[k] || []), ...rows];
      // Table 8 (nil / exempt / non-GST). Offices often export it as its own
      // file; dropping it brings back a false HSN-vs-documents mismatch.
      merged.nil.inv.push(...((part.nil && part.nil.inv) || []));
    }
    if (!merged.gstin && home) merged.gstin = String(home).trim().toUpperCase();
    // No GSTIN for the client (a sales register rarely has one): the home state
    // is where most CGST + SGST bills are placed, since those are intra-state.
    if (!merged.gstin) merged._homeState = inferHome(merged);
    merged._derivedHsn = derived;
    return { json: merged, report, portalErrors };
  }

  const api = { fromFiles, csvToGstr1, xmlToGstr1, parseCsv, normDate, stateCode, detect };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.GSTR1Formats = api;
})(typeof window !== "undefined" ? window : globalThis);
