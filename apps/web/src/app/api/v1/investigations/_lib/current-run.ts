import { prisma } from "@aiql/db";
import { pickLatestPeriodRun } from "@/lib/investigations/periods";

/**
 * The id of a client's current-state run: the CURRENT run for the latest
 * MONTH it has been run for. Not "the run created most recently", which
 * would hand back August if August was run after October. A client holds one
 * CURRENT run per month, so this reads a handful of small rows.
 */
export async function findLatestPeriodRunId(orgId: string, connectionId: string): Promise<string | null> {
  const current = await prisma.investigationRun.findMany({
    where:  { orgId, connectionId, status: "CURRENT" },
    select: { id: true, period: true, startedAt: true },
  });
  return pickLatestPeriodRun(current)?.id ?? null;
}
