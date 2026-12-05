/**
 * Neon profile repository — Stage 9 Phase 9.2 (plan Group 6, D2).
 *
 * Implements `ProfileRepository` against the Phase 9.1c `GET /profile`
 * endpoint: the `profiles` row joined with the Better Auth user row for
 * the session's user (D4). The response is the domain `UserProfile`
 * shape — the storage `avatar_key` never leaves the server (its
 * `avatarUrl` mapping arrives with the Phase 9.3 download path), so no
 * key field can leak client-side. The Stage 9 UI pass adds `update`
 * against `PATCH /profile` (display name and/or date format).
 */

import type { UpdateProfileInput, UserProfile } from "@/types";
import type { ProfileRepository } from "@/repositories/interfaces";
import { apiRequest } from "@/lib/api/client";

export const neonProfileRepository: ProfileRepository = {
  async getProfile() {
    return apiRequest<UserProfile>("/profile");
  },

  async update(input: UpdateProfileInput) {
    return apiRequest<UserProfile>("/profile", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input),
    });
  },
};
