/**
 * profiles table — Stage 8 Phase 8.2b (tech-stack.md §7).
 *
 * Keyed by the Neon Managed Better Auth user id: Better Auth issues string
 * ids (the access-token `sub`), so this id — and every `user_id` ownership
 * column in this schema — is `text`, not `uuid` (one consistent user id type
 * matching Better Auth). Neon's docs state the same rule for app tables:
 * "user_id stores the access-token sub. Use text because the ID is a string."
 * (https://neon.com/docs/compute/functions/mcp-server)
 *
 * The managed `neon_auth` schema is owned by Neon (provisioned in plan
 * Group 6) and is not referenced by foreign keys; ownership is enforced
 * through this table instead.
 */

import { jsonb, pgEnum, pgTable, text, timestamp } from "drizzle-orm/pg-core";

import { applicationStatus } from "./enums";

/** Theme values mirroring the domain model (src/types/profile.ts). */
export const themePreference = pgEnum("theme_preference", ["light", "dark", "system"]);

/** Sort-order values mirroring the domain model (src/types/application.ts). */
export const sortPreference = pgEnum("sort_preference", ["most_recent", "oldest"]);

export const profiles = pgTable("profiles", {
  /** Better Auth user id — the access-token `sub` (text, see file header). */
  id: text("id").primaryKey(),
  fullName: text("full_name").notNull(),
  /** Object-storage key for the avatar (Phase 9.3), never a public URL. */
  avatarKey: text("avatar_key"),
  theme: themePreference("theme").notNull().default("light"),
  /** date-fns display format; matches the mock fixture's convention. */
  dateFormat: text("date_format").notNull().default("DD MMM YYYY"),
  /**
   * Working preferences (Stage 9 UI pass, user request, 2026-12-05):
   * the status preselected in the Add Application form and the default
   * sort of the Applications list — both editable on the Profile tab and
   * consumed where they take effect. Enum columns so a bad value cannot
   * be stored (the same constraint posture as every domain column).
   */
  defaultStatus: applicationStatus("default_status").notNull().default("applied"),
  defaultSort: sortPreference("default_sort").notNull().default("most_recent"),
  /** Preferences bag — settings scope was cut, so extensible JSON. */
  notificationPreferences: jsonb("notification_preferences").notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});
