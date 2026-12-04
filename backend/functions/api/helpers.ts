/**
 * Data-API handler helpers — Stage 9 Phase 9.1b.
 *
 * Small pieces shared by the api Function's route modules: the Hono env
 * typing, the handled error shapes (validation failures must never surface
 * as 500s — validation.md §1), and the row→domain serializers that turn
 * Drizzle rows into the app's domain types (D2 contract preservation).
 *
 * Serializers omit nullish optional fields rather than sending `null`, so
 * the client's optional properties (`location?`, `notes?`, …) behave exactly
 * like the mock repository's objects. Storage keys (`logo_key`) never leave
 * the server — companies serialize without any key field (tech-stack §11.1);
 * the `logoUrl` mapping arrives with Phase 9.3.
 */

import type { Context } from "hono";
import type { z } from "zod";

import type { Application, ApplicationEvent, Company } from "../../../src/types";
import { uuidIdSchema } from "../../lib/validation/common";
import type { applicationEvents, applications, companies } from "../../db/schema";

/** Hono env for every data-API route: the session-derived user id (D4). */
export type ApiEnv = {
  Variables: {
    /** Derived from the verified session — never from client input (D4). */
    userId: string;
  };
};

/** 400 with the field-level messages the zod parse produced. */
export function validationError(
  c: Context,
  error: z.ZodError,
): Response {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? issue.path.join(".") : "_";
    if (!(key in fields)) {
      fields[key] = issue.message;
    }
  }
  return c.json(
    {
      error: {
        code: "validation_error",
        message: "The request payload failed validation.",
        fields,
      },
    },
    400,
  );
}

/** 400 for a well-formed-looking but invalid reference (e.g. foreign id). */
export function invalidRequest(
  c: Context,
  code: string,
  message: string,
): Response {
  return c.json({ error: { code, message } }, 400);
}

/** 404 — used for unknown ids AND foreign ids (no existence leak). */
export function notFound(c: Context, message = "Resource not found."): Response {
  return c.json({ error: { code: "not_found", message } }, 404);
}

/**
 * Param-id guard: returns the id when it is a well-formed UUID, else responds
 * 400 with the handled `invalid_id` shape (validation.md §1 — malformed ids
 * never reach Drizzle as a 500).
 */
export function parseIdParam(c: Context): string | Response {
  const id = c.req.param("id") ?? "";
  const parsed = uuidIdSchema.safeParse(id);
  if (!parsed.success) {
    return invalidRequest(c, "invalid_id", "Invalid id.");
  }
  return id;
}

const iso = (value: Date | string): string =>
  value instanceof Date ? value.toISOString() : new Date(value).toISOString();

type CompanyRow = typeof companies.$inferSelect;

/** DB row → `Company` domain object; `logo_key` is never exposed. */
export function toCompany(row: CompanyRow): Company {
  const company: Company = {
    id: row.id,
    name: row.name,
    createdAt: iso(row.createdAt),
    updatedAt: iso(row.updatedAt),
  };
  if (row.websiteUrl != null) company.websiteUrl = row.websiteUrl;
  if (row.location != null) company.location = row.location;
  if (row.notes != null) company.notes = row.notes;
  // logoUrl mapping (from logo_key) arrives with Phase 9.3.
  return company;
}

type ApplicationRow = typeof applications.$inferSelect;

/** DB row → `Application` domain object. */
export function toApplication(row: ApplicationRow): Application {
  const application: Application = {
    id: row.id,
    companyId: row.companyId,
    jobTitle: row.jobTitle,
    workType: row.workType,
    employmentType: row.employmentType,
    appliedAt: iso(row.appliedAt),
    status: row.status,
    createdAt: iso(row.createdAt),
    updatedAt: iso(row.updatedAt),
  };
  if (row.location != null) application.location = row.location;
  if (row.salaryMin != null) application.salaryMin = row.salaryMin;
  if (row.salaryMax != null) application.salaryMax = row.salaryMax;
  if (row.salaryCurrency != null) application.salaryCurrency = row.salaryCurrency;
  if (row.jobUrl != null) application.jobUrl = row.jobUrl;
  if (row.notes != null) application.notes = row.notes;
  return application;
}

type ApplicationEventRow = typeof applicationEvents.$inferSelect;

/** DB row → `ApplicationEvent` domain object. */
export function toApplicationEvent(row: ApplicationEventRow): ApplicationEvent {
  const event: ApplicationEvent = {
    id: row.id,
    applicationId: row.applicationId,
    eventType: row.eventType,
    title: row.title,
    occurredAt: iso(row.occurredAt),
    createdAt: iso(row.createdAt),
  };
  if (row.description != null) event.description = row.description;
  return event;
}
