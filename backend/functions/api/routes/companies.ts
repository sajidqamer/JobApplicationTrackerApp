/**
 * Companies endpoints — Stage 9 Phase 9.1b (roadmap Phase 9.1).
 *
 * CRUD scoped to the verified session's user (D4): every query filters by
 * `user_id` equal to the session-derived id, so a foreign id is
 * indistinguishable from an unknown one (404 — no existence leak).
 *
 * Delete keeps the roadmap Phase 7.7 contract: a company that still has
 * applications is refused with the typed `has_applications` shape (D2,
 * `DeleteCompanyResult`) instead of cascading; the client renders the count.
 *
 * Request bodies are parsed with the Stage 8.2c contracts
 * (backend/lib/validation); validation failures return the handled 400
 * shape, never a 500.
 *
 * Logo uploads (Phase 9.3, Group 7): POST /companies/:id/logo accepts the
 * multipart image for an ownership-verified company — the storage key is
 * derived server-side from the session user id and the verified company id
 * (never client-supplied), and the replaced object is deleted. Company
 * deletion also removes its logo object (cleanup requirement). Logos are
 * serialized to presigned `logoUrl`s by the shared toCompany helper.
 */

import { and, asc, count, eq, ilike } from "drizzle-orm";
import { Hono } from "hono";

import { applications as applicationsTable, companies as companiesTable } from "../../../db/schema";
import { db } from "../../../lib/db";
import { deleteImage, logoKeyPrefix, newImageKey, putImage } from "../../../lib/storage";
import {
  companyListQuerySchema,
  createCompanySchema,
  updateCompanySchema,
} from "../../../lib/validation";
import {
  notFound,
  parseIdParam,
  readUploadedImage,
  toCompany,
  validationError,
  type ApiEnv,
} from "../helpers";

export const companiesRoutes = new Hono<ApiEnv>();

/** GET /companies — all companies (optionally `?query=` name search). */
companiesRoutes.get("/companies", async (c) => {
  const parsed = companyListQuerySchema.safeParse(c.req.query());
  if (!parsed.success) {
    return validationError(c, parsed.error);
  }
  const needle = (parsed.data.query ?? "").trim();
  const rows = await db
    .select()
    .from(companiesTable)
    .where(
      needle === ""
        ? eq(companiesTable.userId, c.get("userId"))
        : and(
            eq(companiesTable.userId, c.get("userId")),
            ilike(companiesTable.name, `%${needle}%`),
          ),
    )
    // Fixture-like order: oldest first (mock insertion order).
    .orderBy(asc(companiesTable.createdAt));
  return c.json(await Promise.all(rows.map(toCompany)));
});

/** GET /companies/:id — detail, scoped by ownership. */
companiesRoutes.get("/companies/:id", async (c) => {
  const id = parseIdParam(c);
  if (id instanceof Response) return id;
  const [row] = await db
    .select()
    .from(companiesTable)
    .where(and(eq(companiesTable.id, id), eq(companiesTable.userId, c.get("userId"))))
    .limit(1);
  if (!row) {
    return notFound(c, "Company not found.");
  }
  return c.json(await toCompany(row));
});

/** POST /companies — create; id and stamps are server-assigned. */
companiesRoutes.post("/companies", async (c) => {
  const parsed = createCompanySchema.safeParse(await c.req.json());
  if (!parsed.success) {
    return validationError(c, parsed.error);
  }
  const [row] = await db
    .insert(companiesTable)
    .values({ ...parsed.data, userId: c.get("userId") })
    .returning();
  return c.json(await toCompany(row), 201);
});

/** PATCH /companies/:id — partial update, scoped by ownership. */
companiesRoutes.patch("/companies/:id", async (c) => {
  const id = parseIdParam(c);
  if (id instanceof Response) return id;
  const parsed = updateCompanySchema.safeParse(await c.req.json());
  if (!parsed.success) {
    return validationError(c, parsed.error);
  }
  const [row] = await db
    .update(companiesTable)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(and(eq(companiesTable.id, id), eq(companiesTable.userId, c.get("userId"))))
    .returning();
  if (!row) {
    return notFound(c, "Company not found.");
  }
  return c.json(await toCompany(row));
});

/**
 * POST /companies/:id/logo — multipart logo upload for one ownership-verified
 * company (Phase 9.3). The key is derived server-side under the owner's
 * subtree (`logos/<userId>/<companyId>/…`); a foreign id is 404 before any
 * storage call, so another user's logo subtree is unreachable. The replaced
 * object is deleted after the row points at the new key.
 */
companiesRoutes.post("/companies/:id/logo", async (c) => {
  const id = parseIdParam(c);
  if (id instanceof Response) return id;
  const userId = c.get("userId");
  const [row] = await db
    .select({ id: companiesTable.id, logoKey: companiesTable.logoKey })
    .from(companiesTable)
    .where(and(eq(companiesTable.id, id), eq(companiesTable.userId, userId)))
    .limit(1);
  if (!row) {
    return notFound(c, "Company not found.");
  }
  const upload = await readUploadedImage(c, "logo");
  if (upload instanceof Response) {
    return upload;
  }
  const key = newImageKey(logoKeyPrefix(userId, id), upload.contentType);
  await putImage(key, upload.bytes, upload.contentType);
  const [updated] = await db
    .update(companiesTable)
    .set({ logoKey: key, updatedAt: new Date() })
    .where(and(eq(companiesTable.id, id), eq(companiesTable.userId, userId)))
    .returning();
  if (row.logoKey && row.logoKey !== key) {
    await deleteImage(row.logoKey);
  }
  return c.json(await toCompany(updated));
});

/**
 * DELETE /companies/:id — refused with the typed refusal shape (200, D2
 * `DeleteCompanyResult`) when applications reference the company; deleted
 * otherwise. 404 covers unknown and foreign ids.
 */
companiesRoutes.delete("/companies/:id", async (c) => {
  const id = parseIdParam(c);
  if (id instanceof Response) return id;
  const [row] = await db
    .select()
    .from(companiesTable)
    .where(and(eq(companiesTable.id, id), eq(companiesTable.userId, c.get("userId"))))
    .limit(1);
  if (!row) {
    return notFound(c, "Company not found.");
  }
  const [{ value: applicationCount }] = await db
    .select({ value: count() })
    .from(applicationsTable)
    .where(and(eq(applicationsTable.companyId, id), eq(applicationsTable.userId, c.get("userId"))));
  if (applicationCount > 0) {
    return c.json({ ok: false as const, reason: "has_applications", applicationCount });
  }
  await db.delete(companiesTable).where(eq(companiesTable.id, id));
  // Cleanup (Phase 9.3): the logo object leaves storage with its row.
  if (row.logoKey) {
    await deleteImage(row.logoKey);
  }
  return c.json({ ok: true as const });
});
