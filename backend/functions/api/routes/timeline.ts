/**
 * Timeline endpoints — Stage 9 Phase 9.1c (roadmap Phase 9.1).
 *
 * Retrieve and create application events for an owned application, scoped
 * to the verified session's user (D4): the parent application is resolved
 * through the same ownership filter the applications routes use, so a
 * foreign application id is indistinguishable from an unknown one (404 —
 * no existence leak). Events read chronologically (`occurred_at` asc) —
 * the exact order `getEventsByApplication` returns in the mock layer.
 *
 * Creation reuses the Stage 8.2c `createApplicationEventSchema`; the path's
 * application id is authoritative and a mismatched body id is a handled
 * 400. Historical events are never deleted by these endpoints (D1) — they
 * cascade only with their owning application.
 */

import { and, asc, eq } from "drizzle-orm";
import { Hono } from "hono";

import { applicationEvents as eventsTable } from "../../../db/schema";
import { db } from "../../../lib/db";
import { createApplicationEventSchema } from "../../../lib/validation";
import { findOwnedApplication } from "./applications";
import {
  invalidRequest,
  notFound,
  parseIdParam,
  toApplicationEvent,
  validationError,
  type ApiEnv,
} from "../helpers";

export const timelineRoutes = new Hono<ApiEnv>();

/**
 * GET /applications/:id/events — chronological events for an owned
 * application. Ordered by `occurred_at`, with `created_at` as the
 * tie-breaker so same-timestamp events keep insertion order.
 */
timelineRoutes.get("/applications/:id/events", async (c) => {
  const id = parseIdParam(c);
  if (id instanceof Response) return id;
  const userId = c.get("userId");
  const application = await findOwnedApplication(id, userId);
  if (!application) {
    return notFound(c, "Application not found.");
  }
  const rows = await db
    .select()
    .from(eventsTable)
    .where(and(eq(eventsTable.applicationId, id), eq(eventsTable.userId, userId)))
    .orderBy(asc(eventsTable.occurredAt), asc(eventsTable.createdAt));
  return c.json(rows.map(toApplicationEvent));
});

/** POST /applications/:id/events — create an event on an owned application. */
timelineRoutes.post("/applications/:id/events", async (c) => {
  const id = parseIdParam(c);
  if (id instanceof Response) return id;
  const parsed = createApplicationEventSchema.safeParse(await c.req.json());
  if (!parsed.success) {
    return validationError(c, parsed.error);
  }
  const input = parsed.data;
  // The path is authoritative; a body id pointing elsewhere is a client bug.
  if (input.applicationId !== id) {
    return invalidRequest(c, "mismatched_application", "applicationId does not match the route.");
  }
  const userId = c.get("userId");
  const application = await findOwnedApplication(id, userId);
  if (!application) {
    return notFound(c, "Application not found.");
  }
  const [row] = await db
    .insert(eventsTable)
    .values({
      userId,
      applicationId: id,
      eventType: input.eventType,
      title: input.title,
      description: input.description,
      occurredAt: new Date(input.occurredAt),
    })
    .returning();
  return c.json(toApplicationEvent(row), 201);
});
