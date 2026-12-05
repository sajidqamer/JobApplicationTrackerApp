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
 * the server — companies serialize `logo_key` as an owner-scoped presigned
 * `logoUrl` (Phase 9.3), exactly like the profile's `avatar_key` mapping.
 */

import type { Context } from "hono";
import type { z } from "zod";

import type { Application, ApplicationEvent, Company } from "../../../src/types";
import { MAX_IMAGE_BYTES, isAllowedImageType, presignImageUrl } from "../../lib/storage";
import { imageUploadSchema } from "../../lib/validation";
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
export function validationError(c: Context, error: z.ZodError): Response {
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
export function invalidRequest(c: Context, code: string, message: string): Response {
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

/**
 * DB row → `Company` domain object; `logo_key` is never exposed — when a
 * logo exists it is serialized as an owner-scoped, credential-free presigned
 * `logoUrl` (Phase 9.3, same mapping as the profile's `avatar_key`). The
 * presign is local SigV4 computation, so the async hop is cheap even on
 * list responses.
 */
export async function toCompany(row: CompanyRow): Promise<Company> {
  const company: Company = {
    id: row.id,
    name: row.name,
    createdAt: iso(row.createdAt),
    updatedAt: iso(row.updatedAt),
  };
  if (row.websiteUrl != null) company.websiteUrl = row.websiteUrl;
  if (row.location != null) company.location = row.location;
  if (row.notes != null) company.notes = row.notes;
  if (row.logoKey) {
    try {
      company.logoUrl = await presignImageUrl(row.logoKey);
    } catch (cause) {
      // An unusable object must not 500 the whole list — the logo simply
      // stays absent (the optional field behaves like the mock's undefined).
      console.error(`[api] logo presign failed for ${row.id}:`, cause);
    }
  }
  return company;
}

/**
 * Extract + validate one base64 image upload (Phase 9.3). Every upload
 * route uses this so type/size enforcement is identical for avatars and
 * logos; failures return the handled 400 shapes (validation.md §3 —
 * oversized/malformed files never surface as 500s). The transport is
 * base64 JSON, not multipart: RN multipart fetch proved unreliable in
 * Expo Go (device QA), and base64 rides the same session/JSON path as
 * every other endpoint.
 */
export async function readImageUpload(
  c: Context,
  kindLabel: string,
): Promise<{ bytes: Uint8Array; contentType: string } | Response> {
  const body = await c.req.json().catch(() => null);
  const parsed = imageUploadSchema.safeParse(body);
  if (!parsed.success) {
    return invalidRequest(c, "invalid_upload", `The ${kindLabel} upload payload is invalid.`);
  }
  if (!isAllowedImageType(parsed.data.mimeType)) {
    return invalidRequest(c, "invalid_file", "Unsupported image type. Use JPEG, PNG, or WebP.");
  }
  // Tolerate a data-URL prefix ("data:image/jpeg;base64,") from any client.
  const raw = parsed.data.base64.replace(/^data:[^;]+;base64,/, "");
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(raw)) {
    return invalidRequest(c, "invalid_upload", "The image data could not be decoded.");
  }
  const bytes = new Uint8Array(Buffer.from(raw, "base64"));
  if (bytes.length === 0) {
    return invalidRequest(c, "invalid_upload", "The image data could not be decoded.");
  }
  if (bytes.length > MAX_IMAGE_BYTES) {
    return invalidRequest(c, "file_too_large", "Image is too large. Choose one under 5 MB.");
  }
  return { bytes, contentType: parsed.data.mimeType };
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
