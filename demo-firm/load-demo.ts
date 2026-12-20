// Loads the demo CA firm into one AcctQAI account: each client becomes a book
// (its ledger as the GL upload) with its seven months of GSTR-2B attached to it,
// exactly the records a real upload produces. Re-running replaces, never duplicates.
//
//   DATABASE_URL=... npx tsx demo-firm/load-demo.ts --email demo@yourdomain --yes
//   DATABASE_URL=... npx tsx demo-firm/load-demo.ts --email demo@yourdomain --unload --yes
//   add --firm-name to also rename the account to the fictional firm (shown on reports)
//
// Without --yes it only prints what it would do and where.

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { prisma } from "../packages/db/src/index";
import {
  parseCsv, mapColumn, resolveRedundancy, validateMappings,
  createTempTable, createNativeTable, buildUploadSchema, getUploadEntityLists,
} from "../packages/erp-connectors/src/index";

const HERE = join(process.cwd(), "demo-firm");
const PREFIX = "demofirm_";
const args = process.argv.slice(2);
const arg = (k: string) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
const email = arg("--email");
const orgArg = arg("--org");
const go = args.includes("--yes");
const unload = args.includes("--unload");
const setFirmName = args.includes("--firm-name");
const EXPIRES = new Date("2027-03-31T23:59:59Z"); // past the 28 Feb 2027 verdict

function dbHost(): string {
  try { const u = new URL(process.env.DATABASE_URL ?? ""); return `${u.hostname}/${u.pathname.slice(1)}`; }
  catch { return "(DATABASE_URL not set)"; }
}

async function orgId(): Promise<string> {
  if (orgArg) return orgArg;
  if (!email) throw new Error("Pass --email <account email> or --org <orgId>.");
  const user = await prisma.user.findUnique({ where: { email }, select: { orgId: true } });
  if (!user) throw new Error(`No account with email ${email}. Sign up first, then run this.`);
  return user.orgId;
}

async function removeDemo(org: string) {
  const demos = await prisma.erpConnection.findMany({
    where: { orgId: org, id: { startsWith: PREFIX } },
    select: { id: true, uploadedFile: { select: { tableName: true } }, workspaceDocuments: { select: { tableName: true } } },
  });
  for (const c of demos) {
    const tables = [c.uploadedFile?.tableName, ...c.workspaceDocuments.map((d) => d.tableName)].filter(Boolean) as string[];
    for (const t of tables) await prisma.$executeRawUnsafe(`DROP TABLE IF EXISTS "${t}" CASCADE`);
    await prisma.erpConnection.delete({ where: { id: c.id } }).catch(() => {});
  }
  return demos.length;
}

async function loadClient(org: string, c: { slug: string; name: string }) {
  const dir = join(HERE, "data", c.slug);
  const connectionId = `${PREFIX}${org.slice(0, 16)}_${c.slug.replace(/-/g, "_")}`.slice(0, 60);

  await prisma.erpConnection.upsert({
    where:  { id: connectionId },
    update: { status: "ACTIVE", displayName: c.name },
    create: { id: connectionId, orgId: org, erpType: "FILE_UPLOAD", displayName: c.name, status: "ACTIVE", credentialsArn: "" },
  });

  // ── The ledger, through the same mapping path as a GL upload ──
  const ledgerPath = join(dir, "ledger-apr-oct-2026.csv");
  const buf = readFileSync(ledgerPath);
  const parsed = parseCsv(buf);
  const mappings = parsed.headers.map((h) => mapColumn(h, parsed.rows.slice(0, 30).map((r) => r[h])));
  const resolved = resolveRedundancy(mappings, "transaction");
  const v = validateMappings(resolved);
  if (!v.isValid) throw new Error(`${c.slug}: ledger mapping invalid: ${v.errors.join("; ")}`);
  const fileId = `${connectionId}_gl`;
  const tableName = await createTempTable(org, fileId, resolved, parsed.rows);
  const rawSchema = buildUploadSchema(tableName, resolved, parsed.rowCount);
  const entityLists = await getUploadEntityLists(tableName);
  await prisma.uploadedFile.upsert({
    where:  { connectionId },
    update: { tableName, rowCount: parsed.rowCount, columnMapping: JSON.stringify(resolved), expiresAt: EXPIRES,
              documentType: "GL", userConfirmedType: true, periodStart: new Date(2026, 3, 1), periodEnd: new Date(2026, 9, 31) },
    create: { connectionId, originalName: "ledger-apr-oct-2026.csv", mimeType: "text/csv", sizeBytes: buf.length, rowCount: parsed.rowCount,
              tableName, columnMapping: JSON.stringify(resolved), expiresAt: EXPIRES,
              documentType: "GL", userConfirmedType: true, periodStart: new Date(2026, 3, 1), periodEnd: new Date(2026, 9, 31) },
  });
  await prisma.erpConnection.update({
    where: { id: connectionId },
    data:  { schemaCacheJson: JSON.stringify(rawSchema), schemaCachedAt: new Date(), entityDictionaryJson: JSON.stringify(entityLists) },
  });

  // ── Each month's GSTR-2B, attached to this client's book ──
  await prisma.workspaceDocument.deleteMany({ where: { connectionId } });
  let docs = 0;
  const usedTables = new Set<string>([tableName]);
  for (const f of readdirSync(join(dir, "gstr2b")).sort()) {
    const [y, m] = f.replace(".csv", "").split("-").map(Number);
    const p = join(dir, "gstr2b", f);
    const b = readFileSync(p);
    const doc = parseCsv(b);
    if (!doc.rows.length) continue;
    const native = await createNativeTable(org, `${connectionId}_2b_${y}${String(m).padStart(2, "0")}`, doc.headers, doc.rows);
    // Each file must get its own table. If two ever share a name, the later one
    // silently replaces the earlier (this once turned a ledger into a GSTR-2B).
    if (usedTables.has(native.tableName)) {
      throw new Error(`Table name clash for ${c.name}: ${native.tableName}. Stop: the demo would be wrong.`);
    }
    usedTables.add(native.tableName);
    await prisma.workspaceDocument.create({
      data: {
        connectionId, documentType: "GSTR_2B", originalName: `GSTR-2B ${f.replace(".csv", "")}.csv`, mimeType: "text/csv",
        sizeBytes: statSync(p).size, rowCount: doc.rows.length, tableName: native.tableName,
        columnMapping: JSON.stringify(native.columns), expiresAt: EXPIRES, userConfirmedType: true,
        periodStart: new Date(y, m - 1, 1), periodEnd: new Date(y, m, 0),
      },
    });
    docs++;
  }
  return { connectionId, ledgerRows: parsed.rowCount, twoBMonths: docs };
}

async function main() {
  const firm = JSON.parse(readFileSync(join(HERE, "data/firm.json"), "utf8"));
  console.log(`Database: ${dbHost()}`);
  const org = await orgId();
  const orgRow = await prisma.organisation.findUnique({ where: { id: org }, select: { name: true } });
  console.log(`Account:  ${email ?? "-"}  org ${org} (${orgRow?.name ?? "?"})`);
  if (!go) {
    console.log(unload ? "Would remove all demo clients from this account." : `Would load ${firm.clients.length} clients: ${firm.clients.map((c: any) => c.name).join(", ")}`);
    if (setFirmName && !unload) console.log(`Would rename the account from "${orgRow?.name}" to "${firm.firm.name}".`);
    console.log("Nothing written. Add --yes to do it.");
    return;
  }
  if (setFirmName && !unload) {
    await prisma.organisation.update({ where: { id: org }, data: { name: firm.firm.name } });
    console.log(`Account renamed to ${firm.firm.name}.`);
  }
  const removed = await removeDemo(org);
  if (removed) console.log(`Removed ${removed} earlier demo clients.`);
  if (unload) return;
  for (const c of firm.clients) {
    const r = await loadClient(org, c);
    console.log(`  ${c.name.padEnd(38)} ledger ${String(r.ledgerRows).padStart(5)} rows, GSTR-2B ${r.twoBMonths} months`);
  }
  console.log("Done. Open Practice, pick a client, Run investigation (defaults to October 2026).");
}

main().catch((e) => { console.error(e.message ?? e); process.exitCode = 1; }).finally(() => prisma.$disconnect());
