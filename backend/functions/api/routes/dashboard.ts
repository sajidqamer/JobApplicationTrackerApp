/**
 * Dashboard endpoint — Stage 9 Phase 9.1c (roadmap Phase 9.1).
 *
 * Totals (total/applied/interview/offer/rejected) and 7-day/30-day activity
 * computed from the session user's `applications` rows — never from derived
 * or count columns (tech-stack §7); the math reuses the app's own pure
 * domain functions (`computeDashboardMetrics`, `buildActivitySeries`) so the
 * server computes exactly what Stage 6 computed client-side (the §7
 * precedent of backend importing app source, relative paths).
 *
 * Activity buckets are built on server clock/timezone ("today" = server
 * now); the client keeps computing the series itself from the applications
 * list — this endpoint is the server-side proof of the same derivation and
 * the hand-verification target for validation.md §1.
 */

import { eq } from "drizzle-orm";
import { Hono } from "hono";

import { applications as applicationsTable } from "../../../db/schema";
import { db } from "../../../lib/db";
import { buildActivitySeries } from "../../../../src/domain/dashboard/activity";
import { computeDashboardMetrics } from "../../../../src/domain/dashboard/metrics";
import { toApplication } from "../helpers";
import type { ApiEnv } from "../helpers";

export const dashboardRoutes = new Hono<ApiEnv>();

/** GET /dashboard — totals + activity windows, derived from the user's rows. */
dashboardRoutes.get("/dashboard", async (c) => {
  const rows = await db
    .select()
    .from(applicationsTable)
    .where(eq(applicationsTable.userId, c.get("userId")));
  const applications = rows.map(toApplication);
  const now = new Date();
  return c.json({
    totals: computeDashboardMetrics(applications),
    activity: {
      "7d": buildActivitySeries(applications, "7d", now),
      "30d": buildActivitySeries(applications, "30d", now),
    },
    generatedAt: now.toISOString(),
  });
});
