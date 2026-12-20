// READ-ONLY. Shows what the investigation engine sees for one demo client and
// month, read from the database the same way the app reads it. Writes nothing.
//
// Run: npx tsx demo-firm/diagnose.ts --email <demo account email> [--client shree-umiya] [--month 2026-10]
// (DATABASE_URL must be set in the environment; do not paste it anywhere.)

import { prisma } from "../packages/db/src/index";
import {
  parseGlRows, filterPurchaseRows, sumAmount, parseGstr2B, reconcileGlGstr2B,
} from "../packages/doc-parsers/src/index";

const args = process.argv.slice(2);
const arg = (k: string, d: string) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const email = arg("--email", "");
const client = arg("--client", "shree-umiya");
const [y, m] = arg("--month", "2026-10").split("-").map(Number);

const kind = (v: unknown) => v === null ? "null" : v instanceof Date ? `Date(${v.toISOString()})` : `${typeof v}${typeof v === "object" ? `:${(v as object).constructor?.name}` : ""}(${String(v).slice(0, 30)})`;

async function main() {
  console.log(`TZ: ${Intl.DateTimeFormat().resolvedOptions().timeZone}  offset ${new Date().getTimezoneOffset()} min`);
  const user = await prisma.user.findUnique({ where: { email }, select: { orgId: true } });
  if (!user) throw new Error(`No account ${email}`);
  const conn = await prisma.erpConnection.findFirst({
    where: { orgId: user.orgId, id: { contains: client } },
    include: { uploadedFile: true, workspaceDocuments: true },
  });
  if (!conn?.uploadedFile) throw new Error(`No demo connection matching ${client}`);
  const uf = conn.uploadedFile;
  console.log(`\nConnection ${conn.id} (${conn.displayName}) status ${conn.status}`);
  console.log(`GL file: type ${uf.documentType}  rows ${uf.rowCount}  period ${uf.periodStart?.toISOString()} .. ${uf.periodEnd?.toISOString()}`);

  const raw = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(`SELECT * FROM "${uf.tableName}" ORDER BY ctid LIMIT 100000`);
  console.log(`GL table rows read: ${raw.length}`);
  console.log(`GL columns: ${Object.keys(raw[0] ?? {}).join(", ")}`);
  console.log(`First row value types:`);
  for (const [k, v] of Object.entries(raw[0] ?? {})) console.log(`   ${k.padEnd(18)} ${kind(v)}`);

  const vt = new Map<string, number>();
  for (const r of raw) vt.set(String(r["voucher_type"] ?? "(none)"), (vt.get(String(r["voucher_type"] ?? "(none)")) ?? 0) + 1);
  console.log(`Voucher types: ${[...vt].map(([k, n]) => `${k}=${n}`).join(", ")}`);

  const gl = parseGlRows(raw);
  const purchases = filterPurchaseRows(gl);
  const start = new Date(y, m - 1, 1), end = new Date(y, m, 0);
  const inMonth = purchases.filter((r) => r.transaction_date && r.transaction_date >= start && r.transaction_date <= end);
  const noDate = purchases.filter((r) => !r.transaction_date).length;
  console.log(`\nParsed GL: ${gl.length} rows, purchases ${purchases.length}, purchases with no date ${noDate}`);
  console.log(`Purchases in ${m}-${y}: ${inMonth.length}, total ₹${Math.round(sumAmount(inMonth)).toLocaleString("en-IN")}`);
  console.log(`Sample purchase: ${JSON.stringify({ ...inMonth[0] ?? purchases[0], _raw: undefined })}`);

  const docs = conn.workspaceDocuments.filter((d) => d.periodStart && nearestUtcDay(d.periodStart).getUTCFullYear() === y && nearestUtcDay(d.periodStart).getUTCMonth() === m - 1);
  console.log(`\n2B documents for ${m}-${y} on this connection: ${docs.length} (all docs: ${conn.workspaceDocuments.length})`);
  const doc = docs[0];
  if (!doc) return;
  const raw2b = await prisma.$queryRawUnsafe<Record<string, unknown>[]>(`SELECT * FROM "${doc.tableName}" ORDER BY ctid LIMIT 50000`);
  console.log(`2B rows: ${raw2b.length}  columns: ${Object.keys(raw2b[0] ?? {}).join(", ")}`);
  const twoB = parseGstr2B(raw2b);
  console.log(`Parsed 2B rows: ${twoB.length}, with invoice no: ${twoB.filter((r: any) => r.invoiceNumber || r.invoiceNo).length}`);
  console.log(`Sample 2B row: ${JSON.stringify(twoB[0])}`);

  const res = reconcileGlGstr2B(raw, twoB, conn.id, { periodStart: start, periodEnd: end } as any);
  console.log(`\nReconciliation gaps: ${res.gaps.length}`);
  for (const g of res.gaps.slice(0, 8)) console.log(`   ${g.code} ${g.severity} ${g.title}`);
}

main().catch((e) => { console.error(e.message); process.exitCode = 1; }).finally(() => prisma.$disconnect());

// Same rule as the app's context resolver: a stored bound means the day whose
// UTC midnight is nearest, whatever timezone wrote it.
function nearestUtcDay(d: Date): Date {
  return new Date(Math.round(d.getTime() / 86_400_000) * 86_400_000);
}
