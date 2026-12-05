/**
 * Company request contracts — Stage 8 Phase 8.2c.
 *
 * Mirrors the app's `companyFormSchema` (src/features/companies/schemas.ts)
 * at the API boundary. `logoKey` is deliberately absent: logos become
 * object-storage keys assigned server-side in Phase 9.3, never
 * client-supplied fields (tech-stack §11.1 — secure object references).
 */

import { z } from "zod";

import { optionalUrlSchema } from "./common";

export const createCompanySchema = z.object({
  name: z.string().min(1, "Company name is required"),
  websiteUrl: optionalUrlSchema,
  location: z.string().optional(),
  notes: z.string().optional(),
});

export type CreateCompanyRequest = z.infer<typeof createCompanySchema>;

/**
 * GET /companies query — the repository's `search(query)` read served
 * server-side (case-insensitive name match; omitted/empty disables it).
 */
export const companyListQuerySchema = z.object({
  query: z.string().optional(),
});

export type CompanyListQuery = z.infer<typeof companyListQuerySchema>;

/** Partial update — every create field optional (repository update input). */
export const updateCompanySchema = createCompanySchema.partial();

export type UpdateCompanyRequest = z.infer<typeof updateCompanySchema>;
