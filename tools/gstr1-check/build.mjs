// Builds one self-contained HTML file (core + sample inlined) that works
// offline from a double-click, AirDrop or WhatsApp. Output: dist/gstr1-check.html
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const at = (p) => new URL(p, import.meta.url);
const core = readFileSync(at("./core.js"), "utf8");
const sample = readFileSync(at("./sample-gstr1.json"), "utf8");
const hsn = readFileSync(at("./data/hsn-master.json"), "utf8");
const formats = readFileSync(at("./formats.js"), "utf8");
const errors = readFileSync(at("./errors.js"), "utf8");
const samples = Object.fromEntries(["offline-b2b.csv", "offline-b2cs.csv", "offline-hsn-b2b.csv", "offline-hsn-b2c.csv", "sales-register.csv", "tally-daybook.xml", "portal-error-report.json"]
  .map((n) => [n, readFileSync(at(`./samples/${n}`), "utf8")]));
const html = readFileSync(at("./page.html"), "utf8")
  .replace("/*CORE*/", () => core.replace(/<\/script/gi, "<\\/script"))
  .replace("/*SAMPLE*/null", () => sample)
  .replace("/*HSN*/null", () => hsn.replace(/<\/script/gi, "<\\/script"))
  .replace("/*SAMPLES*/null", () => JSON.stringify(samples).replace(/<\/script/gi, "<\\/script").replace(/<!--/g, "<\\!--"))
  .replace("/*ERRORS*/", () => errors.replace(/<\/script/gi, "<\\/script"))
  .replace("/*FORMATS*/", () => formats.replace(/<\/script/gi, "<\\/script"));
mkdirSync(at("./dist/"), { recursive: true });
writeFileSync(at("./dist/gstr1-check.html"), html);
console.log("dist/gstr1-check.html", Math.round(html.length / 1024), "KB");
