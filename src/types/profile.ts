/**
 * User profile domain model — Stage 5, roadmap Phase 5.1 (tech-stack.md §6).
 *
 * Stage 9 UI pass: the working preferences (`defaultStatus`,
 * `defaultSort`) joined `dateFormat` — the Profile tab's Preferences rows,
 * each consumed where it takes effect (Add Application form, Applications
 * list sort, every date display).
 */

import type { ApplicationSortOrder, ApplicationStatus } from "./application";

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  avatarUrl?: string;
  theme: "light" | "dark" | "system";
  dateFormat: string;
  /** Status preselected in the Add Application form. */
  defaultStatus: ApplicationStatus;
  /** Default sort of the Applications list. */
  defaultSort: ApplicationSortOrder;
}

/**
 * Partial profile update — Stage 9 UI pass (user request, 2026-12-05).
 *
 * The editable preferences surface: the display name and the preference
 * trio (date format, default status, default sort). Email is deliberately
 * absent — it is the Better Auth sign-in identity and is not changeable
 * through the profile endpoint.
 */
export interface UpdateProfileInput {
  fullName?: string;
  dateFormat?: string;
  defaultStatus?: ApplicationStatus;
  defaultSort?: ApplicationSortOrder;
}
