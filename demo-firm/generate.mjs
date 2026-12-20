// Demo CA firm generator.
//
// Builds one fictional Ahmedabad CA practice with eight clients and seven months
// of books (April to October 2026), in the formats a firm actually holds:
//   - ledger.csv          Tally-style voucher register, one row per voucher
//   - gstr1/<yyyy-mm>.json GSTR-1 in the portal JSON layout
//   - gstr2b/<yyyy-mm>.csv GSTR-2B B2B invoices, one row per invoice
//
// Every number is generated, but from real reference data: the official HSN
// master (tutorial.gst.gov.in), the two-slab rate structure in force since
// 22 Sep 2025, real state codes and valid GSTIN check digits. No GSTIN here
// belongs to a real business by design.
//
// Every planted problem is written to answer-key.json with the module expected
// to catch it, so the product can be tested against ground truth.
//
// Deterministic: same seed, same files. Run: node demo-firm/generate.mjs

import { createRequire } from "node:module";
import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const HERE = dirname(fileURLToPath(import.meta.url));
const { gstinCheckChar } = require("../tools/gstr1-check/core.js");
const MASTER = JSON.parse(readFileSync(join(HERE, "../tools/gstr1-check/data/hsn-master.json"), "utf8")).codes;
const OUT = join(HERE, "data");

// ─── Randomness (seeded) ─────────────────────────────────────────────────────
function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const R = mulberry32(20261129);
const int = (a, b) => a + Math.floor(R() * (b - a + 1));
const pick = (a) => a[Math.floor(R() * a.length)];
const chance = (p) => R() < p;
const skew = (a, s = 1.8) => a[Math.min(a.length - 1, Math.floor(a.length * Math.pow(R(), s)))];
const r2 = (x) => Math.round(x * 100) / 100;
const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

// ─── Calendar ────────────────────────────────────────────────────────────────
const MONTHS = [4, 5, 6, 7, 8, 9, 10].map((m) => ({ y: 2026, m }));
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const pad = (n, w = 2) => String(n).padStart(w, "0");
const key = ({ y, m }) => `${y}-${pad(m)}`;
const fp = ({ y, m }) => `${pad(m)}${y}`;
const tally = (d) => `${d.getDate()}-${MON[d.getMonth()]}-${d.getFullYear()}`;
const dmy = (d) => `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()}`;
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
function workdays({ y, m }) {
  const out = [];
  for (let d = 1; d <= new Date(y, m, 0).getDate(); d++) {
    const dt = new Date(y, m - 1, d);
    if (dt.getDay() !== 0) out.push(dt);
  }
  return out;
}
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const END = new Date(2026, 9, 31);

// ─── Places and identities ───────────────────────────────────────────────────
const CITIES = {
  "24": ["Ahmedabad", "Vadodara", "Surat", "Rajkot", "Gandhinagar", "Anand", "Mehsana", "Bharuch", "Vapi", "Bhavnagar", "Jamnagar", "Morbi", "Himmatnagar", "Nadiad", "Palanpur", "Navsari", "Ankleshwar", "Gondal"],
  "27": ["Mumbai", "Pune", "Nashik", "Thane", "Aurangabad", "Bhiwandi"],
  "08": ["Udaipur", "Jaipur", "Jodhpur", "Abu Road", "Bhilwara"],
  "23": ["Indore", "Ratlam", "Ujjain"],
  "29": ["Bengaluru"],
  "07": ["New Delhi"],
};
const STATE_NAME = { "24": "Gujarat", "27": "Maharashtra", "08": "Rajasthan", "23": "Madhya Pradesh", "29": "Karnataka", "07": "Delhi" };

const usedGstin = new Set();
const L = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
function makeGstin(state, type, initial) {
  for (;;) {
    const pan = L[int(0, 25)] + L[int(0, 25)] + L[int(0, 25)] + type + initial + String(int(1000, 9999)) + L[int(0, 25)];
    const first14 = state + pan + "1Z";
    const g = first14 + gstinCheckChar(first14);
    if (!usedGstin.has(g)) { usedGstin.add(g); return g; }
  }
}
// One character wrong, so the check digit no longer matches: a typing mistake.
function typo(g) {
  const pos = int(7, 10); // inside the PAN digits
  const d = String((+g[pos] + int(1, 8)) % 10);
  return g.slice(0, pos) + d + g.slice(pos + 1);
}

const DEVOTIONAL = ["Shree", "Jay Ambe", "Om Sai", "Navkar", "Mahavir", "Balaji", "Gokul", "Shree Krishna", "Arihant", "Siddhi Vinayak", "Ambika", "Khodiyar", "Umiya", "Rameshwar", "Vishwakarma", "Bhagwati", "Parshwa", "Hari Om", "Jalaram", "Shreeji", "Dwarkesh", "Ashapura", "Momai", "Chamunda", "Sahjanand", "Swaminarayan", "Ganesh", "Laxmi", "Annapurna", "Saraswati"];
const SURNAME = ["Patel", "Shah", "Mehta", "Desai", "Joshi", "Thakkar", "Modi", "Panchal", "Soni", "Bhatt", "Raval", "Gajjar", "Chauhan", "Parmar", "Trivedi", "Vyas", "Pandya", "Dave", "Kothari", "Sheth", "Gandhi", "Vora", "Doshi", "Sanghvi", "Rathod", "Prajapati", "Makwana", "Solanki", "Kansara", "Jani", "Agarwal", "Jain", "Bansal", "Kulkarni", "Deshpande", "Sharma", "Verma"];
const usedNames = new Set();
function partyName(cores, suffixes) {
  for (;;) {
    const lead = chance(0.55) ? pick(DEVOTIONAL) : pick(SURNAME);
    const n = `${lead} ${pick(cores)} ${pick(suffixes)}`.replace(/\s+/g, " ").trim();
    if (!usedNames.has(n)) { usedNames.add(n); return n; }
  }
}
const entityType = (name) => (/Pvt Ltd|Limited/.test(name) ? "C" : /LLP|& Co\.|Brothers|Associates/.test(name) ? "F" : chance(0.5) ? "P" : "F");
function party(name, state) {
  return { name, state, city: pick(CITIES[state]), gstin: makeGstin(state, entityType(name), name.replace(/[^A-Z]/g, "")[0] || "S") };
}
function weightedState(w) {
  let x = R();
  for (const [s, p] of Object.entries(w)) { if ((x -= p) <= 0) return s; }
  return Object.keys(w)[0];
}

// ─── Catalogue from the official HSN master ──────────────────────────────────
function catalogue(headings, max) {
  const items = [];
  for (const h of headings) {
    let codes = Object.keys(MASTER).filter((k) => k.length === 8 && k.startsWith(h.h));
    if (h.match) codes = codes.filter((k) => h.match.test(MASTER[k]));
    for (const code of codes) items.push({ hsn: code, desc: MASTER[code], rate: h.rate, uqc: h.uqc, price: h.price, qty: h.qty });
  }
  return shuffle(items).slice(0, max);
}
function retailCatalogue(rows) {
  return rows.map(([hsn, rate, uqc, price, qty]) => {
    if (!MASTER[hsn]) throw new Error(`HSN ${hsn} not in official master`);
    return { hsn, desc: MASTER[hsn], rate, uqc, price, qty };
  });
}
// A code that looks right but is not in the official list.
function notInMaster(near) {
  for (let i = 1; i < 99; i++) {
    const c = near.slice(0, 6) + pad((+near.slice(6) + i * 7) % 100);
    if (!MASTER[c]) return c;
  }
  throw new Error("no free code near " + near);
}

// ─── The firm and its clients ────────────────────────────────────────────────
const FIRM = {
  name: "Kothari Desai & Associates",
  type: "Chartered Accountants",
  city: "Ahmedabad",
  gstin: makeGstin("24", "F", "K"),
  note: "Fictional practice. Every name, GSTIN and amount in this folder is generated.",
};

const HOME = "24";
const CLIENTS = [
  {
    slug: "shree-umiya-hardware", buyRatio: 0.86,
    name: "Shree Umiya Hardware & Sanitation",
    kind: "Trading", what: "Wholesale hardware, sanitaryware and plumbing", city: "Ahmedabad", type: "F",
    aatoCr: 14.2, minHsn: 6, invPrefix: "SUH",
    invoicesPerMonth: 330, lines: [3, 9], b2cShare: 0.06, buyers: 118,
    buyerCores: ["Hardware", "Sanitary", "Plumbing", "Pipe & Fittings", "Building Material", "Tiles & Sanitary", "Hardware & Paints", "Bath Fittings"],
    buyerSuffix: ["Stores", "Traders", "Centre", "Mart", "Agency", "Enterprise", "Corporation", "Depot", "Emporium", "& Co."],
    contractors: 14,
    buyerStates: { "24": 0.84, "08": 0.08, "27": 0.05, "23": 0.03 },
    catalogue: catalogue([
      { h: "3917", rate: 18, uqc: "MTR", price: [38, 420], qty: [20, 300] },
      { h: "3922", rate: 18, uqc: "NOS", price: [650, 4800], qty: [2, 24] },
      { h: "3925", rate: 18, uqc: "NOS", price: [2800, 14500], qty: [1, 8] },
      { h: "6910", rate: 18, uqc: "NOS", price: [1100, 9800], qty: [2, 20] },
      { h: "6907", rate: 18, uqc: "BOX", price: [480, 1650], qty: [10, 120] },
      { h: "7307", rate: 18, uqc: "NOS", price: [28, 640], qty: [20, 400] },
      { h: "7318", rate: 18, uqc: "KGS", price: [95, 420], qty: [5, 120] },
      { h: "7324", rate: 18, uqc: "NOS", price: [1800, 9200], qty: [1, 12] },
      { h: "7412", rate: 18, uqc: "NOS", price: [55, 520], qty: [20, 300] },
      { h: "7418", rate: 18, uqc: "NOS", price: [320, 3400], qty: [4, 60] },
      { h: "8301", rate: 18, uqc: "NOS", price: [160, 2600], qty: [6, 80] },
      { h: "8302", rate: 18, uqc: "NOS", price: [18, 940], qty: [20, 500] },
      { h: "8205", rate: 18, uqc: "NOS", price: [85, 1450], qty: [5, 60] },
      { h: "8481", rate: 18, uqc: "NOS", price: [140, 6200], qty: [4, 120] },
      { h: "3214", rate: 18, uqc: "KGS", price: [24, 62], qty: [100, 2000] },
      { h: "3209", rate: 18, uqc: "LTR", price: [190, 620], qty: [10, 200] },
      { h: "4016", rate: 18, uqc: "NOS", price: [3, 48], qty: [100, 3000] },
      { h: "7326", rate: 18, uqc: "NOS", price: [42, 780], qty: [10, 200] },
      { h: "3926", rate: 18, uqc: "NOS", price: [22, 380], qty: [20, 600] },
      { h: "8516", rate: 18, uqc: "NOS", price: [4600, 16800], qty: [1, 10] },
    ], 150),
    suppliers: [
      { cores: ["Polymers", "Pipes", "Plast"], suffix: ["Pvt Ltd", "LLP", "Industries"], state: "24", n: 6, rate: 18, size: [60000, 640000], perMonth: 22 },
      { cores: ["Brass Components", "Brass Industries", "Sanitary Fittings"], suffix: ["", "Pvt Ltd"], state: "24", n: 5, rate: 18, size: [40000, 380000], perMonth: 14, cityHint: "Jamnagar" },
      { cores: ["Ceramics", "Vitrified", "Sanitaryware"], suffix: ["Pvt Ltd", "LLP"], state: "24", n: 4, rate: 18, size: [90000, 820000], perMonth: 10, cityHint: "Morbi" },
      { cores: ["Fasteners", "Forgings", "Engineering Works"], suffix: ["", "Pvt Ltd"], state: "24", n: 3, rate: 18, size: [25000, 210000], perMonth: 6, cityHint: "Rajkot" },
      { cores: ["Hardware Distributors", "Steel Sinks", "Locks"], suffix: ["Pvt Ltd", "& Co."], state: "27", n: 3, rate: 18, size: [50000, 420000], perMonth: 5 },
    ],
    expenses: { rent: 85000, salaries: 640000, staff: 17, freight: true, ca: 18000 },
  },
  {
    slug: "navkar-electricals", buyRatio: 0.84,
    name: "Navkar Electricals",
    kind: "Distributor", what: "Electrical wires, switchgear and lighting", city: "Rajkot", type: "F",
    aatoCr: 6.4, minHsn: 6, invPrefix: "NE",
    invoicesPerMonth: 120, lines: [2, 7], b2cShare: 0.08, buyers: 64,
    buyerCores: ["Electricals", "Electric Stores", "Electric & Hardware", "Lighting", "Switchgear"],
    buyerSuffix: ["Stores", "Traders", "Centre", "Agency", "Enterprise", "Mart"],
    contractors: 10,
    buyerStates: { "24": 0.93, "08": 0.04, "27": 0.03 },
    catalogue: catalogue([
      { h: "8544", rate: 18, uqc: "MTR", price: [12, 240], qty: [90, 2700] },
      { h: "8536", rate: 18, uqc: "NOS", price: [45, 1800], qty: [10, 400] },
      { h: "8537", rate: 18, uqc: "NOS", price: [3200, 28000], qty: [1, 6] },
      { h: "8539", rate: 18, uqc: "NOS", price: [60, 950], qty: [20, 600] },
      { h: "9405", rate: 18, uqc: "NOS", price: [240, 6400], qty: [4, 120] },
      { h: "8516", rate: 18, uqc: "NOS", price: [1400, 14500], qty: [1, 20] },
      { h: "8414", rate: 18, uqc: "NOS", price: [1500, 5200], qty: [2, 40], match: /FAN/ },
    ], 80),
    suppliers: [
      { cores: ["Cables", "Wires & Cables", "Conductors"], suffix: ["Pvt Ltd", "LLP"], state: "24", n: 3, rate: 18, size: [80000, 560000], perMonth: 9 },
      { cores: ["Switchgear", "Electro Controls", "Lighting Solutions"], suffix: ["Pvt Ltd", "Limited"], state: "27", n: 3, rate: 18, size: [60000, 390000], perMonth: 7 },
      { cores: ["Electric Appliances", "Fans", "Lighting"], suffix: ["Pvt Ltd", "& Co."], state: "07", n: 2, rate: 18, size: [70000, 300000], perMonth: 4 },
    ],
    expenses: { rent: 42000, salaries: 265000, staff: 8, freight: true, ca: 12000 },
  },
  {
    slug: "vrundavan-synthetics", buyRatio: 0.64,
    name: "Vrundavan Synthetics Pvt Ltd",
    kind: "Manufacturer", what: "Synthetic and polyester woven fabrics", city: "Surat", type: "C",
    aatoCr: 22.5, minHsn: 6, invPrefix: "VSPL",
    invoicesPerMonth: 95, lines: [1, 4], b2cShare: 0, buyers: 41,
    buyerCores: ["Textiles", "Fabrics", "Creations", "Fashion", "Sarees", "Silk Mills", "Garments"],
    buyerSuffix: ["Pvt Ltd", "LLP", "", "& Co.", "Brothers"],
    contractors: 0,
    buyerStates: { "24": 0.55, "27": 0.2, "08": 0.12, "07": 0.08, "23": 0.05 },
    catalogue: catalogue([
      { h: "5407", rate: 5, uqc: "MTR", price: [48, 165], qty: [1200, 9000] },
      { h: "5408", rate: 5, uqc: "MTR", price: [72, 240], qty: [800, 5000] },
    ], 60),
    suppliers: [
      { cores: ["Yarns", "Filaments", "Polyester"], suffix: ["Pvt Ltd", "Limited"], state: "24", n: 4, rate: 5, size: [300000, 2400000], perMonth: 12 },
      { cores: ["Dyes & Chemicals", "Dyestuff", "Colour Chem"], suffix: ["Pvt Ltd", "LLP"], state: "24", n: 3, rate: 18, size: [40000, 260000], perMonth: 6, cityHint: "Ankleshwar" },
      { cores: ["Process House", "Dyeing & Printing", "Textile Processors"], suffix: ["", "Pvt Ltd"], state: "24", n: 3, rate: 5, size: [120000, 900000], perMonth: 6, ledger: "Job Work Charges", group: "Direct Expenses" },
    ],
    expenses: { rent: 0, salaries: 1180000, staff: 46, freight: true, ca: 25000 },
  },
  {
    slug: "medilink-pharma", buyRatio: 0.85,
    name: "Medilink Pharma Distributors",
    kind: "Distributor", what: "Pharmaceutical stockist for chemists and hospitals", city: "Vadodara", type: "F",
    aatoCr: 9.1, minHsn: 6, invPrefix: "MPD",
    invoicesPerMonth: 210, lines: [3, 12], b2cShare: 0.04, buyers: 96,
    buyerCores: ["Medical Stores", "Chemists", "Pharmacy", "Medicals", "Medical & General Stores", "Hospital", "Nursing Home"],
    buyerSuffix: ["", "", "& Druggists"],
    contractors: 0,
    buyerStates: { "24": 1 },
    catalogue: catalogue([
      { h: "3004", rate: 5, uqc: "NOS", price: [28, 640], qty: [10, 400] },
      { h: "3005", rate: 5, uqc: "NOS", price: [12, 220], qty: [20, 600] },
    ], 110),
    suppliers: [
      { cores: ["Pharma", "Healthcare", "Lifesciences", "Remedies"], suffix: ["Pvt Ltd", "Limited"], state: "24", n: 6, rate: 5, size: [60000, 720000], perMonth: 16 },
      { cores: ["Pharma", "Formulations", "Laboratories"], suffix: ["Pvt Ltd", "Limited"], state: "27", n: 4, rate: 5, size: [80000, 640000], perMonth: 8 },
    ],
    expenses: { rent: 55000, salaries: 410000, staff: 14, freight: true, ca: 15000 },
    creditNotes: [6, 12],
  },
  {
    slug: "precitech-auto", buyRatio: 0.58,
    name: "Precitech Auto Components Pvt Ltd",
    kind: "Manufacturer", what: "Machined auto components for tier-1 suppliers", city: "Sanand", type: "C",
    aatoCr: 31.0, minHsn: 6, invPrefix: "PAC",
    invoicesPerMonth: 70, lines: [1, 3], b2cShare: 0, buyers: 12,
    buyerCores: ["Auto Systems", "Automotive", "Engineering", "Auto Parts"],
    buyerSuffix: ["Pvt Ltd", "Limited"],
    contractors: 0,
    buyerStates: { "24": 0.5, "27": 0.35, "29": 0.15 },
    catalogue: catalogue([
      { h: "8708", rate: 18, uqc: "NOS", price: [85, 2400], qty: [200, 6000] },
      { h: "8483", rate: 18, uqc: "NOS", price: [240, 3600], qty: [50, 1200] },
      { h: "8482", rate: 18, uqc: "NOS", price: [90, 1100], qty: [100, 3000] },
    ], 30),
    suppliers: [
      { cores: ["Steels", "Steel Traders", "Alloys"], suffix: ["Pvt Ltd", "LLP"], state: "24", n: 4, rate: 18, size: [400000, 3200000], perMonth: 10 },
      { cores: ["Forgings", "Castings", "Heat Treaters"], suffix: ["Pvt Ltd", ""], state: "24", n: 3, rate: 18, size: [150000, 1400000], perMonth: 8, cityHint: "Rajkot" },
      { cores: ["Tools", "Cutting Tools", "Lubricants"], suffix: ["Pvt Ltd", "& Co."], state: "27", n: 2, rate: 18, size: [30000, 260000], perMonth: 4 },
    ],
    expenses: { rent: 0, salaries: 1650000, staff: 58, freight: true, ca: 30000 },
  },
  {
    slug: "polyform-moulders", buyRatio: 0.66,
    name: "Polyform Moulders LLP",
    kind: "Manufacturer", what: "Injection-moulded plastic containers and components", city: "Vapi", type: "F",
    aatoCr: 7.3, minHsn: 6, invPrefix: "PML",
    invoicesPerMonth: 85, lines: [1, 4], b2cShare: 0, buyers: 34,
    buyerCores: ["Chemicals", "Paints", "Foods", "Packaging", "Agro Products", "Lubricants"],
    buyerSuffix: ["Pvt Ltd", "LLP", "Limited"],
    contractors: 0,
    buyerStates: { "24": 0.62, "27": 0.33, "07": 0.05 },
    catalogue: catalogue([
      { h: "3923", rate: 18, uqc: "NOS", price: [6, 180], qty: [500, 20000] },
      { h: "3926", rate: 18, uqc: "NOS", price: [4, 120], qty: [1000, 30000] },
      { h: "3916", rate: 18, uqc: "KGS", price: [140, 260], qty: [200, 3000] },
    ], 40),
    suppliers: [
      { cores: ["Polymers", "Petrochem Traders", "Plastics"], suffix: ["Pvt Ltd", "LLP"], state: "24", n: 4, rate: 18, size: [200000, 1600000], perMonth: 9 },
      { cores: ["Masterbatches", "Colours", "Additives"], suffix: ["Pvt Ltd", ""], state: "27", n: 2, rate: 18, size: [40000, 240000], perMonth: 4 },
      { cores: ["Packaging", "Corrugators"], suffix: ["Industries", "Pvt Ltd"], state: "24", n: 2, rate: 18, size: [30000, 180000], perMonth: 4 },
    ],
    expenses: { rent: 120000, salaries: 520000, staff: 22, freight: true, ca: 14000 },
  },
  {
    slug: "codecraft-infosystems", buyRatio: 0.12,
    name: "Codecraft Infosystems Pvt Ltd",
    kind: "Services", what: "Software development and IT support", city: "Gandhinagar", type: "C",
    aatoCr: 4.1, minHsn: 4, invPrefix: "CCI",
    invoicesPerMonth: 16, lines: [1, 2], b2cShare: 0, buyers: 11,
    buyerCores: ["Technologies", "Infotech", "Retail", "Logistics", "Healthcare", "Finserv"],
    buyerSuffix: ["Pvt Ltd", "Limited", "LLP"],
    contractors: 0,
    buyerStates: { "24": 0.55, "27": 0.25, "29": 0.1, "07": 0.1 },
    catalogue: ["998314", "998313", "998316"].map((hsn) => ({ hsn, desc: MASTER[hsn], rate: 18, uqc: "NA", price: [90000, 640000], qty: [1, 1] })),
    suppliers: [
      { cores: ["Cloud Services", "Data Centres", "Hosting"], suffix: ["Pvt Ltd"], state: "27", n: 2, rate: 18, size: [40000, 220000], perMonth: 2, ledger: "Cloud & Hosting Charges", group: "Indirect Expenses" },
      { cores: ["Computers", "Systems", "IT Solutions"], suffix: ["", "Pvt Ltd"], state: "24", n: 2, rate: 18, size: [60000, 420000], perMonth: 1, ledger: "Computers (Fixed Asset)", group: "Fixed Assets" },
      { cores: ["Consultants", "Staffing", "Tech Services"], suffix: ["LLP", "Pvt Ltd"], state: "24", n: 2, rate: 18, size: [80000, 300000], perMonth: 2, ledger: "Subcontracting Charges", group: "Direct Expenses" },
    ],
    expenses: { rent: 160000, salaries: 1850000, staff: 34, freight: false, ca: 20000 },
  },
  {
    slug: "annapurna-super-mart", buyRatio: 0.83,
    name: "Annapurna Super Mart",
    kind: "Retail", what: "Neighbourhood grocery and household store", city: "Anand", type: "P",
    aatoCr: 3.2, minHsn: 4, invPrefix: "ASM",
    invoicesPerMonth: 1500, lines: [2, 7], b2cShare: 0.985, buyers: 9,
    buyerCores: ["Caterers", "Hostel", "Canteen", "Restaurant"],
    buyerSuffix: ["", "& Services"],
    contractors: 0,
    buyerStates: { "24": 1 },
    catalogue: retailCatalogue([
      ["1905", 5, "PAC", [10, 95], [40, 600]], ["3401", 5, "NOS", [28, 120], [40, 400]], ["3306", 5, "NOS", [45, 160], [20, 200]],
      ["0405", 5, "KGS", [520, 690], [10, 90]], ["1507", 5, "LTR", [120, 175], [40, 400]], ["1701", 5, "KGS", [42, 52], [200, 1500]],
      ["0902", 5, "KGS", [380, 620], [10, 120]], ["2106", 5, "KGS", [180, 420], [20, 200]], ["3402", 18, "KGS", [95, 240], [40, 400]],
      ["1006", 5, "KGS", [48, 110], [300, 2500]], ["1101", 5, "KGS", [38, 56], [300, 2400]], ["3305", 5, "NOS", [60, 210], [20, 200]],
    ]),
    suppliers: [
      { cores: ["Distributors", "Wholesale", "Agencies", "Marketing"], suffix: ["", "& Co.", "Pvt Ltd"], state: "24", n: 8, rate: 5, size: [20000, 240000], perMonth: 14 },
      { cores: ["Home Care Distributors", "Agencies"], suffix: ["", "& Co."], state: "24", n: 2, rate: 18, size: [15000, 90000], perMonth: 3 },
    ],
    expenses: { rent: 65000, salaries: 210000, staff: 9, freight: false, ca: 6000 },
  },
];

// ─── Answer key ──────────────────────────────────────────────────────────────
const KEY = [];
function plant(client, month, area, what, detail, caughtBy) {
  KEY.push({ client: client.slug, month: key(month), area, what, ...detail, caughtBy });
}

// ─── Build one client ────────────────────────────────────────────────────────
function buildClient(c) {
  c.gstin = makeGstin(HOME, c.type, c.name[0]);
  // Buyers: traders spread across states, a few contractors and builders.
  const buyers = [];
  for (let i = 0; i < c.buyers; i++) {
    const st = weightedState(c.buyerStates);
    buyers.push(party(partyName(c.buyerCores, c.buyerSuffix), st));
  }
  for (let i = 0; i < c.contractors; i++) {
    const nm = partyName(["Infrastructure", "Constructions", "Builders & Developers", "Projects", "Infra Projects"], ["Pvt Ltd", "LLP", ""]);
    buyers.push(party(nm, "24"));
  }
  const ordered = shuffle(buyers); // order = how much they buy (skewed)

  const suppliers = [];
  for (const g of c.suppliers) {
    for (let i = 0; i < g.n; i++) {
      const p = party(partyName(g.cores, g.suffix), g.state);
      if (g.cityHint && chance(0.8)) p.city = g.cityHint;
      suppliers.push({ ...p, group: g, invFmt: pick(["slash", "dash", "plain", "fy", "prefix"]), seq: int(120, 4800) });
    }
  }
  const supByGroup = (g) => suppliers.filter((s) => s.group === g);

  const ledger = [];      // voucher register rows
  const gstr1 = {};       // month -> json
  const gstr2b = {};      // month -> rows
  for (const mo of MONTHS) gstr2b[key(mo)] = [];
  const bills = [];       // purchase bills for payment scheduling
  const sales = [];       // sales invoices for receipt scheduling

  const row = (r) => ledger.push({
    Date: tally(r.date), "Voucher Type": r.vt, "Ref No.": r.ref ?? "", Party: r.party ?? "", "Party GSTIN": r.gstin ?? "",
    Ledger: r.ledger, Group: r.group, Narration: r.narr ?? "",
    Debit: r.dr ? r.dr.toFixed(2) : "", Credit: r.cr ? r.cr.toFixed(2) : "",
    "Net Amount": (r.net ?? r.dr ?? r.cr ?? 0).toFixed(2),
    CGST: r.cgst ? r.cgst.toFixed(2) : "", SGST: r.sgst ? r.sgst.toFixed(2) : "", IGST: r.igst ? r.igst.toFixed(2) : "",
    "Total GST": (r.cgst || r.sgst || r.igst) ? ((r.cgst ?? 0) + (r.sgst ?? 0) + (r.igst ?? 0)).toFixed(2) : "",
    "Gross Total": (r.gross ?? r.net ?? r.dr ?? r.cr ?? 0).toFixed(2),
    _d: r.date,
  });

  const taxOf = (txval, rate, inter) => inter
    ? { igst: r2(txval * rate / 100), cgst: 0, sgst: 0 }
    : { igst: 0, cgst: r2(txval * rate / 200), sgst: r2(txval * rate / 200) };

  // Plants that change how sales are recorded.
  const cancelled = new Map(); // gstin -> { from: Date }
  const salesPlants = {};      // month key -> list of plants
  const addSalesPlant = (mo, p) => (salesPlants[key(mo)] ||= []).push(p);

  let invSeq = 0, cnSeq = 0, scale = 1;
  const festive = { 9: 1.12, 10: 1.22 };

  for (const mo of MONTHS) {
    const days = workdays(mo);
    const k = key(mo);
    scale = (festive[mo.m] ?? 1) * (0.9 + R() * 0.2);
    const n = Math.round(c.invoicesPerMonth * scale);
    const invs = [];
    for (let i = 0; i < n; i++) {
      const date = pick(days);
      const b2c = chance(c.b2cShare);
      const buyer = b2c ? null : skew(ordered);
      const k2 = int(c.lines[0], c.lines[1]);
      const lines = [];
      for (let j = 0; j < k2; j++) {
        const it = skew(c.catalogue, 1.4);
        const qty = it.uqc === "NA" ? 1 : int(it.qty[0], it.qty[1]);
        const price = r2(it.price[0] + R() * (it.price[1] - it.price[0]));
        lines.push({ ...it, qty, price, txval: r2(qty * price) });
      }
      invs.push({ date, buyer, lines, b2c });
    }
    invs.sort((a, b) => a.date - b.date);
    // Calibrate to the client's real size: monthly sales = turnover / 12, adjusted for season.
    const target = c.aatoCr * 1e7 / 12 * scale;
    const raw = invs.reduce((s, x) => s + x.lines.reduce((t, l) => t + l.txval, 0), 0);
    const f = target / raw;
    for (const x of invs) for (const l of x.lines) {
      if (l.uqc === "NA") { l.price = r2(l.price * f); l.txval = l.price; }
      else { l.qty = Math.max(1, Math.round(l.qty * f)); l.txval = r2(l.qty * l.price); }
    }

    const j = { gstin: c.gstin, fp: fp(mo), version: "GST3.2.2", hash: "hash", b2b: [], b2cs: [], cdnr: [], hsn: { hsn_b2b: [], hsn_b2c: [] } };
    const byCtin = new Map();
    const hsnAgg = new Map();
    const b2cs = new Map();
    const addHsn = (section, it, tax, sign = 1) => {
      const hk = `${section}|${it.hsn}|${it.uqc}|${it.rate}`;
      const h = hsnAgg.get(hk) || { section, hsn_sc: it.hsn, desc: it.desc, uqc: it.uqc, rt: it.rate, qty: 0, txval: 0, iamt: 0, camt: 0, samt: 0, csamt: 0 };
      h.qty += sign * it.qty; h.txval += sign * it.txval; h.iamt += sign * tax.igst; h.camt += sign * tax.cgst; h.samt += sign * tax.sgst;
      hsnAgg.set(hk, h);
    };

    // Daily retail takings are posted as one voucher per day.
    const dailyCash = new Map();

    for (const inv of invs) {
      const pos = inv.buyer ? inv.buyer.state : HOME;
      const inter = pos !== HOME;
      let txval = 0, tax = { igst: 0, cgst: 0, sgst: 0 };
      const byRate = new Map();
      for (const ln of inv.lines) {
        const t = taxOf(ln.txval, ln.rate, inter);
        ln.tax = t;
        txval += ln.txval; tax.igst += t.igst; tax.cgst += t.cgst; tax.sgst += t.sgst;
        const r = byRate.get(ln.rate) || { txval: 0, igst: 0, cgst: 0, sgst: 0 };
        r.txval += ln.txval; r.igst += t.igst; r.cgst += t.cgst; r.sgst += t.sgst;
        byRate.set(ln.rate, r);
      }
      const gross = Math.round(txval + tax.igst + tax.cgst + tax.sgst);

      if (inv.b2c) {
        for (const ln of inv.lines) addHsn("b2c", ln, ln.tax);
        for (const [rate, r] of byRate) {
          const bk = `${pos}|${rate}`;
          const a = b2cs.get(bk) || { sply_ty: inter ? "INTER" : "INTRA", pos, typ: "OE", rt: rate, txval: 0, iamt: 0, camt: 0, samt: 0, csamt: 0 };
          a.txval += r.txval; a.iamt += r.igst; a.camt += r.cgst; a.samt += r.sgst;
          b2cs.set(bk, a);
        }
        const dk = iso(inv.date);
        const d = dailyCash.get(dk) || { date: inv.date, txval: 0, cgst: 0, sgst: 0, gross: 0 };
        d.txval += txval; d.cgst += tax.cgst; d.sgst += tax.sgst; d.gross += gross;
        dailyCash.set(dk, d);
        continue;
      }

      invSeq++;
      const inum = `${c.invPrefix}/26-27/${pad(invSeq, 4)}`;
      const rec = { inum, idt: dmy(inv.date), val: gross, pos, rchrg: "N", inv_typ: "R",
        itms: [...byRate].map(([rt, r], ix) => ({ num: ix + 1, itm_det: inter
          ? { rt, txval: r2(r.txval), iamt: r2(r.igst), csamt: 0 }
          : { rt, txval: r2(r.txval), camt: r2(r.cgst), samt: r2(r.sgst), csamt: 0 } })) };
      for (const ln of inv.lines) addHsn("b2b", ln, ln.tax);
      inv.inum = inum; inv.rec = rec; inv.ctin = inv.buyer.gstin;
      const list = byCtin.get(inv.ctin) || [];
      list.push(rec); byCtin.set(inv.ctin, list);

      const rateLabel = byRate.size === 1 ? `@${[...byRate.keys()][0]}%` : "(Multi-rate)";
      row({ date: inv.date, vt: "Sales", ref: inum, party: inv.buyer.name, gstin: inv.buyer.gstin,
        ledger: `Sales ${rateLabel} ${inter ? "Interstate" : "Local"}`, group: "Sales Accounts",
        narr: `Sales to ${inv.buyer.name}, ${inv.buyer.city}`,
        cr: r2(txval), net: r2(txval), cgst: tax.cgst, sgst: tax.sgst, igst: tax.igst, gross });
      sales.push({ date: inv.date, party: inv.buyer, inum, gross });
    }

    for (const d of dailyCash.values()) {
      row({ date: d.date, vt: "Sales", ref: `CS/${iso(d.date).replace(/-/g, "")}`, party: "Cash Sales", ledger: "Counter Sales (B2C)", group: "Sales Accounts",
        narr: "Day's counter sales as per POS summary", cr: r2(d.txval), net: r2(d.txval), cgst: r2(d.cgst), sgst: r2(d.sgst), gross: Math.round(d.gross) });
    }

    // Credit notes (sales returns, expiry returns for pharma).
    const cnRange = c.creditNotes ?? (c.kind === "Trading" || c.kind === "Distributor" ? [1, 4] : [0, 1]);
    const cns = int(cnRange[0], cnRange[1]);
    const b2bInvs = invs.filter((x) => !x.b2c);
    for (let i = 0; i < cns && b2bInvs.length; i++) {
      const src = pick(b2bInvs);
      const ln = pick(src.lines);
      const frac = c.kind === "Distributor" && c.slug.includes("pharma") ? 0.1 + R() * 0.3 : 0.05 + R() * 0.25;
      const q = Math.max(1, Math.round(ln.qty * frac));
      const tx = r2(ln.txval * q / ln.qty);
      const inter = src.buyer.state !== HOME;
      const t = taxOf(tx, ln.rate, inter);
      cnSeq++;
      const date = addDays(src.date, int(2, 9)) > new Date(mo.y, mo.m, 0) ? new Date(mo.y, mo.m, 0) : addDays(src.date, int(2, 9));
      const nt = { ntty: "C", nt_num: `CN/26-27/${pad(cnSeq, 3)}`, nt_dt: dmy(date), val: Math.round(tx + t.igst + t.cgst + t.sgst), pos: src.buyer.state, rchrg: "N", inv_typ: "R",
        itms: [{ num: 1, itm_det: inter ? { rt: ln.rate, txval: tx, iamt: t.igst, csamt: 0 } : { rt: ln.rate, txval: tx, camt: t.cgst, samt: t.sgst, csamt: 0 } }] };
      const cl = j.cdnr.find((x) => x.ctin === src.buyer.gstin) || (j.cdnr.push({ ctin: src.buyer.gstin, nt: [] }), j.cdnr[j.cdnr.length - 1]);
      cl.nt.push(nt);
      addHsn("b2b", { ...ln, qty: q, txval: tx }, t, -1);
      row({ date, vt: "Credit Note", ref: nt.nt_num, party: src.buyer.name, gstin: src.buyer.gstin, ledger: c.slug.includes("pharma") ? "Sales Returns (Expiry)" : "Sales Returns", group: "Sales Accounts",
        narr: `${c.slug.includes("pharma") ? "Expiry/breakage return" : "Goods returned"} agst ${src.inum}`, dr: tx, net: tx, cgst: t.cgst, sgst: t.sgst, igst: t.igst, gross: nt.val });
    }

    // Assemble the GSTR-1 JSON.
    for (const [ctin, inv] of byCtin) j.b2b.push({ ctin, inv });
    j.b2cs = [...b2cs.values()].map((a) => ({ ...a, txval: r2(a.txval), iamt: r2(a.iamt), camt: r2(a.camt), samt: r2(a.samt) }));
    let num = { b2b: 0, b2c: 0 };
    for (const h of [...hsnAgg.values()].sort((a, b) => a.hsn_sc.localeCompare(b.hsn_sc))) {
      const { section, ...rest } = h;
      const outRow = { num: ++num[section], ...rest, qty: rest.uqc === "NA" ? 0 : r2(rest.qty), txval: r2(rest.txval), iamt: r2(rest.iamt), camt: r2(rest.camt), samt: r2(rest.samt) };
      j.hsn[section === "b2b" ? "hsn_b2b" : "hsn_b2c"].push(outRow);
    }
    j.doc_issue = { doc_det: [{ doc_num: 1, docs: [{ num: 1, from: invSeq ? `${c.invPrefix}/26-27/${pad(invSeq - b2bInvs.length + 1, 4)}` : "", to: invSeq ? `${c.invPrefix}/26-27/${pad(invSeq, 4)}` : "", totnum: b2bInvs.length, cancel: 0, net_issue: b2bInvs.length }] }] };
    gstr1[k] = { json: j, invs: b2bInvs };

    // ── Purchases ──────────────────────────────────────────────────────────
    const rawBills = [];
    for (const g of c.suppliers) {
      const pool = supByGroup(g);
      const count = Math.round(g.perMonth * scale);
      for (let i = 0; i < count; i++) {
        const s = skew(pool, 1.3);
        rawBills.push({ g, s, date: pick(days), txval: g.size[0] + R() * (g.size[1] - g.size[0]) });
      }
    }
    // Purchases sized against sales: traders buy most of what they sell, service firms little.
    const pTarget = target * c.buyRatio;
    const pf = pTarget / rawBills.reduce((s, x) => s + x.txval, 0);
    rawBills.sort((a, b) => a.date - b.date);
    for (const x of rawBills) {
      const txval = r2(x.txval * pf);
      const inter = x.s.state !== HOME;
      const t = taxOf(txval, x.g.rate, inter);
      x.s.seq += int(1, 40);
      bills.push(makeBill(c, x.s, x.g, x.date, supplierInvoiceNo(x.s, x.date), txval, t, inter, mo));
    }
    // Recurring GST-bearing expense bills (booked as purchase vouchers).
    if (c.expenses.rent) {
      const landlord = c.landlord ||= party(`${pick(SURNAME)} ${pick(["Estates", "Properties", "Realty"])}`, HOME);
      const t = taxOf(c.expenses.rent, 18, false);
      bills.push(makeBill(c, { ...landlord, invFmt: "plain", seq: 0 }, { rate: 18, ledger: "Rent", group: "Indirect Expenses" }, new Date(mo.y, mo.m - 1, 1), `R-${pad(mo.m)}/26`, c.expenses.rent, t, false, mo));
    }
    if (c.expenses.freight) {
      const gta = c.gta ||= party(`${pick(DEVOTIONAL)} ${pick(["Roadlines", "Transport Co.", "Logistics", "Carriers"])}`, HOME);
      const fr = r2(c.invoicesPerMonth * (180 + R() * 120));
      const t = taxOf(fr, 18, false);
      bills.push(makeBill(c, { ...gta, invFmt: "plain", seq: 0 }, { rate: 18, ledger: "Freight Outward", group: "Indirect Expenses" }, new Date(mo.y, mo.m, 0), `GTA/${int(1000, 9999)}`, fr, t, false, mo));
    }
    {
      const t = taxOf(c.expenses.ca, 18, false);
      const firm = { name: FIRM.name, state: HOME, city: FIRM.city, gstin: FIRM.gstin };
      bills.push(makeBill(c, { ...firm, invFmt: "plain", seq: 0 }, { rate: 18, ledger: "Accounting & Professional Fees", group: "Indirect Expenses" }, new Date(mo.y, mo.m, 0), `KDA/26-27/${c.invPrefix}-${pad(mo.m)}`, c.expenses.ca, t, false, mo));
    }

    // Non-GST monthly costs: salaries, electricity, bank charges.
    const lastDay = new Date(mo.y, mo.m, 0);
    const sal = r2(c.expenses.salaries * (0.97 + R() * 0.06));
    row({ date: addDays(lastDay, 0), vt: "Payment", ledger: "Salaries & Wages", group: "Indirect Expenses", narr: `Salary for ${MON[mo.m - 1]}-26, ${c.expenses.staff} employees, via bank transfer`, dr: sal, net: sal });
    const elec = r2((c.kind === "Manufacturer" ? 260000 : 18000) * (0.85 + R() * 0.3));
    row({ date: pick(days), vt: "Payment", ref: `ELEC-${pad(mo.m)}`, ledger: "Electricity Charges", group: "Indirect Expenses", narr: `Electricity bill for ${MON[mo.m - 1]}-26`, dr: elec, net: elec });
    const bc = r2(350 + R() * 2400);
    row({ date: lastDay, vt: "Journal", ledger: "Bank Charges", group: "Indirect Expenses", narr: "Bank charges and NEFT/RTGS fees as per statement", dr: bc, net: bc });
  }

  // ── Payments to suppliers and receipts from buyers ───────────────────────
  for (const b of bills) {
    const pay = addDays(b.date, int(20, 62));
    if (pay > END) continue;
    const amt = b.gross;
    row({ date: pay, vt: "Payment", ref: b.ref, party: b.supplier.name, ledger: "HDFC Bank CA A/c", group: "Bank Accounts",
      narr: `NEFT to ${b.supplier.name} agst bill ${b.ref}, UTR HDFCN${int(10000000, 99999999)}${int(1000, 9999)}`, cr: amt, net: amt });
    b.paidOn = pay;
  }
  for (const s of sales) {
    const rec = addDays(s.date, int(15, 75));
    if (rec > END) continue;
    row({ date: rec, vt: "Receipt", ref: s.inum, party: s.party.name, ledger: "HDFC Bank CA A/c", group: "Bank Accounts",
      narr: `Received from ${s.party.name} agst ${s.inum}`, dr: s.gross, net: s.gross });
  }

  return { buyers, suppliers, ledger, gstr1, gstr2b, bills, cancelled, salesPlants, row, taxOf };
}

function supplierInvoiceNo(s, date) {
  const n = s.seq;
  switch (s.invFmt) {
    case "slash": return `${s.name.split(" ")[0].slice(0, 3).toUpperCase()}/${n}/26-27`;
    case "dash": return `INV-${n}`;
    case "fy": return `GJ/2627/${pad(n, 5)}`;
    case "prefix": return `TI/${pad(n, 4)}`;
    default: return String(n);
  }
}

// A purchase bill: books row now, 2B row when the supplier files.
function makeBill(c, s, g, date, ref, txval, t, inter, mo) {
  const gross = Math.round(txval + t.igst + t.cgst + t.sgst);
  return { client: c, supplier: s, group: g, date, ref, txval, tax: t, inter, gross, month: mo,
    ledger: g.ledger ?? `Purchase @${g.rate}% ${inter ? "Interstate" : "Local"}`, ledgerGroup: g.group ?? "Purchase Accounts",
    inBooks: true, in2B: true, filedLag: 0, itcavl: "Y", rsn: "", bookedName: s.name, twoBName: s.name, rate: g.rate };
}

// ─── Plant the problems ──────────────────────────────────────────────────────
const M = Object.fromEntries(MONTHS.map((mo) => [mo.m, mo]));
const monthOf = (d) => M[d.getMonth() + 1];

function plantClient(c, b) {
  const bySupplierMonth = (pred) => b.bills.filter((x) => x.supplier.group && pred(x));

  if (c.slug === "shree-umiya-hardware") {
    // Two regular buyers whose registration was cancelled mid-year. Staff keep billing them as B2B.
    const regulars = b.buyers.filter((x) => x.state === HOME).slice(0, 40);
    const [a, z] = [regulars[7], regulars[19]];
    b.cancelled.set(a.gstin, { from: new Date(2026, 7, 14), name: a.name });
    b.cancelled.set(z.gstin, { from: new Date(2026, 8, 30), name: z.name });
    for (const [mk, g1] of Object.entries(b.gstr1)) forceInvoices(c, b, g1, a, mk >= "2026-08" ? (mk === "2026-08" ? 2 : 3) : 0, new Date(2026, 7, 14));
    for (const [mk, g1] of Object.entries(b.gstr1)) forceInvoices(c, b, g1, z, mk === "2026-10" ? 2 : 0, new Date(2026, 8, 30));
    // GSTIN typed wrong on one June invoice.
    typoInvoice(c, b, "2026-06");
    // An HSN problem in every month from June: the staff complaint was "happens every time".
    hsnProblem(c, b, "2026-06", "short");
    hsnProblem(c, b, "2026-07", "unknown");
    hsnProblem(c, b, "2026-08", "unknown");
    hsnProblem(c, b, "2026-09", "short");
    hsnProblem(c, b, "2026-10", "unknown");
    hsnProblem(c, b, "2026-10", "short");
    // Rajasthan buyer billed CGST + SGST in September.
    wrongTaxType(c, b, "2026-09");

    lateFiler(c, b, "Brass");
    notFiled(c, b, "2026-07", 2);
    unbooked(c, b, "2026-08", "Goods received note pending, bill not entered");
    duplicatePayment(c, b, "2026-09");
  }
  if (c.slug === "navkar-electricals") {
    const a = b.buyers.filter((x) => x.state === HOME)[11];
    b.cancelled.set(a.gstin, { from: new Date(2026, 6, 1), name: a.name });
    for (const [mk, g1] of Object.entries(b.gstr1)) forceInvoices(c, b, g1, a, mk >= "2026-07" ? 1 : 0, new Date(2026, 6, 1));
    hsnProblem(c, b, "2026-08", "short");
    notFiled(c, b, "2026-09", 1);
  }
  if (c.slug === "medilink-pharma") {
    typoInvoice(c, b, "2026-09");
    unbooked(c, b, "2026-10", "Supplier billed a consignment the client says it never received");
    lateFiler(c, b, "Laboratories");
  }
  if (c.slug === "vrundavan-synthetics") {
    notFiled(c, b, "2026-08", 2);
    doubleBooked(c, b, "2026-06");
  }
  if (c.slug === "precitech-auto") {
    lateFiler(c, b, "Castings");
    hotelOtherState(c, b, "2026-07", "27", "Pune");
    duplicatePayment(c, b, "2026-10");
  }
  if (c.slug === "polyform-moulders") {
    notFiled(c, b, "2026-09", 1);
  }
  if (c.slug === "codecraft-infosystems") {
    unbooked(c, b, "2026-09", "Cloud invoice emailed to a former employee, never booked");
    hotelOtherState(c, b, "2026-09", "29", "Bengaluru");
    blockedCredit(c, b, "2026-08", "Outdoor catering for staff Diwali lunch", "17(5)(b)");
    blockedCredit(c, b, "2026-10", "Club membership for directors", "17(5)(b)");
  }
  if (c.slug === "annapurna-super-mart") {
    notFiled(c, b, "2026-07", 1);
  }
}

// Make sure a cancelled buyer has N invoices after the cancellation date in this month.
function forceInvoices(c, b, g1, buyer, n, from) {
  if (!n) return;
  const mk = g1.json.fp.slice(2) + "-" + g1.json.fp.slice(0, 2);
  const candidates = g1.invs.filter((x) => x.date >= from && x.buyer.state === HOME && x.buyer !== buyer && x.buyer.gstin && !b.cancelled.has(x.buyer.gstin));
  for (let i = 0; i < n && candidates.length; i++) {
    const inv = candidates.splice(int(0, candidates.length - 1), 1)[0];
    moveInvoice(c, b, g1, inv, buyer);
  }
}
// Every invoice or credit note to a cancelled buyer on or after the cancellation
// date is a problem, whether we moved it there or the buyer kept ordering.
function recordCancelled(c, b) {
  const p = (d) => { const [dd, mm, yy] = d.split("-"); return new Date(+yy, +mm - 1, +dd); };
  for (const g1 of Object.values(b.gstr1)) {
    const j = g1.json;
    for (const party of j.b2b) {
      const cx = b.cancelled.get(party.ctin);
      if (!cx) continue;
      for (const inv of party.inv) {
        if (p(inv.idt) < cx.from) continue;
        plant(c, monthOf(p(inv.idt)), "GSTR-1", "B2B invoice to a cancelled buyer GSTIN",
          { invoice: inv.inum, date: inv.idt, buyer: cx.name, gstin: party.ctin, cancelledFrom: dmy(cx.from), taxable: r2(inv.itms.reduce((s, it) => s + it.itm_det.txval, 0)),
            effect: "Portal drops the invoice on upload; the B2B total no longer matches the books" },
          "gstr1-check (buyer GSTIN status list)");
      }
    }
    for (const party of j.cdnr) {
      const cx = b.cancelled.get(party.ctin);
      if (!cx) continue;
      for (const nt of party.nt) {
        if (p(nt.nt_dt) < cx.from) continue;
        plant(c, monthOf(p(nt.nt_dt)), "GSTR-1", "Credit note to a cancelled buyer GSTIN",
          { invoice: nt.nt_num, date: nt.nt_dt, buyer: cx.name, gstin: party.ctin, cancelledFrom: dmy(cx.from), effect: "Portal drops the note on upload" },
          "gstr1-check (buyer GSTIN status list)");
      }
    }
  }
}
function moveInvoice(c, b, g1, inv, buyer) {
  const j = g1.json;
  const old = j.b2b.find((x) => x.ctin === inv.ctin);
  old.inv = old.inv.filter((r) => r !== inv.rec);
  if (!old.inv.length) j.b2b = j.b2b.filter((x) => x !== old);
  let tgt = j.b2b.find((x) => x.ctin === buyer.gstin);
  if (!tgt) { tgt = { ctin: buyer.gstin, inv: [] }; j.b2b.push(tgt); }
  tgt.inv.push(inv.rec);
  inv.ctin = buyer.gstin; inv.buyer = buyer;
  const lr = b.ledger.find((r) => r["Ref No."] === inv.inum && r["Voucher Type"] === "Sales");
  lr.Party = buyer.name; lr["Party GSTIN"] = buyer.gstin; lr.Narration = `Sales to ${buyer.name}, ${buyer.city}`;
  for (const r of b.ledger) if (r["Ref No."] === inv.inum && r["Voucher Type"] === "Receipt") { r.Party = buyer.name; r.Narration = `Received from ${buyer.name} agst ${inv.inum}`; }
}
function typoInvoice(c, b, mk) {
  const g1 = b.gstr1[mk];
  const inv = pick(g1.invs.filter((x) => x.buyer.state === HOME && !b.cancelled.has(x.ctin)));
  const bad = typo(inv.ctin);
  const j = g1.json;
  const old = j.b2b.find((x) => x.ctin === inv.ctin);
  old.inv = old.inv.filter((r) => r !== inv.rec);
  if (!old.inv.length) j.b2b = j.b2b.filter((x) => x !== old);
  j.b2b.push({ ctin: bad, inv: [inv.rec] });
  const lr = b.ledger.find((r) => r["Ref No."] === inv.inum && r["Voucher Type"] === "Sales");
  lr["Party GSTIN"] = bad;
  plant(c, monthOf(inv.date), "GSTR-1", "Buyer GSTIN typed wrong",
    { invoice: inv.inum, buyer: inv.buyer.name, typed: bad, correct: inv.ctin, taxable: r2(inv.rec.itms.reduce((s, it) => s + it.itm_det.txval, 0)),
      effect: "Check digit fails; the portal rejects this invoice" }, "gstr1-check");
}
function hsnProblem(c, b, mk, kind) {
  const j = b.gstr1[mk].json;
  const rows = j.hsn.hsn_b2b.filter((r) => r.hsn_sc.length === 8 && !r._planted);
  const r = pick(rows.slice(0, Math.max(1, rows.length)));
  const before = r.hsn_sc;
  r.hsn_sc = kind === "short" ? before.slice(0, 4) : notInMaster(before);
  r._planted = true;
  plant(c, M[+mk.slice(5)], "GSTR-1", kind === "short" ? "HSN code too short for turnover" : "HSN code not in the official list",
    { hsnLine: r.num, typed: r.hsn_sc, shouldBe: before, description: r.desc, taxable: r2(r.txval),
      effect: kind === "short" ? `Turnover above ₹5 crore needs at least ${c.minHsn} digits` : "Looks valid, but the portal does not recognise it" }, "gstr1-check");
}
function wrongTaxType(c, b, mk) {
  const g1 = b.gstr1[mk];
  const inv = pick(g1.invs.filter((x) => x.buyer.state !== HOME && x.rec.itms.every((it) => it.itm_det.iamt)));
  if (!inv) return;
  for (const it of inv.rec.itms) {
    const d = it.itm_det;
    d.camt = r2(d.iamt / 2); d.samt = r2(d.iamt / 2); delete d.iamt;
  }
  const lr = b.ledger.find((r) => r["Ref No."] === inv.inum && r["Voucher Type"] === "Sales");
  lr.CGST = (+lr.IGST / 2).toFixed(2); lr.SGST = (+lr.IGST / 2).toFixed(2); lr.IGST = ""; lr.Ledger = lr.Ledger.replace("Interstate", "Local");
  plant(c, monthOf(inv.date), "GSTR-1", "Out-of-state buyer charged CGST + SGST",
    { invoice: inv.inum, buyer: inv.buyer.name, state: STATE_NAME[inv.buyer.state], effect: "Should be IGST; tax paid under the wrong head" }, "gstr1-check");
}

// 2B and books plants.
function lateFiler(c, b, word) {
  const sup = b.suppliers.find((s) => s.name.includes(word)) || b.suppliers[0];
  for (const x of b.bills.filter((x) => x.supplier === sup)) x.filedLag = 1;
  plant(c, MONTHS[0], "ITC", "Supplier files GSTR-1 a month late, every month",
    { supplier: sup.name, gstin: sup.gstin, effect: "Invoices show in the next month's 2B. Credit is delayed, not lost. Do not reject in IMS." },
    "itc-investigation (expected-later finding, needs 2+ months of history)");
}
function notFiled(c, b, mk, n) {
  const pool = b.bills.filter((x) => key(x.month) === mk && x.supplier.group?.perMonth && x.filedLag === 0);
  for (let i = 0; i < n && pool.length; i++) {
    const x = pool.splice(int(0, pool.length - 1), 1)[0];
    x.in2B = false;
    plant(c, x.month, "ITC", "Bill booked, supplier never filed",
      { supplier: x.supplier.name, gstin: x.supplier.gstin, invoice: x.ref, taxable: r2(x.txval), itc: r2(x.tax.igst + x.tax.cgst + x.tax.sgst),
        effect: "Credit not in 2B; claiming it invites a notice" }, "itc-investigation (not filed)");
  }
}
function unbooked(c, b, mk, why) {
  const x = pick(b.bills.filter((x) => key(x.month) === mk && x.supplier.group?.perMonth));
  x.inBooks = false;
  plant(c, x.month, "ITC", "Invoice in 2B, not in books",
    { supplier: x.supplier.name, invoice: x.ref, taxable: r2(x.txval), why,
      effect: "Either an expense missing from the books or an invoice that is not the client's. Decide in IMS." }, "itc-investigation (in 2B, not booked)");
}
function duplicatePayment(c, b, mk) {
  const x = pick(b.bills.filter((x) => x.paidOn && key(monthOf(x.paidOn) ?? MONTHS[0]) === mk && x.supplier.group?.perMonth));
  if (!x) return;
  const again = addDays(x.paidOn, int(9, 16));
  if (again > END) return;
  b.row({ date: again, vt: "Payment", ref: x.ref, party: x.supplier.name, ledger: "HDFC Bank CA A/c", group: "Bank Accounts",
    narr: `NEFT to ${x.supplier.name} agst bill ${x.ref}, UTR HDFCN${int(10000000, 99999999)}${int(1000, 9999)}`, cr: x.gross, net: x.gross });
  plant(c, monthOf(again), "Payments", "Same bill paid twice",
    { supplier: x.supplier.name, bill: x.ref, amount: x.gross, firstPaid: dmy(x.paidOn), paidAgain: dmy(again) }, "duplicate-payment");
}
function doubleBooked(c, b, mk) {
  const x = pick(b.bills.filter((x) => key(x.month) === mk && x.supplier.group?.perMonth));
  x.bookedTwice = true;
  plant(c, x.month, "ITC", "Same purchase bill entered twice in books",
    { supplier: x.supplier.name, invoice: x.ref, taxable: r2(x.txval), effect: "Credit claimed twice in books; 2B has it once" },
    "itc-investigation (books total above 2B) — not named bill by bill today");
}
function hotelOtherState(c, b, mk, state, city) {
  const hotel = party(`${pick(["The Grand", "Hotel", "Residency"])} ${pick(["Regency", "Palace", "Inn", "Suites"])} ${city}`, state);
  const date = pick(workdays(M[+mk.slice(5)]));
  const txval = r2(18000 + R() * 26000);
  const t = { igst: 0, cgst: r2(txval * 0.09), sgst: r2(txval * 0.09) }; // charged in the hotel's state
  const bill = makeBill(c, { ...hotel, invFmt: "plain", seq: 0 }, { rate: 18, ledger: "Travelling & Conveyance", group: "Indirect Expenses" }, date, `HTL/${int(10000, 99999)}`, txval, t, false, M[+mk.slice(5)]);
  bill.itcavl = "N"; bill.rsn = "P";
  b.bills.push(bill);
  plant(c, bill.month, "ITC", "Hotel bill from another state: credit not available",
    { supplier: hotel.name, invoice: bill.ref, taxable: txval, itc: r2(t.cgst + t.sgst), effect: "Place of supply is the hotel's state, so 2B marks it ineligible. Reverse if claimed." },
    "itc-investigation (ineligible in 2B)");
}
function blockedCredit(c, b, mk, what, section) {
  const vendor = party(`${pick(DEVOTIONAL)} ${pick(["Caterers", "Banquets", "Club & Resort"])}`, HOME);
  const date = pick(workdays(M[+mk.slice(5)]));
  const txval = r2(30000 + R() * 60000);
  const t = { igst: 0, cgst: r2(txval * 0.09), sgst: r2(txval * 0.09) };
  const bill = makeBill(c, { ...vendor, invFmt: "plain", seq: 0 }, { rate: 18, ledger: "Staff Welfare", group: "Indirect Expenses" }, date, `${int(100, 999)}/26-27`, txval, t, false, M[+mk.slice(5)]);
  b.bills.push(bill);
  plant(c, bill.month, "ITC", `Blocked credit booked as input: ${what}`,
    { supplier: vendor.name, invoice: bill.ref, taxable: txval, itc: r2(t.cgst + t.sgst), section,
      effect: "2B shows it as available, but the law blocks it. Only a CA's review catches it." }, "not yet (roadmap: 17(5) review)");
}
function nameMismatch(c, b) {
  const sup = b.suppliers.find((s) => s.group.perMonth && s.name.includes("Packaging")) || b.suppliers.find((s) => s.group.perMonth);
  const short = sup.name.replace(/\s+(Industries|Pvt Ltd|LLP)$/, "");
  for (const x of b.bills.filter((x) => x.supplier === sup)) x.bookedName = short;
  plant(c, MONTHS[0], "ITC", "Supplier ledger name differs from the GST trade name",
    { books: short, gstPortal: sup.name, effect: "Matching by name fails; matching by GSTIN and invoice number still works" }, "itc-investigation (name mismatch)");
}

// ─── Write books and 2B rows for the bills ───────────────────────────────────
function finishBills(c, b) {
  for (const x of b.bills) {
    if (x.inBooks) {
      const times = x.bookedTwice ? 2 : 1;
      for (let i = 0; i < times; i++) {
        const d = i ? addDays(x.date, int(3, 8)) : x.date;
        b.row({ date: d, vt: "Purchase", ref: x.ref, party: x.bookedName, gstin: x.supplier.gstin, ledger: x.ledger, group: x.ledgerGroup,
          narr: `Bill ${x.ref} dt ${dmy(x.date)} from ${x.bookedName}, ${x.supplier.city}`,
          dr: r2(x.txval), net: r2(x.txval), cgst: x.tax.cgst, sgst: x.tax.sgst, igst: x.tax.igst, gross: x.gross });
      }
    }
    if (!x.in2B) continue;
    const mIdx = MONTHS.findIndex((m) => key(m) === key(x.month)) + x.filedLag;
    if (mIdx >= MONTHS.length) continue; // files after October: not in any 2B here
    const shownIn = MONTHS[mIdx];
    const due = new Date(x.month.y, x.month.m, 11);
    // On time: by the 11th. Late: after the 2B cut-off (13th), so the bill lands in the next month's 2B.
    const filed = x.filedLag ? addDays(due, int(6, 14)) : addDays(due, -int(0, 4));
    b.gstr2b[key(shownIn)].push({
      "Supplier GSTIN": x.supplier.gstin, "Supplier Name": x.twoBName, "Invoice No": x.ref, "Invoice Type": "Regular",
      "Invoice Date": dmy(x.date), "Invoice Value": x.gross.toFixed(2), "Place of Supply": x.supplier.state === "24" || !x.inter ? (x.rsn === "P" ? x.supplier.state : "24") : "24",
      "Reverse Charge": "N", "Taxable Value": r2(x.txval).toFixed(2), IGST: x.tax.igst.toFixed(2), CGST: x.tax.cgst.toFixed(2), SGST: x.tax.sgst.toFixed(2), Cess: "0.00",
      "Supplier Filing Period": fp(x.month), "Supplier Filing Date": dmy(filed), "ITC Eligible": x.itcavl === "Y" ? "Yes" : "No", "ITC Reason": x.rsn === "P" ? "POS and supplier state are same but recipient state is different" : "",
    });
  }
}

// ─── Output ──────────────────────────────────────────────────────────────────
const csvCell = (v) => { const s = String(v ?? ""); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
const toCsv = (rows) => { if (!rows.length) return ""; const h = Object.keys(rows[0]).filter((k) => !k.startsWith("_")); return [h.join(","), ...rows.map((r) => h.map((k) => csvCell(r[k])).join(","))].join("\n") + "\n"; };
function clean(j) { return JSON.parse(JSON.stringify(j, (k, v) => (k.startsWith("_") ? undefined : v))); }

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
const summary = [];
for (const c of CLIENTS) {
  const b = buildClient(c);
  plantClient(c, b);
  recordCancelled(c, b);
  finishBills(c, b);
  const dir = join(OUT, c.slug);
  mkdirSync(join(dir, "gstr1"), { recursive: true });
  mkdirSync(join(dir, "gstr2b"), { recursive: true });
  b.ledger.sort((x, y) => x._d - y._d);
  writeFileSync(join(dir, "ledger-apr-oct-2026.csv"), toCsv(b.ledger));
  for (const [mk, g1] of Object.entries(b.gstr1)) writeFileSync(join(dir, "gstr1", `${mk}.json`), JSON.stringify(clean(g1.json)));
  for (const [mk, rows] of Object.entries(b.gstr2b)) {
    rows.sort((x, y) => x["Supplier Name"].localeCompare(y["Supplier Name"]));
    writeFileSync(join(dir, "gstr2b", `${mk}.csv`), toCsv(rows));
  }
  // What the portal's "Search Taxpayer" would show for each buyer, for the checker's status list.
  writeFileSync(join(dir, "buyer-gstin-status.csv"), toCsv([...new Map(b.buyers.map((x) => [x.gstin, x])).values()].map((x) => ({
    GSTIN: x.gstin, "Legal Name": x.name, State: STATE_NAME[x.state], Status: b.cancelled.has(x.gstin) ? "Cancelled" : "Active",
    "Effective Date of Cancellation": b.cancelled.has(x.gstin) ? dmy(b.cancelled.get(x.gstin).from) : "",
  }))));
  const salesCount = b.ledger.filter((r) => r["Voucher Type"] === "Sales").length;
  const purchCount = b.ledger.filter((r) => r["Voucher Type"] === "Purchase").length;
  const turnover = b.ledger.filter((r) => r["Voucher Type"] === "Sales").reduce((s, r) => s + +r["Net Amount"], 0);
  const hsnLines = Object.values(b.gstr1).reduce((s, g) => s + g.json.hsn.hsn_b2b.length + g.json.hsn.hsn_b2c.length, 0);
  summary.push({ slug: c.slug, name: c.name, gstin: c.gstin, kind: c.kind, what: c.what, city: c.city, aatoCr: c.aatoCr,
    buyers: b.buyers.length, suppliers: b.suppliers.length, ledgerRows: b.ledger.length, salesVouchers: salesCount, purchaseVouchers: purchCount,
    hsnLinesFiled: hsnLines, salesApr_OctRs: Math.round(turnover), planted: KEY.filter((k) => k.client === c.slug).length });
}
writeFileSync(join(OUT, "firm.json"), JSON.stringify({ firm: FIRM, period: "April to October 2026", clients: summary }, null, 2));
writeFileSync(join(OUT, "answer-key.json"), JSON.stringify(KEY, null, 2));
console.table(summary.map(({ slug, ledgerRows, salesVouchers, purchaseVouchers, hsnLinesFiled, salesApr_OctRs, planted }) => ({ slug, ledgerRows, salesVouchers, purchaseVouchers, hsnLinesFiled, salesCr: (salesApr_OctRs / 1e7).toFixed(2), planted })));
console.log(`answer key: ${KEY.length} planted issues`);
