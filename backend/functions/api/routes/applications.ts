/**
 * Applications endpoints — Stage 9 Phase 9.1b (roadmap Phase 9.1).
 *
 * CRUD plus the composed list query (search across job title and company
 * name / status filter / appliedAt sort — `ApplicationListOptions`) and the
 * atomic status update, all scoped to the verified session's user (D4):
 * every query filters by `user_id`, so a foreign id is indistinguishable
 * from an unknown one (404 — no existence leak).
 *
 * `updateStatus` is the mission §8.5 atomicity contract server-side: one
 * Drizzle transaction mutates the application row and appends the matching
 * timeline event; historical events are never deleted (D1). The event
 * type/title mapping mirrors the mock's `statusEventType`/`statusEventTitle`
 * semantics exactly.
 *
 * Request bodies and the list query are parsed with the Stage 8.2c
 * contracts (backend/lib/validation); validation failures return the
 * handled 400 shape, never a 500.
 */

import { and, asc, desc, eq, ilike, or } from "drizzle-orm";
import { Hono } from "hono";

import {
  applications as applicationsTable,
  applicationEvents as eventsTable,
  companies as companiesTable,
} from "../../../db/schema";
import { db } from "../../../lib/db";
import {
  applicationListQuerySchema,
  createApplicationSchema,
  statusUpdateSchema,
  updateApplicationSchema,
} from "../../../lib/validation";
import {
  invalidRequest,
  notFound,
  parseIdParam,
  toApplication,
  validationError,
  type ApiEnv,
} from "../helpers";
import type { ApplicationStatus } from "../../../../src/types";

/** eventType appended for a status transition (mirrors the mock's map). */
const statusEventType: Record<ApplicationStatus, string> = {
  applied: "submitted",
  interview: "interview",
  offer: "offer",
  rejected: "rejected",
};

const statusEventTitle: Record<ApplicationStatus, string> = {
  applied: "Application submitted",
  interview: "Moved to interview",
  offer: "Offer received",
  rejected: "Application rejected",
};

export const applicationsRoutes = new Hono<ApiEnv>();

/** Ownership-scoped fetch of one application row (404 when absent). */
export async function findOwnedApplication(id: string, userId: string) {
  const [row] = await db
    .select()
    .from(applicationsTable)
    .where(and(eq(applicationsTable.id, id), eq(applicationsTable.userId, userId)))
    .limit(1);
  return row ?? null;
}

/** GET /applications — composed list (query/status/sort + companyId). */
applicationsRoutes.get("/applications", async (c) => {
  const parsed = applicationListQuerySchema.safeParse(c.req.query());
  if (!parsed.success) {
    return validationError(c, parsed.error);
  }
  const { query = "", status = "all", sort, companyId } = parsed.data;
  const needle = query.trim();
  const conditions = [eq(applicationsTable.userId, c.get("userId"))];
  if (status !== "all") {
    conditions.push(eq(applicationsTable.status, status));
  }
  if (companyId) {
    conditions.push(eq(applicationsTable.companyId, companyId));
  }
  const baseQuery = db
    .select({ application: applicationsTable })
    .from(applicationsTable)
    .$dynamic();
  const filteredQuery =
    needle === ""
      ? baseQuery.where(and(...conditions))
      : baseQuery
          .innerJoin(
            companiesTable,
            and(
              eq(companiesTable.id, applicationsTable.companyId),
              eq(companiesTable.userId, applicationsTable.userId),
            ),
          )
          .where(
            and(
              ...conditions,
              or(
                ilike(applicationsTable.jobTitle, `%${needle}%`),
                ilike(companiesTable.name, `%${needle}%`),
              ),
            ),
          );
  const orderedQuery =
    sort === "most_recent"
      ? filteredQuery.orderBy(desc(applicationsTable.appliedAt))
      : sort === "oldest"
        ? filteredQuery.orderBy(asc(applicationsTable.appliedAt))
        : // Natural order = mock insertion order (oldest created first).
          filteredQuery.orderBy(asc(applicationsTable.createdAt));
  const rows = await orderedQuery;
  return c.json(rows.map((row) => toApplication(row.application)));
});

/** GET /applications/:id — detail, scoped by ownership. */
applicationsRoutes.get("/applications/:id", async (c) => {
  const id = parseIdParam(c);
  if (id instanceof Response) return id;
  const row = await findOwnedApplication(id, c.get("userId"));
  if (!row) {
    return notFound(c, "Application not found.");
  }
  return c.json(toApplication(row));
});

/** POST /applications — create; the company must be one of the user's own. */
applicationsRoutes.post("/applications", async (c) => {
  const parsed = createApplicationSchema.safeParse(await c.req.json());
  if (!parsed.success) {
    return validationError(c, parsed.error);
  }
  const input = parsed.data;
  // Ownership pre-check: the composite (company_id, user_id) FK would reject
  // a foreign company anyway, but with a 500-level FK error — answer the
  // handled shape instead.
  const [company] = await db
    .select({ id: companiesTable.id })
    .from(companiesTable)
    .where(and(eq(companiesTable.id, input.companyId), eq(companiesTable.userId, c.get("userId"))))
    .limit(1);
  if (!company) {
    return invalidRequest(c, "invalid_company", "Company not found.");
  }
  const [row] = await db
    .insert(applicationsTable)
    .values({
      ...input,
      appliedAt: new Date(input.appliedAt),
      userId: c.get("userId"),
    })
    .returning();
  return c.json(toApplication(row), 201);
});

/** PATCH /applications/:id — partial update, scoped by ownership. */
applicationsRoutes.patch("/applications/:id", async (c) => {
  const id = parseIdParam(c);
  if (id instanceof Response) return id;
  const parsed = updateApplicationSchema.safeParse(await c.req.json());
  if (!parsed.success) {
    return validationError(c, parsed.error);
  }
  const input = parsed.data;
  if (input.companyId) {
    const [company] = await db
      .select({ id: companiesTable.id })
      .from(companiesTable)
      .where(
        and(eq(companiesTable.id, input.companyId), eq(companiesTable.userId, c.get("userId"))),
      )
      .limit(1);
    if (!company) {
      return invalidRequest(c, "invalid_company", "Company not found.");
    }
  }
  const [row] = await db
    .update(applicationsTable)
    .set({
      ...input,
      appliedAt: input.appliedAt ? new Date(input.appliedAt) : undefined,
      updatedAt: new Date(),
    })
    .where(and(eq(applicationsTable.id, id), eq(applicationsTable.userId, c.get("userId"))))
    .returning();
  if (!row) {
    return notFound(c, "Application not found.");
  }
  return c.json(toApplication(row));
});

/**
 * DELETE /applications/:id — the row goes away; its timeline events cascade
 * with it (composite FK — the same production semantics the Stage 5 mock
 * documents). Historical events are never deleted while the application
 * exists (D1).
 */
applicationsRoutes.delete("/applications/:id", async (c) => {
  const id = parseIdParam(c);
  if (id instanceof Response) return id;
  const deleted = await db
    .delete(applicationsTable)
    .where(and(eq(applicationsTable.id, id), eq(applicationsTable.userId, c.get("userId"))))
    .returning({ id: applicationsTable.id });
  if (deleted.length === 0) {
    return notFound(c, "Application not found.");
  }
  return c.json({ ok: true as const });
});

/**
 * POST /applications/:id/status — atomic status change (mission §8.5): one
 * transaction updates the application row and appends exactly one timeline
 * event; no event fields are client-supplied.
 */
applicationsRoutes.post("/applications/:id/status", async (c) => {
  const id = parseIdParam(c);
  if (id instanceof Response) return id;
  const parsed = statusUpdateSchema.safeParse(await c.req.json());
  if (!parsed.success) {
    return validationError(c, parsed.error);
  }
  const { status } = parsed.data;
  const userId = c.get("userId");
  const updated = await db.transaction(async (tx) => {
    const [row] = await tx
      .select()
      .from(applicationsTable)
      .where(and(eq(applicationsTable.id, id), eq(applicationsTable.userId, userId)))
      .limit(1)
      .for("update");
    if (!row) {
      return null;
    }
    const now = new Date();
    const [updatedRow] = await tx
      .update(applicationsTable)
      .set({ status, updatedAt: now })
      .where(eq(applicationsTable.id, id))
      .returning();
    await tx.insert(eventsTable).values({
      userId,
      applicationId: id,
      eventType: statusEventType[status],
      title: statusEventTitle[status],
      description: `Status changed to "${status}".`,
      occurredAt: now,
    });
    return updatedRow;
  });
  if (!updated) {
    return notFound(c, "Application not found.");
  }
  return c.json(toApplication(updated));
});
