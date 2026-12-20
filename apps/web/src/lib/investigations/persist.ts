// ─── Investigation persistence (web side) ────────────────────────────────────
//
// Writes one InvestigationRun + its findings, and supersedes the prior CURRENT
// run for the same (orgId, connectionId, period) — findings are SUPERSEDED,
// never deleted (Principle 7). Evidence/recommendation/verification are
// serialised to JSON (materialized, Principle 6).
//
// Scoping the supersede by connectionId (not just orgId+period) is what makes
// practice mode work: without it, running client B's investigation would mark
// client A's still-open findings as superseded, even though nothing about
// client A changed. With ctx.connectionId === null (the pre-practice-mode
// legacy path), Prisma's exact-null filter matches `connectionId IS NULL`,
// so single-business behaviour is unchanged.
//
// Historical continuity (Phase 3): before writing the new run, this diffs its
// findings against the client's CURRENT run for the latest month that is not
// after this run's month — this same month if it has been run before,
// otherwise the nearest earlier month — so both "did May's issue get fixed
// by June" and "re-running May after fixing something" count as resolution
// (see run-diff.ts). Findings the prior run had that no longer appear are
// marked resolved on THAT prior row (absence-as-evidence, Principle 8) —
// never deleted. New findings are stamped new/carried plus a matchKey so a
// later run can diff against them in turn.
//
// Why "not after this run's month" and not simply "the most recent run": a
// CA can run any month of a ledger, in any order. If August is run after
// October, diffing August against October would mark every October finding
// that is absent from August as resolved — on October's still-CURRENT run —
// although nothing about October changed. A later month is never the
// baseline for an earlier one (see pickBaselineRun). Runs made in month
// order behave exactly as before.

import { prisma } from "@aiql/db";
import { diffRuns } from "@aiql/investigation-engine";
import type { BusinessContext, ReportResult, PriorFindingRef } from "@aiql/investigation-engine";
import { pickBaselineRun } from "@/lib/investigations/periods";

export async function persistRun(
  ctx:        BusinessContext,
  report:     ReportResult,
  triggeredBy: "user" | "cron",
  startedAt:  Date,
): Promise<{ runId: string }> {
  const durationMs = Date.now() - startedAt.getTime();

  const runId = await prisma.$transaction(async (tx) => {
    // The baseline: this client's CURRENT run for the latest month that is
    // not after this run's month. This is what gets diffed against and what
    // resolved findings are written back onto. Read BEFORE the supersede
    // step below so a same-period re-run still finds its own predecessor.
    // A client holds one CURRENT run per month, so this list is small.
    const currentRuns = await tx.investigationRun.findMany({
      where:  { orgId: ctx.organizationId, connectionId: ctx.connectionId, status: "CURRENT" },
      select: { id: true, period: true, startedAt: true },
    });
    const priorRun = pickBaselineRun(currentRuns, ctx.period.label);

    const priorFindings: PriorFindingRef[] = priorRun
      ? await tx.investigationFinding.findMany({
          where:  { runId: priorRun.id },
          select: { matchKey: true, code: true, impactRs: true, firstSeenPeriod: true },
        })
      : [];

    const diff = diffRuns(report.findings, priorFindings, ctx.period.label);

    // Supersede prior CURRENT runs for this client (connection) + period only.
    await tx.investigationRun.updateMany({
      where: {
        orgId:        ctx.organizationId,
        connectionId: ctx.connectionId,
        period:       ctx.period.label,
        status:       "CURRENT",
      },
      data: { status: "SUPERSEDED" },
    });

    // Findings that no longer appear are resolved on the prior run's own
    // rows — that run stays SUPERSEDED (or CURRENT, if it covered a
    // different period), its findings are never deleted, only marked.
    // Rows already resolved are left alone: once months can be run out of
    // order the same baseline can be compared against twice (July by October,
    // then by a later-run August), and a finding's resolvedAt is set exactly
    // once.
    if (diff.resolved.length > 0 && priorRun) {
      await tx.investigationFinding.updateMany({
        where: { runId: priorRun.id, status: { not: "resolved" }, matchKey: { in: diff.resolved.map((r) => r.matchKey) } },
        data:  { status: "resolved", resolvedAt: new Date() },
      });
    }

    const run = await tx.investigationRun.create({
      data: {
        orgId:           ctx.organizationId,
        connectionId:    ctx.connectionId,
        comparedToRunId: priorRun?.id ?? null,
        period:      ctx.period.label,
        snapshotId:  ctx.snapshotId,
        resolvedAt:  ctx.resolvedAt,
        status:      "CURRENT",
        triggeredBy,
        startedAt,
        completedAt: new Date(),
        durationMs,
        healthScore:      report.healthScore,
        totalImpactRs:    report.totalImpactRs,
        criticalCount:    report.criticalCount,
        warningCount:     report.warningCount,
        opportunityCount: report.opportunityCount,
        newCount:         diff.counts.new,
        carriedCount:     diff.counts.carried,
        resolvedCount:    diff.counts.resolved,
        resolvedRs:       diff.resolvedRs,
        executiveSummary: report.executiveSummary,
        investigationsJson: JSON.stringify(report.outcomes),
        proactiveObservationJson: report.proactiveObservation ? JSON.stringify(report.proactiveObservation) : null,
        boardBriefJson: report.boardBrief ? JSON.stringify(report.boardBrief) : null,
        findings: {
          create: diff.findings.map((f) => ({
            investigationId:    findingInvestigationId(f.code),
            code:               f.code,
            category:           f.category,
            severity:           f.severity,
            title:              f.title,
            impactRs:           f.impactRs,
            businessQuestion:   f.businessQuestion,
            conclusion:         f.conclusion,
            llmSummary:         f.llmSummary ?? null,
            evidenceJson:       JSON.stringify(f.evidence),
            recommendationJson: JSON.stringify(f.recommendation),
            verificationJson:   JSON.stringify(f.verificationSteps),
            resolvesWhen:       f.resolvesWhen,
            status:             f.status,
            changeStatus:       f.changeStatus,
            firstSeenPeriod:    f.firstSeenPeriod,
            matchKey:           f.matchKey,
          })),
        },
      },
    });
    return run.id;
  });

  return { runId };
}

// All GST-ITC-* findings belong to the gst-vendor-itc investigation. As more
// investigations ship, derive this from a code→id prefix map.
function findingInvestigationId(code: string): string {
  if (code.startsWith("GST-ITC")) return "gst-vendor-itc";
  return "unknown";
}
