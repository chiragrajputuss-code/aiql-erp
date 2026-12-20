import { NextRequest, NextResponse } from "next/server";
import { validateRequest } from "@/lib/auth";
import { prisma } from "@aiql/db";
import { ledgerMonths, formatMonthShort } from "@/lib/investigations/periods";

// GET /api/v1/investigations/clients
// Lists the org's client books — ACTIVE connections holding a GL upload —
// for the investigations page's client switcher. Deliberately lightweight
// (no per-connection date-range queries, unlike /api/internal/connections)
// since this only needs to populate a dropdown.
//
// runnableMonths lists every month the client's ledger covers, newest first,
// taken from the ledger's own periodStart/periodEnd. The page offers exactly
// these in its month picker and the run route refuses anything outside them.
// The first entry is the month a run defaults to when none is chosen. Empty
// when the ledger has no period dates, in which case the page sends no month
// and the run falls back to its own default.
export async function GET(_req: NextRequest) {
  const { user } = await validateRequest();
  if (!user) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const connections = await prisma.erpConnection.findMany({
    where: {
      orgId:  user.orgId,
      status: "ACTIVE",
      uploadedFile: { documentType: "GL" },
    },
    select: {
      id:           true,
      displayName:  true,
      uploadedFile: { select: { periodStart: true, periodEnd: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    clients: connections.map((c) => ({
      connectionId: c.id,
      displayName:  c.displayName,
      periodStart:  c.uploadedFile?.periodStart?.toISOString().slice(0, 10) ?? null,
      periodEnd:    c.uploadedFile?.periodEnd?.toISOString().slice(0, 10) ?? null,
      runnableMonths: ledgerMonths(c.uploadedFile?.periodStart, c.uploadedFile?.periodEnd).map((m) => ({
        year:  m.year,
        month: m.month,
        label: formatMonthShort(m),
      })),
    })),
  });
}
