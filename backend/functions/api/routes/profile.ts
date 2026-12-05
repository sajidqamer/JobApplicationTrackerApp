/**
 * Profile endpoints — Stage 9 Phases 9.1c (read) + 9.3 (avatar, Group 7) +
 * the Stage 9 UI pass (PATCH, user request, 2026-12-05).
 *
 * Read returns the `profileResponseSchema` shape (Stage 8.2c contract): the
 * `profiles` row joined with the Better Auth `user` row for the email,
 * scoped to the verified session's user (D4). The storage `avatar_key` is
 * mapped server-side to an owner-scoped presigned `avatarUrl` and the key
 * itself never leaves the server (tech-stack §11.1).
 *
 * PATCH /profile updates the session user's own editable fields — display
 * name (mirrored onto the Better Auth user row) and the working
 * preferences (date format, default status, default sort), all
 * Zod-validated. Email is not editable here: it is the Better Auth
 * sign-in identity.
 *
 * Avatar write path (Phase 9.3, D2): the avatar goes through the dedicated
 * POST/DELETE endpoints below, never a repo update method or a
 * client-supplied key. The storage key is derived from the session user id
 * server-side; content type and size are validated; the binary lives only
 * in Object Storage. Each upload writes a fresh key, and the replaced
 * object is deleted (cleanup requirement) — historical avatar binaries do
 * not accumulate.
 */

import { eq } from "drizzle-orm";
import { Hono } from "hono";
import type { Context } from "hono";

import { user as userTable } from "../../../db/schema/better-auth";
import { profiles as profilesTable } from "../../../db/schema/profiles";
import { db } from "../../../lib/db";
import { updateProfileSchema } from "../../../lib/validation";
import {
  avatarKeyPrefix,
  deleteImage,
  newImageKey,
  presignImageUrl,
  putImage,
} from "../../../lib/storage";
import { notFound, readImageUpload, validationError, type ApiEnv } from "../helpers";
import type { UserProfile } from "../../../../src/types/profile";

export const profileRoutes = new Hono<ApiEnv>();

/**
 * The session user's profile in the domain shape — shared by GET and by the
 * avatar write paths (which return the updated profile so the client swaps
 * its state in one roundtrip).
 */
async function loadProfileResponse(c: Context<ApiEnv>, userId: string): Promise<Response> {
  const [row] = await db
    .select({
      id: profilesTable.id,
      fullName: profilesTable.fullName,
      email: userTable.email,
      avatarKey: profilesTable.avatarKey,
      theme: profilesTable.theme,
      dateFormat: profilesTable.dateFormat,
      defaultStatus: profilesTable.defaultStatus,
      defaultSort: profilesTable.defaultSort,
    })
    .from(profilesTable)
    // profiles.id IS the Better Auth user id (Phase 9.1b hook), so the join
    // is 1:1; a missing row means the hook backfill was somehow skipped.
    .innerJoin(userTable, eq(userTable.id, profilesTable.id))
    .where(eq(profilesTable.id, userId))
    .limit(1);
  if (!row) {
    return notFound(c, "Profile not found.");
  }
  const profile: UserProfile = {
    id: row.id,
    fullName: row.fullName,
    email: row.email,
    theme: row.theme,
    dateFormat: row.dateFormat,
    defaultStatus: row.defaultStatus,
    defaultSort: row.defaultSort,
  };
  if (row.avatarKey) {
    try {
      profile.avatarUrl = await presignImageUrl(row.avatarKey);
    } catch (cause) {
      // An unusable object must not fail the whole read — the avatar simply
      // stays absent (optional field, like the mock's profile).
      console.error(`[api] avatar presign failed for ${row.id}:`, cause);
    }
  }
  return c.json(profile);
}

/** GET /profile — the session user's profile in the domain shape. */
profileRoutes.get("/profile", async (c) => {
  return loadProfileResponse(c, c.get("userId"));
});

/**
 * PATCH /profile — partial update of the session user's own profile
 * (Stage 9 UI pass, user request, 2026-12-05): the display name and the
 * working preferences (date format, default status, default sort),
 * validated by `updateProfileSchema`. The target row is derived from the
 * verified session (D4) — there is no client-supplied id. A name change is
 * mirrored onto the Better Auth `user` row so the session identity
 * (greeting, sign-up echo) stays in sync with the profile.
 */
profileRoutes.patch("/profile", async (c) => {
  const userId = c.get("userId");
  const body = await c.req.json().catch(() => null);
  const parsed = updateProfileSchema.safeParse(body);
  if (!parsed.success) {
    return validationError(c, parsed.error);
  }
  const [existing] = await db
    .select({ id: profilesTable.id })
    .from(profilesTable)
    .where(eq(profilesTable.id, userId))
    .limit(1);
  if (!existing) {
    return notFound(c, "Profile not found.");
  }
  const patch: Partial<typeof profilesTable.$inferInsert> = { updatedAt: new Date() };
  if (parsed.data.fullName !== undefined) {
    patch.fullName = parsed.data.fullName;
  }
  if (parsed.data.dateFormat !== undefined) {
    patch.dateFormat = parsed.data.dateFormat;
  }
  if (parsed.data.defaultStatus !== undefined) {
    patch.defaultStatus = parsed.data.defaultStatus;
  }
  if (parsed.data.defaultSort !== undefined) {
    patch.defaultSort = parsed.data.defaultSort;
  }
  await db.update(profilesTable).set(patch).where(eq(profilesTable.id, userId));
  if (parsed.data.fullName !== undefined) {
    await db.update(userTable).set({ name: parsed.data.fullName }).where(eq(userTable.id, userId));
  }
  return loadProfileResponse(c, userId);
});

/**
 * POST /profile/avatar — base64 upload of the session user's own avatar
 * (D4: only the authenticated user can ever target their own storage
 * subtree; there is no client-supplied key to accept or reject).
 */
profileRoutes.post("/profile/avatar", async (c) => {
  const userId = c.get("userId");
  const upload = await readImageUpload(c, "avatar");
  if (upload instanceof Response) {
    return upload;
  }
  // Fresh key per upload version; the old object is deleted after the row
  // points at the new key.
  const key = newImageKey(avatarKeyPrefix(userId), upload.contentType);
  await putImage(key, upload.bytes, upload.contentType);
  const [existing] = await db
    .select({ avatarKey: profilesTable.avatarKey })
    .from(profilesTable)
    .where(eq(profilesTable.id, userId))
    .limit(1);
  if (!existing) {
    // No profiles row → the response below would 404 anyway; don't orphan
    // the uploaded object.
    await deleteImage(key);
    return notFound(c, "Profile not found.");
  }
  await db
    .update(profilesTable)
    .set({ avatarKey: key, updatedAt: new Date() })
    .where(eq(profilesTable.id, userId));
  if (existing.avatarKey && existing.avatarKey !== key) {
    await deleteImage(existing.avatarKey);
  }
  return loadProfileResponse(c, userId);
});

/**
 * DELETE /profile/avatar — clears `avatar_key` and removes the obsolete
 * object from storage (cleanup requirement).
 */
profileRoutes.delete("/profile/avatar", async (c) => {
  const userId = c.get("userId");
  const [existing] = await db
    .select({ avatarKey: profilesTable.avatarKey })
    .from(profilesTable)
    .where(eq(profilesTable.id, userId))
    .limit(1);
  if (!existing) {
    return notFound(c, "Profile not found.");
  }
  if (!existing.avatarKey) {
    // Nothing to clear — a no-op that still returns the current profile
    // (the mock idiom: removing an absent thing succeeds).
    return loadProfileResponse(c, userId);
  }
  await db
    .update(profilesTable)
    .set({ avatarKey: null, updatedAt: new Date() })
    .where(eq(profilesTable.id, userId));
  await deleteImage(existing.avatarKey);
  return loadProfileResponse(c, userId);
});
