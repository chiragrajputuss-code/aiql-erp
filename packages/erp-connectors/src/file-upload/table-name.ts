import { createHash } from "node:crypto";

/**
 * Table names for uploaded files.
 *
 * PostgreSQL silently cuts identifiers at 63 characters. Two different uploads
 * whose names only differ after that point would land in the SAME table, and
 * because every create starts with DROP TABLE, the second upload would wipe
 * the first (this is how a client's GSTR-2B once replaced its ledger).
 *
 * Rule: a name that fits is kept exactly as it always was, so tables that
 * already exist keep their names. A name that would not fit is shortened and
 * ends with a hash of the full ids, so different uploads can never share one.
 */

/** Longest table name we generate: 63 minus room for "_date_idx" / "_acct_idx". */
export const MAX_TABLE_NAME = 54;
const LEGACY_ID_MAX = 40;
const HASH_LEN = 10;

function clean(id: string): string {
  return id.replace(/[^a-z0-9]/gi, "_").toLowerCase();
}

/** Sanitise an org/file id to safe PostgreSQL identifier characters. */
export function safeId(id: string): string {
  return clean(id).slice(0, LEGACY_ID_MAX);
}

/** Build a deterministic, collision-safe table name for an upload. */
export function buildTableName(orgId: string, fileId: string): string {
  const org = clean(orgId);
  const file = clean(fileId);
  const plain = `upload_${org}_${file}`;
  // Fits everywhere without being cut: keep the historical name unchanged.
  // (63 here, not MAX_TABLE_NAME: existing 58-character names must not change.)
  if (org.length <= LEGACY_ID_MAX && file.length <= LEGACY_ID_MAX && plain.length <= 63 - 5) {
    return plain;
  }
  const hash = createHash("sha256").update(`${orgId}\u0000${fileId}`).digest("hex").slice(0, HASH_LEN);
  const orgPart = org.slice(0, 25);
  const room = MAX_TABLE_NAME - "upload_".length - orgPart.length - 1 - 1 - HASH_LEN;
  const filePart = file.slice(0, Math.max(0, room)).replace(/_+$/, "");
  return filePart ? `upload_${orgPart}_${filePart}_${hash}` : `upload_${orgPart}_${hash}`;
}

/** Prefix shared by every upload table of one organisation. */
export function orgTablePrefix(orgId: string): string {
  return `upload_${clean(orgId).slice(0, 25)}_`;
}
