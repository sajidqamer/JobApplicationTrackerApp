/**
 * Shared pg enums — Stage 9 UI pass (user request, 2026-12-05).
 *
 * Extracted from `applications.ts` so `profiles.ts` can reference the
 * `application_status` enum without a circular schema import (profiles is
 * the FK target of applications' user_id, so applications imports profiles).
 * Every enum column in the domain tables mirrors the domain model's unions
 * exactly (src/types) — unchanged from Stage 8 Phase 8.2b.
 */
import { pgEnum } from "drizzle-orm/pg-core";

/** Application statuses — same values as ApplicationStatus (src/types). */
export const applicationStatus = pgEnum("application_status", [
  "applied",
  "interview",
  "offer",
  "rejected",
]);

/** Work arrangements — same values as WorkType (src/types). */
export const workType = pgEnum("work_type", ["remote", "hybrid", "onsite"]);

/** Employment types — same values as EmploymentType (src/types). */
export const employmentType = pgEnum("employment_type", [
  "full_time",
  "part_time",
  "contract",
  "internship",
]);
