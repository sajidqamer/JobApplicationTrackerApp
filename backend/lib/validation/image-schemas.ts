/**
 * Image upload contract — Stage 9 Phase 9.3 (plan Group 7).
 *
 * The avatar/logo upload bodies carry the picked image as base64 + its mime
 * type rather than multipart FormData: React Native's multipart fetch
 * proved unreliable in Expo Go (device QA, 2026-12-05 — every upload died
 * as a fetch-level failure before reaching the server), while base64 JSON
 * rides the same session/JSON path as every other endpoint on all
 * platforms. The server still derives keys and validates type/size —
 * base64 changes only the transport, never the authorization model
 * (tech-stack §11.1).
 */

import { z } from "zod";

export const imageUploadSchema = z.object({
  /** Base64 image bytes (a `data:` URL prefix, if present, is stripped server-side). */
  base64: z.string().min(1, "Image data is required"),
  /** Declared content type — validated against the server's image allowlist. */
  mimeType: z.string().min(1, "Image type is required"),
});

export type ImageUploadRequest = z.infer<typeof imageUploadSchema>;
