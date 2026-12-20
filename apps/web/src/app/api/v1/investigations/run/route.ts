import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@aiql/db";
import { validateRequest } from "@/lib/auth";
import { runReport, getInvestigations, getDefaultProfile } from "@aiql/investigation-engine";
import { buildBusinessContext, AmbiguousItcSourceError } from "@/lib/investigations/context-resolver";
import { makeInvestigationLlmFn } from "@/lib/investigations/llm-fn";
import { persistRun } from "@/lib/investigations/persist";
import { ledgerMonths, formatMonthShort } from "@/lib/investigations/periods";

// year + month choose which month of the client's ledger to run. Both or
// neither: with neither, the resolver runs the ledger's latest month.
const bodySchema = z.object({
  connectionId: z.string().optional(), // which client book (GL connection) to investigate
  year:  z.number().int().min(2000).max(2100).optional(),
  month: z.number().int().min(1).max(12).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const { user } = await validateRequest();
    if (!user) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

    let raw: unknown = {};
    try { raw = await req.json(); } catch { /* no body — use defaults */ }

    // A body that is present but wrong is refused, not quietly replaced with
    // the defaults: asking for one month and getting a report for another
    // (the latest) is worse than an error.
    const parsed = bodySchema.safeParse(raw ?? {});
    if (!parsed.success) {
      return NextResponse.json({ error: "That month is not valid. Pick a month from the list and try again." }, { status: 400 });
    }
    const body = parsed.data;
    if ((body.year === undefined) !== (body.month === undefined)) {
      return NextResponse.json({ error: "Choose both a month and a year." }, { status: 400 });
    }

    // Never trust a client-supplied connectionId without checking ownership —
    // otherwise an org could run (and read back) another org's investigation.
    if (body.connectionId) {
      const owned = await prisma.erpConnection.findFirst({
        where:  { id: body.connectionId, orgId: user.orgId },
        select: {
          id: true,
          uploadedFile: { select: { documentType: true, periodStart: true, periodEnd: true } },
        },
      });
      if (!owned) {
        return NextResponse.json({ error: "Connection not found" }, { status: 404 });
      }

      // A chosen month must be one the ledger covers. Outside it there are no
      // ledger rows to check, and the run would come back looking clean.
      // Skipped when the ledger has no period dates (nothing to check against).
      if (body.year !== undefined && body.month !== undefined && owned.uploadedFile?.documentType === "GL") {
        const months = ledgerMonths(owned.uploadedFile.periodStart, owned.uploadedFile.periodEnd);
        const covered = months.some((m) => m.year === body.year && m.month === body.month);
        if (months.length > 0 && !covered) {
          const asked = formatMonthShort({ year: body.year, month: body.month });
          const first = formatMonthShort(months[months.length - 1]);
          const last  = formatMonthShort(months[0]);
          const range = first === last ? `only ${last}` : `${first} to ${last}`;
          return NextResponse.json(
            { error: `${asked} is outside this client's ledger, which covers ${range}.` },
            { status: 400 },
          );
        }
      }
    }

    const startedAt = new Date();

    // Resolve the immutable Business Context snapshot for this client book.
    const ctx = await buildBusinessContext({
      orgId:        user.orgId,
      connectionId: body.connectionId,
      year:         body.year,
      month:        body.month,
    });

    // Run the profile's investigations against the snapshot.
    const profile     = getDefaultProfile();
    const definitions = getInvestigations(profile.investigationIds);
    const report      = await runReport(definitions, ctx, { llmFn: makeInvestigationLlmFn() });

    // Persist (supersedes the prior CURRENT run for this period).
    const { runId } = await persistRun(ctx, report, "user", startedAt);

    return NextResponse.json({
      runId,
      connectionId:     ctx.connectionId,
      snapshotId:       ctx.snapshotId,
      period:           ctx.period.label,
      resolvedAt:       ctx.resolvedAt.toISOString(),
      isStale:          ctx.isStale,
      capabilities:     [...ctx.capabilities],
      healthScore:      report.healthScore,
      criticalCount:    report.criticalCount,
      warningCount:     report.warningCount,
      opportunityCount: report.opportunityCount,
      totalImpactRs:    report.totalImpactRs,
      outcomes:         report.outcomes,
    });
  } catch (err) {
    if (err instanceof AmbiguousItcSourceError) {
      // Not a server failure — a data-ambiguity condition the user can act
      // on (archive the stale connection). 409 = the request conflicts with
      // the current state of the org's uploaded data.
      return NextResponse.json({ error: err.message }, { status: 409 });
    }
    console.error("[investigations/run]", err);
    return NextResponse.json(
      { error: "Investigation run failed", detail: (err as Error).message },
      { status: 500 },
    );
  }
}
