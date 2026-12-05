/**
 * Add-application form schema — Stage 7, roadmap Phase 7.2 (plan Group 3).
 *
 * `jobUrl` accepts empty-or-valid-URL; `appliedAt` is a non-empty
 * date-parseable string produced by the date dialog. Salary fields were
 * added at the user's request (2026-12-05, reversing the Stage 7 D7
 * omission). They stay **strings** in the form (React Hook Form-friendly
 * numeric text inputs; "" = not provided), validated as positive whole
 * numbers here and converted to numbers at submit — mirroring the table's
 * CHECK (min ≤ max) before the record ever reaches the API.
 */
import { z } from "zod";

import { EMPLOYMENT_TYPES, WORK_TYPES } from "./options";

/** Text-input money value: "" stays absent; otherwise a positive integer. */
const moneyString = z
  .string()
  .refine(
    (value) => value === "" || (/^\d+$/.test(value) && value !== "0"),
    "Enter a positive whole number",
  );

export const addApplicationSchema = z
  .object({
    jobTitle: z.string().min(1, "Job title is required"),
    companyId: z.string().min(1, "Select a company"),
    location: z.string().optional(),
    workType: z.enum(WORK_TYPES),
    employmentType: z.enum(EMPLOYMENT_TYPES),
    jobUrl: z.union([z.literal(""), z.url("Enter a valid URL")]).optional(),
    appliedAt: z
      .string()
      .min(1, "Application date is required")
      .refine((value) => !Number.isNaN(new Date(value).getTime()), "Enter a valid date"),
    status: z.enum(["applied", "interview", "offer", "rejected"]),
    salaryMin: moneyString.optional(),
    salaryMax: moneyString.optional(),
    salaryCurrency: z.string().optional(),
    notes: z.string().optional(),
  })
  .refine(
    (data) => {
      const min = data.salaryMin ? Number(data.salaryMin) : null;
      const max = data.salaryMax ? Number(data.salaryMax) : null;
      return min == null || max == null || min <= max;
    },
    { message: "Salary minimum must not exceed the maximum", path: ["salaryMax"] },
  );

export type AddApplicationFormValues = z.infer<typeof addApplicationSchema>;
