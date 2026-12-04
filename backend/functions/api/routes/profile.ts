/**
 * Profile read endpoint — Stage 9 Phase 9.1c (roadmap Phase 9.1).
 *
 * Returns the `profileResponseSchema` shape (Stage 8.2c contract): the
 * domain UserProfile — `profiles` row joined with the Better Auth `user`
 * row for the email, scoped to the verified session's user (D4). The
 * storage `avatar_key` is mapped server-side to a credential-free
 * `avatarUrl` and the key itself never leaves the server (tech-stack
 * §11.1); the URL scheme (Function-mediated download) is finalized in
 * Phase 9.3, so until then a set key yields no `avatarUrl` at all — the
 * optional field simply stays absent, as the mock's profile does.
 */

import { eq } from "drizzle-orm";
import { Hono } from "hono";

import { user as userTable } from "../../../db/schema/better-auth";
import { profiles as profilesTable } from "../../../db/schema/profiles";
import { db } from "../../../lib/db";
import { notFound, type ApiEnv } from "../helpers";
import type { UserProfile } from "../../../../src/types/profile";

export const profileRoutes = new Hono<ApiEnv>();

/** GET /profile — the session user's profile in the domain shape. */
profileRoutes.get("/profile", async (c) => {
  const userId = c.get("userId");
  const [row] = await db
    .select({
      id: profilesTable.id,
      fullName: profilesTable.fullName,
      email: userTable.email,
      avatarKey: profilesTable.avatarKey,
      theme: profilesTable.theme,
      dateFormat: profilesTable.dateFormat,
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
  };
  // avatar_key → avatarUrl mapping lands with the Phase 9.3 download path;
  // until then no avatarUrl is emitted (and the key is never sent).
  void row.avatarKey;
  return c.json(profile);
});
