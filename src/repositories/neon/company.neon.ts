/**
 * Neon company repository — Stage 9 Phase 9.2 (plan Group 6, D2).
 *
 * Implements `CompanyRepository` against the Phase 9.1b endpoints. The
 * guarded delete keeps the roadmap Phase 7.7 contract verbatim: the server
 * refuses with the typed `{ ok: false, reason: "has_applications",
 * applicationCount }` shape (D2 `DeleteCompanyResult`) and the repository
 * returns it unchanged — a blocked delete is returned, never thrown.
 *
 * `getById`/`update` return null on 404 (unknown **and** foreign ids are
 * indistinguishable server-side — no existence leak); unexpected failures
 * throw `ApiError`, which the feature hooks surface through their existing
 * error states. The server serializes companies without any storage key
 * (`logo_key` never leaves the server; the `logoUrl` mapping arrives with
 * Phase 9.3), so the domain shape is already exact.
 */

import type { Company, CreateCompanyInput, UpdateCompanyInput } from "@/types";
import type { CompanyRepository, DeleteCompanyResult } from "@/repositories/interfaces";
import { ApiError, apiRequest } from "@/lib/api/client";

export const neonCompanyRepository: CompanyRepository = {
  async getAll() {
    return apiRequest<Company[]>("/companies");
  },

  async getById(id) {
    try {
      return await apiRequest<Company>(`/companies/${id}`);
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 404) {
        return null;
      }
      throw cause;
    }
  },

  async search(query: string) {
    const needle = query.trim();
    const serialized = needle === "" ? "" : `?query=${encodeURIComponent(needle)}`;
    return apiRequest<Company[]>(`/companies${serialized}`);
  },

  async create(input: CreateCompanyInput) {
    // Server assigns id/stamps. `logoKey` is deliberately not a client
    // field (Phase 9.3 assigns storage keys server-side).
    return apiRequest<Company>("/companies", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input),
    });
  },

  async update(id, input: UpdateCompanyInput) {
    try {
      return await apiRequest<Company>(`/companies/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(input),
      });
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 404) {
        return null;
      }
      throw cause;
    }
  },

  async delete(id) {
    try {
      // 200 carries the typed result: { ok: true } or the has_applications
      // refusal — returned verbatim, never thrown (D2 contract).
      return await apiRequest<DeleteCompanyResult>(`/companies/${id}`, { method: "DELETE" });
    } catch (cause) {
      // Mock semantics: deleting an absent company is a no-op success.
      if (cause instanceof ApiError && cause.status === 404) {
        return { ok: true };
      }
      throw cause;
    }
  },
};
