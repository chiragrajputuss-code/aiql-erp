// Runs the real investigation engine over the demo firm, month by month, the
// way the app would after a CA uploads one ledger and that month's GSTR-2B.
// Compares every finding with the answer key.
//
// Run: npx tsx demo-firm/run-engine.ts [--verbose]

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parseCsv as parseUpload, mapColumn, resolveRedundancy } from "../packages/erp-connectors/src/index";
import { parseGstr2B } from "../packages/doc-parsers/src/index";
import { GST_VENDOR_ITC, DUPLICATE_PAYMENT, Capability } from "../packages/investigation-engine/src/index";
import type { BusinessContext, Finding } from "../packages/investigation-engine/src/index";

const HERE = join(process.cwd(), "demo-firm");
const verbose = process.argv.includes("--verbose");

function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let cur: string[] = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') q = false;
      else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === ",") { cur.push(cell); cell = ""; }
    else if (ch === "\n") { cur.push(cell); rows.push(cur); cur = []; cell = ""; }
    else cell += ch;
  }
  if (cell || cur.length) { cur.push(cell); rows.push(cur); }
  const [h, ...body] = rows;
  return body.filter((r) => r.length > 1).map((r) => Object.fromEntries(h.map((k, i) => [k, r[i] ?? ""])));
}

// What a GL upload stores: the real parser, column mapper and redundancy rules;
// only kept columns survive, under their canonical names.
function uploadLedger(path: string) {
  const p = parseUpload(readFileSync(path));
  const mapped = resolveRedundancy(p.headers.map((h) => mapColumn(h, p.rows.slice(0, 30).map((r) => r[h]))), "transaction");
  const kept = mapped.filter((m) => m.canonicalName && !m.dropped);
  return p.rows.map((r) => Object.fromEntries(kept.map((m) => [m.canonicalName!, r[m.originalName]])));
}

const firm = JSON.parse(readFileSync(join(HERE, "data/firm.json"), "utf8"));
const key = JSON.parse(readFileSync(join(HERE, "data/answer-key.json"), "utf8")) as Array<Record<string, any>>;
const MONTHS = ["2026-04", "2026-05", "2026-06", "2026-07", "2026-08", "2026-09", "2026-10"];

const tally = { planted: 0, caught: 0, findings: 0, unexplained: 0 };
const rowsOut: string[] = [];

async function main() {
for (const c of firm.clients) {
  const dir = join(HERE, "data", c.slug);
  const gl = uploadLedger(join(dir, "ledger-apr-oct-2026.csv"));
  const twoB: Record<string, Record<string, string>[]> = {};
  for (const m of MONTHS) twoB[m] = parseCsv(readFileSync(join(dir, "gstr2b", `${m}.csv`), "utf8"));

  for (const [mi, m] of MONTHS.entries()) {
    const [y, mo] = m.split("-").map(Number);
    const period = { month: mo, year: y, label: `${String(mo).padStart(2, "0")}-${y}`, start: new Date(y, mo - 1, 1), end: new Date(y, mo, 0) };
    const ctx: BusinessContext = {
      organizationId: "demo", connectionId: c.slug, period, snapshotId: `CTX-${m}`, resolvedAt: new Date(), profileId: "indian-sme-default",
      isStale: false, dataAsOf: period.end,
      capabilities: new Set([Capability.GENERAL_LEDGER, Capability.INPUT_TAX_CREDIT]) as any,
      gl: { getRawRows: async () => gl, getConnectionId: () => c.slug, getPeriodStart: () => new Date(2026, 3, 1), getPeriodEnd: () => new Date(2026, 9, 31) },
      itc: {
        getRows: async () => parseGstr2B(twoB[m]),
        getTrailingRows: async (n: number) => parseGstr2B(MONTHS.slice(Math.max(0, mi - n), mi).flatMap((p) => twoB[p])),
        getConnectionId: () => c.slug,
      },
      vendorCompliance: null,
    };
    const findings: Finding[] = [...await GST_VENDOR_ITC.run(ctx), ...await DUPLICATE_PAYMENT.run(ctx)];
    const blob = (f: Finding) => JSON.stringify(f);
    const expected = key.filter((k) => k.client === c.slug && k.month === m && (k.area === "ITC" || k.area === "Payments") && !String(k.caughtBy).startsWith("not yet"));
    const refOf = (k: Record<string, any>) => k.invoice ?? k.bill ?? k.supplier;
    let caught = 0;
    for (const k of expected) if (findings.some((f) => blob(f).includes(refOf(k)))) caught++;
    tally.planted += expected.length; tally.caught += caught; tally.findings += findings.length;
    // A habitual late filer explains findings in every month, not just where it was recorded.
    const lateFilers = key.filter((k) => k.client === c.slug && /late, every month/.test(k.what)).map((k) => k.supplier);
    const plantedRefs = [...expected.map(refOf), ...lateFilers];
    const unexplained = findings.filter((f) =>
      f.code !== "GST-ITC-001" && // the month's total difference: derived from the findings above it
      !plantedRefs.some((r) => blob(f).includes(r)));
    tally.unexplained += unexplained.length;
    rowsOut.push(`${c.slug.padEnd(24)} ${m}  planted ${expected.length}  caught ${caught}  findings ${findings.length}  unexplained ${unexplained.length}`);
    if (verbose) for (const f of findings) rowsOut.push(`    - ${f.title}  [₹${Math.round((f as any).impactRs ?? 0).toLocaleString("en-IN")}]`);
  }
}
}

main().then(() => {
console.log(rowsOut.join("\n"));
console.log(`\nITC + payments planted (checkable today): ${tally.planted}  caught: ${tally.caught}  findings: ${tally.findings}  findings with no planted cause: ${tally.unexplained}`);
});
