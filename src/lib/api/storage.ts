import { Platform } from "react-native";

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
 * `ApiError` mapping; only the body is multipart.
 */

/** Picked image from `expo-image-picker` — the fields the upload needs. */
export interface PickedImage {
  /** Local file/blob/data URI as returned by the picker. */
  uri: string;
  /** Declared mime type (picker-provided, or derived from the extension). */
  mimeType: string | null;
}

/**
 * Build the multipart form carrying the picked image. Native RN sends a
 * `{ uri, name, type }` part (the platform way to reference a local file);
 * web sends a real Blob fetched from the picker URI. The content type must
 * NOT be set on the request itself — the runtime appends the multipart
 * boundary.
 */
async function buildImageForm(image: PickedImage, fileName: string): Promise<FormData> {
  const form = new FormData();
  if (Platform.OS === "web") {
    const blob = await fetch(image.uri).then((response) => response.blob());
    form.append("file", blob, fileName);
  } else {
    form.append("file", { uri: image.uri, name: fileName, type: image.mimeType } as any);
  }
  return form;
}

/** Extension from the picker's uri when available (e.g. "jpg" → ".jpg"). */
function extensionOf(uri: string): string {
  const match = /\.([a-zA-Z0-9]+)(?:[?#].*)?$/.exec(uri);
  return match ? `.${match[1]}` : "";
}

function fileNameFor(image: PickedImage, base: string): string {
  return `${base}${extensionOf(image.uri)}`;
}

/** Upload the picked avatar for the session user; resolves the updated profile. */
export async function uploadAvatar(image: PickedImage): Promise<UserProfile> {
  return apiRequest<UserProfile>("/profile/avatar", {
    method: "POST",
    body: await buildImageForm(image, fileNameFor(image, "avatar")),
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
    body: await buildImageForm(image, fileNameFor(image, "logo")),
  });
}
