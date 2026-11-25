// GSTR-1 pre-upload checker: core logic (no DOM, no network).
//
// The problem it targets, as a practising CA described it: the GST portal
// silently ignores lines with an invalid HSN and invoices to a bad/cancelled
// buyer GSTIN, then the totals stop matching and the CA gets a mismatch error
// with no list of culprits. Staff remove bills and re-upload by trial and error.
//
// This file predicts those culprits before upload and shows how much of the
// mismatch they explain. Runs in the browser (window.GSTR1Check) and in Node
// (module.exports) so the same code is tested and demoed.

(function (root) {
  "use strict";

  const GSTIN_CHARS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  // Loose on chars 13-15 on purpose: UIN, TDS and NRTP registrations differ there.
  const GSTIN_RE = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][0-9A-Z]{3}$/;
  // Valid state codes: 01-38, plus 97 (other territory) and 99 (centre jurisdiction).
  const STATE_OK = (n) => (n >= 1 && n <= 38) || n === 97 || n === 99;
  // GST rates in use, including 40% from the September 2025 rationalisation.
  const KNOWN_RATES = new Set([0, 0.1, 0.25, 1, 1.5, 3, 5, 6, 7.5, 12, 18, 28, 40]);
  const TOL = 1; // rupee tolerance for rounding

  const num = (v) => {
    const n = typeof v === "string" ? parseFloat(v) : v;
    return Number.isFinite(n) ? n : 0;
  };
  const round2 = (n) => Math.round(n * 100) / 100;
  const rs = (n) => "₹" + round2(n).toLocaleString("en-IN");

  // ── GSTIN ────────────────────────────────────────────────────────────────
  function gstinCheckChar(first14) {
    let sum = 0;
    for (let i = 0; i < 14; i++) {
      const v = GSTIN_CHARS.indexOf(first14[i]);
      if (v < 0) return null;
      const p = v * (i % 2 === 0 ? 1 : 2);
      sum += Math.floor(p / 36) + (p % 36);
    }
    return GSTIN_CHARS[(36 - (sum % 36)) % 36];
  }

  function checkGstin(raw) {
    const g = String(raw || "").trim().toUpperCase();
    if (!g) return { ok: false, reason: "GSTIN is blank" };
    if (g.length !== 15) return { ok: false, reason: `GSTIN has ${g.length} characters, needs 15` };
    if (!GSTIN_RE.test(g)) return { ok: false, reason: "GSTIN pattern is wrong (check the PAN part)" };
    if (!STATE_OK(parseInt(g.slice(0, 2), 10))) return { ok: false, reason: `State code ${g.slice(0, 2)} does not exist` };
    const expected = gstinCheckChar(g.slice(0, 14));
    if (expected !== g[14]) return { ok: false, reason: `Last character should be ${expected}, not ${g[14]} (typing mistake likely)` };
    return { ok: true };
  }

  // ── HSN ──────────────────────────────────────────────────────────────────
  // minDigits: 4 for AATO up to 5 crore, 6 above. master: optional Set of valid
  // codes (4/6/8 digit). Without a master only the format can be checked.
  function checkHsn(raw, { minDigits = 4, master = null } = {}) {
    const h = String(raw ?? "").trim();
    if (!h) return { ok: false, reason: "HSN is blank" };
    if (!/^[0-9]+$/.test(h)) return { ok: false, reason: "HSN must contain only digits" };
    if (![4, 6, 8].includes(h.length)) return { ok: false, reason: `HSN has ${h.length} digits, must be 4, 6 or 8` };
    if (h.length < minDigits) return { ok: false, reason: `Needs at least ${minDigits} digits for this turnover` };
    if (master && master.size && !master.has(h)) {
      return { ok: false, reason: "Not in the GST portal's official HSN list, so the portal will not accept it" };
    }
    return { ok: true };
  }

  // Official meaning of a code. Sub-headings are often just "Other", so the
  // parent heading is added for context.
  function officialDesc(code, master) {
    if (!master || typeof master.get !== "function") return "";
    const h = String(code || "").trim();
    const own = master.get(h);
    if (own === undefined) return "";
    const parent = h.length > 4 ? master.get(h.slice(0, 4)) : "";
    const vague = !own || own.length < 25 || /^other/i.test(own);
    return vague && parent ? `${parent} > ${own || "Other"}` : own;
  }

  // ── Parse GSTR-1 JSON (offline tool / portal format) ─────────────────────
  function itemsOf(inv) {
    return (inv.itms || []).map((it) => {
      const d = it.itm_det || it;
      return {
        rt: num(d.rt), txval: num(d.txval),
        iamt: num(d.iamt), camt: num(d.camt), samt: num(d.samt), csamt: num(d.csamt),
      };
    });
  }

  function parse(json) {
    const j = typeof json === "string" ? JSON.parse(json) : json;
    const out = { gstin: j.gstin || "", fp: j.fp || "", b2b: [], b2cl: [], b2cs: [], exp: [], cdnr: [], cdnur: [], hsn: [] };

    for (const party of j.b2b || []) {
      for (const inv of party.inv || []) {
        out.b2b.push({ ctin: party.ctin, inum: inv.inum, idt: inv.idt, pos: inv.pos, typ: inv.inv_typ, val: num(inv.val), items: itemsOf(inv) });
      }
    }
    for (const g of j.b2cl || []) for (const inv of g.inv || []) {
      out.b2cl.push({ inum: inv.inum, idt: inv.idt, pos: g.pos, val: num(inv.val), items: itemsOf(inv) });
    }
    for (const r of j.b2cs || []) {
      out.b2cs.push({ pos: r.pos, sply: r.sply_ty, items: [{ rt: num(r.rt), txval: num(r.txval), iamt: num(r.iamt), camt: num(r.camt), samt: num(r.samt), csamt: num(r.csamt) }] });
    }
    for (const g of j.exp || []) for (const inv of g.inv || []) {
      out.exp.push({ inum: inv.inum, val: num(inv.val), items: itemsOf(inv) });
    }
    for (const party of j.cdnr || []) for (const nt of party.nt || []) {
      out.cdnr.push({ ctin: party.ctin, num: nt.nt_num, idt: nt.nt_dt, pos: nt.pos, type: nt.ntty, val: num(nt.val), items: itemsOf(nt) });
    }
    for (const nt of j.cdnur || []) {
      out.cdnur.push({ num: nt.nt_num, type: nt.ntty, val: num(nt.val), items: itemsOf(nt) });
    }

    // HSN summary: older JSONs use hsn.data, Phase III splits B2B and B2C.
    const h = j.hsn || {};
    const add = (rows, section) => {
      for (const r of rows || []) {
        out.hsn.push({
          section, num: r.num, hsn: r.hsn_sc, desc: r.desc || r.user_desc || "", uqc: r.uqc, qty: num(r.qty),
          rt: num(r.rt), txval: num(r.txval), iamt: num(r.iamt), camt: num(r.camt), samt: num(r.samt), csamt: num(r.csamt),
        });
      }
    };
    add(h.data, "all");
    add(h.hsn_b2b, "b2b");
    add(h.hsn_b2c, "b2c");
    return out;
  }

  // GSTR-1 JSON dates are DD-MM-YYYY. Returns a sortable number or null.
  function dayNum(d) {
    const m = /^(\d{2})-(\d{2})-(\d{4})$/.exec(String(d || "").trim());
    return m ? Number(m[3] + m[2] + m[1]) : null;
  }

  // What the accountant should do about each kind of problem.
  const FIX = {
    gstin: "Correct the GSTIN in the party ledger in Tally, then export again",
    cancelled: "Confirm with the buyer and on the GST portal first. Only if the registration was really cancelled before the invoice date, report it as B2C. Moving a genuine B2B bill to B2C can cost the buyer their input credit",
    hsn: "Pick the right code from the official HSN list for this item",
    duplicate: "Combine into one line, or give the second invoice its own number",
    tax: "Recheck the tax amount on this bill",
    rate: "Use a valid GST rate",
    uqc: "Fix the unit (UQC) in the stock item",
    pos: "Same state: CGST + SGST. Other state: IGST. Check the place of supply",
    portal: "Fix as the portal's message says, then upload only the corrected invoices (re-uploading the whole file creates duplicates). Tell AcctQAI: this is a rule the checker missed",
  };

  // ── Totals ───────────────────────────────────────────────────────────────
  const zero = () => ({ txval: 0, tax: 0 });
  function addItems(acc, items, sign = 1) {
    for (const it of items) {
      acc.txval += sign * it.txval;
      acc.tax += sign * (it.iamt + it.camt + it.samt + it.csamt);
    }
    return acc;
  }
  const noteSign = (t) => (String(t).toUpperCase() === "C" ? -1 : 1);

  // ── Analyse ──────────────────────────────────────────────────────────────
  // cancelled: Map of GSTIN -> { date: "DD-MM-YYYY" | null }, marked by the CA
  // after checking the portal (or remembered from an earlier month).
  // portalErrors: records from the portal's error report (errors.js). They are
  // matched to bills so the CA sees which drops we predicted and which we missed.
  function analyse(json, { minDigits = 4, master = null, cancelled = null, portalErrors = null } = {}) {
    const p = parse(json);
    const home = String(p.gstin || "").slice(0, 2) || String((typeof json === "object" && json._homeState) || "");
    // Cancelled on or before the invoice date means the portal refuses it. If
    // the CA did not note the date, assume it applies.
    const cancelledFor = (ctin, idt) => {
      const c = cancelled && cancelled.get(String(ctin || "").trim().toUpperCase());
      if (!c) return null;
      const cx = dayNum(c.date), iv = dayNum(idt);
      if (cx && iv && iv < cx) return { applies: false, date: c.date };
      return { applies: true, date: c.date };
    };
    const issues = [];
    const flag = (kind, where, reason, amount, extra = {}) =>
      issues.push({ kind, where, reason, fix: FIX[kind] || "", txval: round2(amount.txval), tax: round2(amount.tax), ...extra });

    // B2B invoices: buyer GSTIN problems mean the portal will not take the invoice.
    const docsB2B = zero(), docsB2C = zero();
    const droppedB2B = zero();
    const seen = new Map();
    const buyers = new Map();
    for (const inv of p.b2b) {
      const amt = addItems(zero(), inv.items);
      addItems(docsB2B, inv.items);
      const g = checkGstin(inv.ctin);
      const b = buyers.get(inv.ctin) || { txval: 0, invoices: 0 };
      b.txval += amt.txval; b.invoices += 1;
      buyers.set(inv.ctin, b);
      const cx = g.ok ? cancelledFor(inv.ctin, inv.idt) : null;
      if (!g.ok) {
        flag("gstin", `Invoice ${inv.inum} to ${inv.ctin || "(blank)"}`, g.reason, amt, { dropped: true, ref: { inum: inv.inum, ctin: inv.ctin } });
        addItems(droppedB2B, inv.items);
      } else if (cx && cx.applies) {
        flag("cancelled", `Invoice ${inv.inum} (${inv.idt || "no date"}) to ${inv.ctin}`,
          `Buyer GSTIN is cancelled${cx.date ? ` from ${cx.date}` : ""}`, amt, { dropped: true, ref: { inum: inv.inum, ctin: inv.ctin } });
        addItems(droppedB2B, inv.items);
      } else if (cx) {
        flag("cancelled", `Invoice ${inv.inum} (${inv.idt}) to ${inv.ctin}`,
          `Buyer was cancelled from ${cx.date}, after this invoice date. Should be accepted, keep proof`, amt);
      }
      checkPos(inv, home, `Invoice ${inv.inum}`, flag);
      const key = String(inv.inum).trim().toUpperCase();
      if (seen.has(key)) flag("duplicate", `Invoice ${inv.inum}`, `Invoice number used twice (also for ${seen.get(key)})`, amt);
      else seen.set(key, inv.ctin);
      checkItems(inv.items, `Invoice ${inv.inum}`, flag);
    }
    for (const n of p.cdnr) {
      addItems(docsB2B, n.items, noteSign(n.type));
      const g = checkGstin(n.ctin);
      const cx = g.ok ? cancelledFor(n.ctin, n.idt) : null;
      if (!g.ok) {
        flag("gstin", `Note ${n.num} to ${n.ctin}`, g.reason, addItems(zero(), n.items), { dropped: true });
        addItems(droppedB2B, n.items, noteSign(n.type));
      } else if (cx && cx.applies) {
        flag("cancelled", `Note ${n.num} to ${n.ctin}`, `Buyer GSTIN is cancelled${cx.date ? ` from ${cx.date}` : ""}`, addItems(zero(), n.items), { dropped: true });
        addItems(droppedB2B, n.items, noteSign(n.type));
      }
    }
    for (const inv of [...p.b2cl, ...p.b2cs, ...p.exp]) {
      addItems(docsB2C, inv.items);
      if (inv.pos) checkPos(inv, home, inv.inum ? `Invoice ${inv.inum}` : `B2C small (state ${inv.pos})`, flag);
      checkItems(inv.items, inv.inum ? `Invoice ${inv.inum}` : `B2C small (${inv.pos || "state"})`, flag);
    }
    for (const n of p.cdnur) addItems(docsB2C, n.items, noteSign(n.type));

    // HSN lines: invalid codes are the ones the portal ignores.
    const hsnTot = { b2b: zero(), b2c: zero(), all: zero() };
    const hsnDropped = { b2b: zero(), b2c: zero(), all: zero() };
    const combos = new Map();
    const hsnLines = [];
    for (const r of p.hsn) {
      const amt = { txval: r.txval, tax: r.iamt + r.camt + r.samt + r.csamt };
      hsnTot[r.section].txval += amt.txval; hsnTot[r.section].tax += amt.tax;
      const c = checkHsn(r.hsn, { minDigits, master });
      hsnLines.push({ num: r.num, section: r.section, hsn: r.hsn, desc: r.desc, official: officialDesc(r.hsn, master), ok: c.ok, txval: round2(r.txval) });
      if (!c.ok) {
        flag("hsn", `HSN line ${r.num ?? "?"} (${r.hsn || "blank"}${r.desc ? ", " + r.desc : ""}) [${r.section.toUpperCase()}]`, c.reason, amt, { dropped: true, ref: { hsn: String(r.hsn ?? "").trim(), section: r.section, num: r.num } });
        hsnDropped[r.section].txval += amt.txval; hsnDropped[r.section].tax += amt.tax;
      }
      if (r.rt && !KNOWN_RATES.has(r.rt)) flag("rate", `HSN line ${r.num ?? "?"} (${r.hsn})`, `Rate ${r.rt}% is not a GST rate`, amt);
      // Portal rule: services (HSN starting 99) use UQC "NA", goods must not.
      const uqc = String(r.uqc || "").trim().toUpperCase();
      const isService = String(r.hsn || "").startsWith("99");
      if (isService && uqc && uqc !== "NA") flag("uqc", `HSN line ${r.num ?? "?"} (${r.hsn})`, `Service code must use UQC NA, not ${uqc}`, amt);
      if (!isService && uqc === "NA") flag("uqc", `HSN line ${r.num ?? "?"} (${r.hsn})`, "Goods need a quantity unit, UQC NA is not allowed", amt);
      // Portal rule: one row per HSN + UQC + rate combination, per tab.
      const combo = `${r.section}|${r.hsn}|${uqc}|${r.rt}`;
      if (combos.has(combo)) flag("duplicate", `HSN line ${r.num ?? "?"} (${r.hsn})`, `Same HSN, UQC and rate as line ${combos.get(combo)}. Add them into one line`, amt);
      else combos.set(combo, r.num ?? "?");
    }

    // Portal error report: confirm our predictions, add what we missed.
    const portal = portalErrors && portalErrors.length ? matchPortal(portalErrors, p, issues, flag, droppedB2B, hsnDropped) : null;

    // Compare documents with the HSN summary, before and after the drops.
    const split = p.hsn.some((r) => r.section !== "all");
    const rows = [];
    const cmp = (label, docs, docsDropped, hsn, hsnDrop) => {
      const before = { txval: hsn.txval - docs.txval, tax: hsn.tax - docs.tax };
      const docsAfter = { txval: docs.txval - docsDropped.txval, tax: docs.tax - docsDropped.tax };
      const hsnAfter = { txval: hsn.txval - hsnDrop.txval, tax: hsn.tax - hsnDrop.tax };
      rows.push({
        label,
        docs: r2(docs), hsn: r2(hsn), diffAsFiled: r2(before),
        docsAfterPortal: r2(docsAfter), hsnAfterPortal: r2(hsnAfter),
        diffAfterPortal: r2({ txval: hsnAfter.txval - docsAfter.txval, tax: hsnAfter.tax - docsAfter.tax }),
      });
    };
    const r2 = (a) => ({ txval: round2(a.txval), tax: round2(a.tax) });
    if (split) {
      cmp("B2B", docsB2B, droppedB2B, hsnTot.b2b, hsnDropped.b2b);
      cmp("B2C", docsB2C, zero(), hsnTot.b2c, hsnDropped.b2c);
    } else {
      const docsAll = { txval: docsB2B.txval + docsB2C.txval, tax: docsB2B.tax + docsB2C.tax };
      cmp("All supplies", docsAll, droppedB2B, hsnTot.all, hsnDropped.all);
    }

    const dropped = issues.filter((i) => i.dropped);
    const sumOf = (list) => ({ count: list.length, ...r2(list.reduce((a, i) => ({ txval: a.txval + i.txval, tax: a.tax + i.tax }), zero())) });
    return {
      gstin: p.gstin, period: p.fp,
      counts: { b2b: p.b2b.length, b2cl: p.b2cl.length, b2cs: p.b2cs.length, cdnr: p.cdnr.length, hsnLines: p.hsn.length },
      masterLoaded: Boolean(master && master.size),
      hsnLines,
      issues,
      portal,
      droppedCount: dropped.length,
      droppedValue: r2(dropped.reduce((a, i) => ({ txval: a.txval + i.txval, tax: a.tax + i.tax }), zero())),
      // A bill and its HSN line can both be dropped, so report them apart
      // instead of adding the same sale twice.
      droppedBills: sumOf(dropped.filter((i) => i.kind !== "hsn")),
      droppedHsn: sumOf(dropped.filter((i) => i.kind === "hsn")),
      totals: rows,
      buyerGstins: [...buyers.entries()].map(([g, v]) => ({ gstin: g, txval: round2(v.txval), invoices: v.invoices, formatOk: checkGstin(g).ok })),
      tolerance: TOL,
    };
  }

  function matchPortal(records, p, issues, flag, droppedB2B, hsnDropped) {
    const up = (s) => String(s || "").trim().toUpperCase();
    const bills = [...p.b2b.map((b) => ({ ...b, kind: "inv" })), ...p.cdnr.map((n) => ({ ...n, inum: n.num, kind: "note" })), ...p.b2cl.map((b) => ({ ...b, kind: "inv" }))];
    const out = { total: records.length, predicted: 0, missed: 0, unmatched: [], rejectedGstins: [] };
    for (const rec of records) {
      if (rec.kind === "gstin" && rec.ctin) out.rejectedGstins.push(rec.ctin);
      let mine = null, bill = null, line = null;
      if (rec.inum) {
        bill = bills.find((b) => up(b.inum) === up(rec.inum) && (!rec.ctin || !b.ctin || up(b.ctin) === up(rec.ctin)));
        if (bill) mine = issues.find((i) => i.dropped && i.ref && i.ref.inum !== undefined && up(i.ref.inum) === up(bill.inum));
      } else if (rec.hsn) {
        line = p.hsn.find((h) => String(h.hsn ?? "").trim() === rec.hsn && (!rec.num || String(h.num) === String(rec.num)));
        mine = issues.find((i) => i.dropped && i.ref && i.ref.hsn === rec.hsn && (!line || i.ref.section === line.section));
      }
      if (mine) {
        mine.confirmed = true;
        mine.portalMsg = rec.code ? `${rec.code}: ${rec.msg}` : rec.msg;
        out.predicted++;
      } else if (bill || line) {
        out.missed++;
        const amt = bill ? addItems(zero(), bill.items) : { txval: line.txval, tax: line.iamt + line.camt + line.samt + line.csamt };
        const where = bill ? `${bill.kind === "note" ? "Note" : "Invoice"} ${bill.inum}${bill.ctin ? " to " + bill.ctin : ""}` : `HSN line ${line.num ?? "?"} (${line.hsn})`;
        flag("portal", where, `Portal rejected it: ${rec.code ? rec.code + ": " : ""}${rec.msg}`, amt,
          { dropped: true, confirmed: true, missedByUs: true, portalKind: rec.kind, ref: bill ? { inum: bill.inum, ctin: bill.ctin } : { hsn: line.hsn, section: line.section } });
        if (bill && bill.kind === "inv" && p.b2b.some((b) => b.inum === bill.inum)) addItems(droppedB2B, bill.items);
        if (line) { hsnDropped[line.section].txval += amt.txval; hsnDropped[line.section].tax += amt.tax; }
      } else {
        out.unmatched.push(rec);
      }
    }
    out.rejectedGstins = [...new Set(out.rejectedGstins)];
    return out;
  }

  // Place of supply decides the tax type: same state as the seller means
  // CGST + SGST, another state means IGST. SEZ supplies are always IGST.
  function checkPos(inv, home, where, flag) {
    const pos = String(inv.pos || "").padStart(2, "0");
    if (!home || !inv.pos) return;
    const sez = /^SEW/i.test(inv.typ || "");
    const inter = sez || pos !== home || String(inv.sply || "").toUpperCase() === "INTER";
    for (const it of inv.items) {
      const amt = { txval: it.txval, tax: it.iamt + it.camt + it.samt + it.csamt };
      if (inter && (it.camt > 0 || it.samt > 0)) {
        flag("pos", where, `Place of supply is state ${pos}${sez ? " (SEZ)" : ""}, other than yours (${home}), but CGST + SGST is charged. Should be IGST`, amt);
        return;
      }
      if (!inter && it.iamt > 0) {
        flag("pos", where, `Place of supply is your own state (${pos}) but IGST is charged. Should be CGST + SGST`, amt);
        return;
      }
    }
  }

  // Problem list as CSV for Excel. A BOM makes Excel read ₹ and Hindi text right.
  function toCsv(result) {
    const cell = (v) => {
      const t = String(v ?? "");
      return /[",\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
    };
    const head = ["Will portal drop it", "Problem type", "Where", "What is wrong", "What to do", "Taxable value", "Tax"];
    const rows = [...result.issues]
      .sort((a, b) => Number(Boolean(b.dropped)) - Number(Boolean(a.dropped)))
      .map((i) => [i.dropped ? "Yes" : "Check", i.kind, i.where, i.reason, i.fix, i.txval, i.tax]);
    return "\ufeff" + [head, ...rows].map((r) => r.map(cell).join(",")).join("\r\n");
  }

  function checkItems(items, where, flag) {
    items.forEach((it, idx) => {
      const tax = it.iamt + it.camt + it.samt;
      const amt = { txval: it.txval, tax: tax + it.csamt };
      if (it.rt && !KNOWN_RATES.has(it.rt)) flag("rate", `${where}, item ${idx + 1}`, `Rate ${it.rt}% is not a GST rate`, amt);
      if (it.iamt > 0 && (it.camt > 0 || it.samt > 0)) flag("tax", `${where}, item ${idx + 1}`, "Both IGST and CGST/SGST charged on one line", amt);
      if (Math.abs(it.camt - it.samt) > TOL) flag("tax", `${where}, item ${idx + 1}`, "CGST and SGST are not equal", amt);
      const expected = (it.txval * it.rt) / 100;
      if (it.rt && Math.abs(tax - expected) > Math.max(TOL, expected * 0.01)) {
        flag("tax", `${where}, item ${idx + 1}`, `Tax ${rs(tax)} does not match ${it.rt}% of ${rs(it.txval)} (should be ${rs(expected)})`, amt);
      }
    });
  }

  // HSN master from the portal's "Download HSN Codes List" (saved as CSV) or any
  // text with one code per line. Takes every 4/6/8 digit number found.
  function loadMaster(text) {
    const set = new Set();
    for (const m of String(text).matchAll(/(?:^|[^0-9])([0-9]{4}(?:[0-9]{2}){0,2})(?![0-9])/g)) set.add(m[1]);
    return set;
  }

  const api = { toCsv, dayNum, officialDesc, loadMaster, checkGstin, gstinCheckChar, checkHsn, parse, analyse, KNOWN_RATES };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.GSTR1Check = api;
})(typeof window !== "undefined" ? window : globalThis);
