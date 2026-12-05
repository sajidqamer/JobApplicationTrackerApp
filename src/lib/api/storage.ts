import type { Company, UserProfile } from "@/types";
import { apiRequest } from "@/lib/api/client";

/**
 * Image-upload API layer — Stage 9 Phase 9.3 (plan Group 7, D2).
 *
 * Avatar and logo writes are deliberately NOT repository methods (the
 * ProfileRepository stays read-only and the company interfaces gain no
 * upload methods): uploads go through dedicated Function endpoints —
 * `POST/DELETE /profile/avatar`, `POST /companies/:id/logo` — which derive
 * the storage key from the verified session server-side (never from the
 * client) and return the updated profile/company with its presigned
 * `avatarUrl`/`logoUrl`. Reuses `apiRequest` for the session transport and
 * `ApiError` mapping.
 *
 * Transport is base64 JSON, not multipart FormData: React Native's
 * multipart fetch proved unreliable in Expo Go (device QA, 2026-12-05 —
 * every upload died as a fetch-level failure before reaching the server),
 * while base64 rides the identical session/JSON path as every other
 * endpoint on all platforms. The picker supplies the bytes itself
 * (`base64: true`), so no platform-specific file reads are needed.
 */

/** Picked image from `expo-image-picker` — the fields the upload needs. */
export interface PickedImage {
  /** Base64 image bytes (picker `base64: true`; data-URL prefix tolerated server-side). */
  base64: string;
  /** Declared mime type; validated against the server's allowlist. */
  mimeType: string;
}

/** Upload the picked avatar for the session user; resolves the updated profile. */
export async function uploadAvatar(image: PickedImage): Promise<UserProfile> {
  return apiRequest<UserProfile>("/profile/avatar", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ base64: image.base64, mimeType: image.mimeType }),
  });
}

/** Clear the session user's avatar (server deletes the obsolete object). */
export async function deleteAvatar(): Promise<UserProfile> {
  return apiRequest<UserProfile>("/profile/avatar", { method: "DELETE" });
}

/** Upload a logo for one of the user's own companies; resolves the updated company. */
export async function uploadCompanyLogo(companyId: string, image: PickedImage): Promise<Company> {
  return apiRequest<Company>(`/companies/${companyId}/logo`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ base64: image.base64, mimeType: image.mimeType }),
  });
}
