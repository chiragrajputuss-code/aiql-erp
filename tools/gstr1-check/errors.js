// Reads the GST portal's GSTR-1 error report ("Processed with Error" ->
// "Generate error report"): a .zip with a JSON file inside.
//
// No official document gives the JSON layout. Guides describe it as the
// GSTR-1 shape with an error message on each rejected record, so this reader
// is deliberately loose: it walks the whole file and collects any record that
// carries an error message plus something to identify it (invoice number,
// buyer GSTIN, HSN code). Confirm against a real file before trusting it.
//
// Runs in the browser (window.GSTR1Errors) and Node.

(function (root) {
  "use strict";

  const MSG_KEYS = ["error_msg", "errormsg", "error_message", "errmsg", "err_msg", "errormessage", "error_desc", "errordesc", "error"];
  const CODE_KEYS = ["error_cd", "errorcd", "error_code", "errcd", "err_cd", "errorcode"];
  const norm = (k) => String(k).toLowerCase().replace(/[^a-z_]/g, "");
  const pick = (o, keys) => {
    for (const [k, v] of Object.entries(o)) {
      if (keys.includes(norm(k)) && v !== null && typeof v !== "object" && String(v).trim()) return String(v).trim();
    }
    return "";
  };
  const field = (o, ...names) => {
    for (const [k, v] of Object.entries(o)) if (names.includes(norm(k)) && v !== null && typeof v !== "object") return String(v).trim();
    return "";
  };

  // What kind of problem the portal is describing, from its own wording.
  function classify(msg) {
    const m = String(msg).toLowerCase();
    if (/(gstin|uin|recipient|ctin)/.test(m) && /(cancel|inactive|not active|suspend|invalid|not valid|not registered|does not exist|not found)/.test(m)) return "gstin";
    if (/(hsn|sac)/.test(m)) return "hsn";
    if (/(uqc|unit of quantity)/.test(m)) return "uqc";
    if (/place of supply|\bpos\b/.test(m)) return "pos";
    if (/duplicate|already (exist|uploaded|filed)/.test(m)) return "duplicate";
    if (/rate/.test(m)) return "rate";
    return "other";
  }

  // Does this parsed JSON look like an error report (as opposed to a GSTR-1)?
  function isErrorReport(obj, depth = 0) {
    if (!obj || typeof obj !== "object" || depth > 8) return false;
    if (!Array.isArray(obj) && pick(obj, MSG_KEYS)) return true;
    for (const v of Object.values(obj)) if (v && typeof v === "object" && isErrorReport(v, depth + 1)) return true;
    return false;
  }

  const SECTIONS = ["b2b", "b2ba", "b2cl", "b2cla", "b2cs", "b2csa", "cdnr", "cdnra", "cdnur", "cdnura", "exp", "expa", "hsn", "hsn_b2b", "hsn_b2c", "nil", "doc_issue", "at", "txpd"];

  // Walks the report. ctx carries the buyer GSTIN and section down to
  // invoices, and a party-level error down to every invoice under it.
  function readErrorReport(obj) {
    const records = [], general = [];
    const walk = (node, ctx) => {
      if (!node || typeof node !== "object") return;
      if (Array.isArray(node)) { node.forEach((n) => walk(n, ctx)); return; }
      const here = { ...ctx };
      const ctin = field(node, "ctin", "gstin", "rcpt_gstin", "recipient_gstin");
      if (ctin && /^[0-9A-Z]{15}$/i.test(ctin)) here.ctin = ctin.toUpperCase();
      const sec = field(node, "section", "sec", "table");
      if (sec) here.section = sec.toLowerCase();
      let msg = pick(node, MSG_KEYS), code = pick(node, CODE_KEYS);
      // Some layouts nest it: "error": { "message": "...", "code": "..." }
      if (!msg) {
        for (const [k, v] of Object.entries(node)) {
          if (["error", "errors", "error_details", "errordetails"].includes(norm(k)) && v && typeof v === "object" && !Array.isArray(v)) {
            msg = pick(v, [...MSG_KEYS, "message", "msg", "desc"]); code = code || pick(v, [...CODE_KEYS, "code", "cd"]);
          }
        }
      }
      const inum = field(node, "inum", "nt_num", "invoice_number", "invoiceno", "doc_num");
      const hsn = field(node, "hsn_sc", "hsn", "hsncode");
      const children = Object.entries(node).filter(([, v]) => v && typeof v === "object");

      if (msg) {
        const hasInvoicesBelow = children.some(([k]) => ["inv", "nt", "itms"].includes(norm(k)));
        if (inum || hsn || (here.ctin && !hasInvoicesBelow)) {
          records.push({ section: here.section || "", ctin: here.ctin || "", inum, hsn, num: field(node, "num"), code, msg, kind: classify(msg) });
        } else if (here.ctin) {
          here.partyError = { code, msg };   // the whole buyer is rejected
        } else {
          general.push(code ? `${code}: ${msg}` : msg);   // e.g. "Processed with error"
        }
      } else if (here.partyError && inum) {
        records.push({ section: here.section || "", ctin: here.ctin || "", inum, hsn: "", num: "", code: here.partyError.code, msg: here.partyError.msg, kind: classify(here.partyError.msg) });
      }
      for (const [k, v] of children) {
        const nk = norm(k);
        walk(v, SECTIONS.includes(nk) ? { ...here, section: nk } : here);
      }
    };
    walk(obj, {});
    // The same record can be reached twice through wrappers; keep one.
    const seen = new Set();
    const unique = records.filter((r) => {
      const k = [r.section, r.ctin, r.inum, r.hsn, r.num, r.msg].join("|");
      if (seen.has(k)) return false;
      seen.add(k); return true;
    });
    return { records: unique, general: [...new Set(general)] };
  }

  // Minimal .zip reader (stored and deflate entries). inflateRaw is supplied
  // by the caller: DecompressionStream in the browser, zlib in Node.
  async function unzip(bytes, inflateRaw) {
    const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    let eocd = -1;
    for (let i = u8.length - 22; i >= Math.max(0, u8.length - 65557); i--) {
      if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error("not a zip file");
    const count = dv.getUint16(eocd + 10, true);
    let p = dv.getUint32(eocd + 16, true);
    const out = [];
    const dec = new TextDecoder();
    for (let n = 0; n < count; n++) {
      if (dv.getUint32(p, true) !== 0x02014b50) break;
      const method = dv.getUint16(p + 10, true);
      const csize = dv.getUint32(p + 20, true);
      const nameLen = dv.getUint16(p + 28, true), extraLen = dv.getUint16(p + 30, true), commentLen = dv.getUint16(p + 32, true);
      const local = dv.getUint32(p + 42, true);
      const name = dec.decode(u8.subarray(p + 46, p + 46 + nameLen));
      p += 46 + nameLen + extraLen + commentLen;
      if (name.endsWith("/")) continue;
      const lName = dv.getUint16(local + 26, true), lExtra = dv.getUint16(local + 28, true);
      const data = u8.subarray(local + 30 + lName + lExtra, local + 30 + lName + lExtra + csize);
      let raw;
      if (method === 0) raw = data;
      else if (method === 8) raw = await inflateRaw(data);
      else throw new Error(`unsupported compression in ${name}`);
      out.push({ name, text: dec.decode(raw) });
    }
    return out;
  }

  const api = { readErrorReport, isErrorReport, classify, unzip };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.GSTR1Errors = api;
})(typeof window !== "undefined" ? window : globalThis);
