/**
 * Profile read contract — Stage 8 Phase 8.2c.
 *
 * Phase 9.1's profile GET returns this shape — the domain UserProfile
 * (tech-stack §6), not the raw row: the profile's storage `avatar_key`
 * (profiles table, plan Group 4) is mapped server-side to a credential-free
 * `avatarUrl` in Phase 9.3 and the key never leaves the server
 * (tech-stack §11.1). The profile repository is read-only (Stage 5 D4), so
 * there is no update contract yet — one is added when a UI feature needs it.
 *
 * Enum sync: src/types has no runtime array for the theme values (the only
 * deliberate literal duplication in this layer); the `satisfies` keeps it
 * checked against the domain union at typecheck time.
 */

import { z } from "zod";

import type { ApplicationSortOrder, ApplicationStatus } from "../../../src/types/application";
import type { UserProfile } from "../../../src/types/profile";

const THEME_VALUES = ["light", "dark", "system"] as const satisfies readonly UserProfile["theme"][];

export const profileResponseSchema = z.object({
  id: z.string(),
  fullName: z.string(),
  email: z.email(),
  avatarUrl: z.string().optional(),
  theme: z.enum(THEME_VALUES),
  dateFormat: z.string(),
  // The working preferences (Stage 9 UI pass) — required: the columns are
  // NOT NULL with column defaults, so every read carries them.
  defaultStatus: z.enum([
    "applied",
    "interview",
    "offer",
    "rejected",
  ] as const satisfies readonly ApplicationStatus[]),
  defaultSort: z.enum(["most_recent", "oldest"] as const satisfies readonly ApplicationSortOrder[]),
});

export type ProfileResponse = z.infer<typeof profileResponseSchema>;

/**
 * Profile update contract — Stage 9 UI pass (user request, 2026-12-05):
 * the Profile tab's Personal Information (display name) and working
 * Date Format setting. `dateFormat` is a closed enum — an arbitrary token
 * string would leave the client's formatter without a rendering rule. The
 * list mirrors `USER_DATE_FORMATS` in `src/domain/application/labels.ts`
 * (the same deliberate literal duplication as the theme values above).
 * Email is deliberately absent: it is the Better Auth sign-in identity.
 */
const USER_DATE_FORMATS = [
  "DD MMM YYYY",
  "MMM DD, YYYY",
  "MM/DD/YYYY",
  "DD/MM/YYYY",
  "YYYY-MM-DD",
] as const;

export const updateProfileSchema = z
  .object({
    fullName: z.string().trim().min(1, "Name is required").max(80, "Name is too long"),
    dateFormat: z.enum(USER_DATE_FORMATS),
    // The working preferences (Stage 9 UI pass): closed enums synced with
    // the domain unions (`satisfies`, same posture as the theme values).
    defaultStatus: z.enum([
      "applied",
      "interview",
      "offer",
      "rejected",
    ] as const satisfies readonly ApplicationStatus[]),
    defaultSort: z.enum([
      "most_recent",
      "oldest",
    ] as const satisfies readonly ApplicationSortOrder[]),
  })
  .partial();

export type ProfileUpdate = z.infer<typeof updateProfileSchema>;
