// Runs the real GSTR-1 checker over every demo month and compares with the answer key.
import { createRequire } from "node:module";
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const require = createRequire(import.meta.url);
const HERE = dirname(fileURLToPath(import.meta.url));
const core = require("../tools/gstr1-check/core.js");
const master = core.loadMaster(readFileSync(join(HERE, "../tools/gstr1-check/data/hsn-master.json"), "utf8"));
const firm = JSON.parse(readFileSync(join(HERE, "data/firm.json"), "utf8"));
const key = JSON.parse(readFileSync(join(HERE, "data/answer-key.json"), "utf8")).filter((k) => k.area === "GSTR-1");
let found = 0, missed = 0, extra = 0;
for (const c of firm.clients) {
  const dir = join(HERE, "data", c.slug);
  const status = readFileSync(join(dir, "buyer-gstin-status.csv"), "utf8").trim().split("\n").slice(1).map((l) => l.split(","));
  const cancelled = new Map(status.filter((r) => r[r.length - 2] === "Cancelled").map((r) => [r[0], { date: r[r.length - 1] }]));
  for (const f of readdirSync(join(dir, "gstr1")).sort()) {
    const json = JSON.parse(readFileSync(join(dir, "gstr1", f), "utf8"));
    const res = core.analyse(json, { minDigits: c.aatoCr > 5 ? 6 : 4, master, cancelled });
    const mk = f.replace(".json", "");
    const expect = key.filter((k) => k.client === c.slug && k.month === mk);
    const issues = res.issues;
    const used = new Set();
    for (const e of expect) {
      const ref = e.invoice || e.typed;
      const hit = issues.findIndex((i, ix) => !used.has(ix) && (i.where.includes(ref) || JSON.stringify(i.ref || {}).includes(ref)));
      if (hit >= 0) { used.add(hit); found++; } else { missed++; console.log(`MISSED  ${c.slug} ${mk}: ${e.what} ${ref}`); }
    }
    issues.forEach((i, ix) => { if (!used.has(ix) && !/Should be accepted/.test(i.reason)) { extra++; console.log(`EXTRA   ${c.slug} ${mk}: [${i.kind}] ${i.where} :: ${i.reason}`); } });
  }
}
console.log(`\nGSTR-1 planted: ${key.length}  found: ${found}  missed: ${missed}  unexpected flags: ${extra}`);
