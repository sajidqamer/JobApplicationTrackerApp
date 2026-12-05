/**
 * Neon application repository — Stage 9 Phase 9.2 (plan Group 6, D2).
 *
 * Implements `ApplicationRepository` against the Phase 9.1b/9.1c endpoints
 * (one `api` Function behind `EXPO_PUBLIC_API_URL`), satisfying the
 * interface exactly:
 *
 * - The composed `list()` maps 1:1 onto `GET /applications` — search
 *   (job title + company name), status filter, and `appliedAt` sort are
 *   composed server-side; an omitted `sort` leaves the server's natural
 *   order (oldest created first), the same order the mock returns.
 * - `search`/`filterByStatus`/`sortBy` are one-line delegates, exactly as
 *   the Stage 7 mock does (behavior identical to Stage 5).
 * - `updateStatus` is the Phase 9.1 server transaction (`POST
 *   /applications/:id/status`): the row update + timeline append happen in
 *   one server-side transaction (mission §8.5); the client never composes
 *   the event.
 * - `getById`/`update` return null on 404 (unknown **and** foreign ids are
 *   indistinguishable server-side — no existence leak); unexpected
 *   failures throw `ApiError` with a user-presentable message, which the
 *   feature hooks surface through their existing error states.
 *
 * Session/auth: every request carries the Better Auth session via
 * `src/lib/api/client.ts`; the server derives `userId` from the verified
 * session (D4) — no client-side identity is ever sent.
 */

import type {
  Application,
  ApplicationEvent,
  ApplicationListOptions,
  ApplicationSortOrder,
  ApplicationStatus,
  ApplicationStatusFilter,
  CreateApplicationInput,
  UpdateApplicationInput,
} from "@/types";
import type { ApplicationRepository } from "@/repositories/interfaces";
import { ApiError, apiRequest } from "@/lib/api/client";

/** 404 → null mapper: not found (and foreign ids, same 404) are absent. */
function nullOnNotFound(cause: unknown): null {
  if (cause instanceof ApiError && cause.status === 404) {
    return null;
  }
  throw cause;
}

/** Serialize composed-list options onto the server's query contract. */
function listQueryString(options?: ApplicationListOptions): string {
  const { query, status, sort, companyId } = options ?? {};
  const params = new URLSearchParams();
  if (query && query.trim() !== "") params.set("query", query.trim());
  if (status && status !== "all") params.set("status", status);
  if (sort) params.set("sort", sort);
  if (companyId) params.set("companyId", companyId);
  const serialized = params.toString();
  return serialized === "" ? "" : `?${serialized}`;
}

export const neonApplicationRepository: ApplicationRepository = {
  async getAll() {
    return apiRequest<Application[]>("/applications");
  },

  async getById(id) {
    return apiRequest<Application>(`/applications/${id}`).catch(nullOnNotFound);
  },

  async create(input: CreateApplicationInput) {
    // Server assigns id/stamps and validates ownership of `companyId` (a
    // foreign company is the handled 400 `invalid_company` shape).
    return apiRequest<Application>("/applications", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input),
    });
  },

  async update(id, input: UpdateApplicationInput) {
    return apiRequest<Application>(`/applications/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input),
    }).catch(nullOnNotFound);
  },

  async delete(id) {
    try {
      await apiRequest<{ ok: true }>(`/applications/${id}`, { method: "DELETE" });
      return true;
    } catch (cause) {
      // Absent (unknown or foreign) application → nothing deleted, false.
      if (cause instanceof ApiError && cause.status === 404) {
        return false;
      }
      throw cause;
    }
  },

  async updateStatus(id, status: ApplicationStatus) {
    // Atomic server-side: one transaction mutates the row and appends the
    // matching timeline event; no event fields are client-supplied (D1).
    return apiRequest<Application>(`/applications/${id}/status`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status }),
    }).catch(nullOnNotFound);
  },

  async search(query: string) {
    return neonApplicationRepository.list({ query });
  },

  async filterByStatus(status: ApplicationStatusFilter) {
    return neonApplicationRepository.list({ status });
  },

  async sortBy(order: ApplicationSortOrder) {
    return neonApplicationRepository.list({ sort: order });
  },

  async getApplicationsByCompany(companyId: string) {
    return neonApplicationRepository.list({ companyId });
  },

  async list(options?: ApplicationListOptions) {
    return apiRequest<Application[]>(`/applications${listQueryString(options)}`);
  },

  async getEventsByApplication(applicationId: string): Promise<ApplicationEvent[]> {
    try {
      return await apiRequest<ApplicationEvent[]>(`/applications/${applicationId}/events`);
    } catch (cause) {
      // Mock semantics: an absent application has no events ([]), so the
      // detail screen's not-found branch stays driven by the application
      // read, not the events read.
      if (cause instanceof ApiError && cause.status === 404) {
        return [];
      }
      throw cause;
    }
  },
};
