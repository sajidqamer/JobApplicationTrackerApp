/**
 * Application request contracts — Stage 8 Phase 8.2c.
 *
 * Stage 9 applications endpoints parse request bodies with these schemas.
 * The create contract covers the full CreateApplicationInput surface
 * (src/types/application.ts): salary fields are included because the
 * applications table carries them (plan Group 4) — the mobile client simply
 * never sends them while D7 keeps salary capture out of the form. The
 * status-update contract carries only the status: the timeline event is
 * appended by the owning layer in the same transaction (repository atomic
 * `updateStatus` semantics — mission §8.5, roadmap Phase 9.1).
 *
 * Enum sync (plan Group 5 step 2, decision recorded in progress.md §7): the
 * value arrays are imported from the app's `src/features/applications/
 * options.ts` — pure domain constants, no UI dependencies — so the enum
 * vocabularies have one runtime source and cannot drift.
 */

import { z } from "zod";

import {
  APPLICATION_STATUSES,
  EMPLOYMENT_TYPES,
  WORK_TYPES,
} from "../../../src/features/applications/options";

import { dateStringSchema, optionalUrlSchema, uuidIdSchema } from "./common";

/** The four application statuses — same source as the pgEnum (plan Group 4). */
export const applicationStatusSchema = z.enum(APPLICATION_STATUSES);

const createApplicationBase = z.object({
  jobTitle: z.string().min(1, "Job title is required"),
  companyId: uuidIdSchema,
  location: z.string().optional(),
  workType: z.enum(WORK_TYPES),
  employmentType: z.enum(EMPLOYMENT_TYPES),
  salaryMin: z.number().int().positive().optional(),
  salaryMax: z.number().int().positive().optional(),
  salaryCurrency: z.string().optional(),
  jobUrl: optionalUrlSchema,
  appliedAt: dateStringSchema,
  status: applicationStatusSchema,
  notes: z.string().optional(),
});

/** Create contract mirrors the table's salary-range CHECK at the boundary. */
export const createApplicationSchema = createApplicationBase.refine(
  (data) => data.salaryMin == null || data.salaryMax == null || data.salaryMin <= data.salaryMax,
  { message: "Salary minimum must not exceed the maximum", path: ["salaryMax"] },
);

export type CreateApplicationRequest = z.infer<typeof createApplicationSchema>;

/** Partial update — every create field optional (repository update input). */
export const updateApplicationSchema = createApplicationBase.partial();

export type UpdateApplicationRequest = z.infer<typeof updateApplicationSchema>;

/**
 * Atomic status update + timeline append — one request, one transaction
 * (roadmap Phase 9.1); no event fields are client-supplied.
 */
export const statusUpdateSchema = z.object({
  status: applicationStatusSchema,
});

export type StatusUpdateRequest = z.infer<typeof statusUpdateSchema>;

/**
 * GET /applications query — the composed list read (ApplicationListOptions,
 * src/types/application.ts) served server-side: status filter, case-
 * insensitive search across job title and company name, appliedAt sort.
 * `companyId` narrows to one company's applications (the repository's
 * `getApplicationsByCompany`). Everything optional; omitted = step disabled.
 */
export const applicationListQuerySchema = z.object({
  query: z.string().optional(),
  status: z.union([applicationStatusSchema, z.literal("all")]).optional(),
  sort: z.enum(["most_recent", "oldest"]).optional(),
  companyId: uuidIdSchema.optional(),
});

export type ApplicationListQuery = z.infer<typeof applicationListQuerySchema>;
