/**
 * Object Storage helper — Stage 9 Phase 9.3 (plan Group 7).
 *
 * One private bucket ("media", declared in neon.ts) serving both profile
 * avatars and company logos. Module-scope S3 client reused across requests
 * on the same isolate, mirroring lib/db.ts's pool pattern; credentials,
 * endpoint, and region come from the AWS-standard env vars the runtime
 * injects for storage-enabled branches (`AWS_ACCESS_KEY_ID`,
 * `AWS_SECRET_ACCESS_KEY`, `AWS_ENDPOINT_URL_S3`, `AWS_REGION`) — no
 * connection strings in code, and `forcePathStyle` is required for Neon's
 * path-style S3 addressing (neon-object-storage skill).
 *
 * Security posture (D3/D4, tech-stack §11.1, validation.md §3):
 * - the bucket is private — every read is a short-lived presigned GET URL
 *   minted server-side for an owner-scoped key; the signature travels in
 *   the query string, no long-lived credentials ever reach the client;
 * - keys are always derived here from the session user (and, for logos,
 *   the ownership-verified company id) — never accepted from the client;
 * - content type and size are validated against the allowlists below.
 */

import { randomUUID } from "node:crypto";

import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

/** Path-style addressing is required; the rest resolves from AWS_* env. */
const s3 = new S3Client({ forcePathStyle: true });

/** The single private bucket declared in neon.ts (branch-scoped). */
const BUCKET = "media";

/** Presigned-GET lifetime: short-lived by design; hooks refetch on focus. */
const DOWNLOAD_TTL_SECONDS = 60 * 60;

/** Allowed upload content types → canonical file extension for keys. */
const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

/** Upload size caps (bytes) — 5 MB is generous for a 1:1 compressed pick. */
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

/** True when the upload's declared type is one we accept. */
export function isAllowedImageType(contentType: string): boolean {
  return contentType in ALLOWED_IMAGE_TYPES;
}

/**
 * Key for a new image version: `<prefix>/<uuid>.<ext>`. Every upload writes
 * a fresh key and the caller repoints the DB column (and deletes the old
 * object), so cached/CDN reads of a stale URL can never show the wrong
 * image (neon-object-storage skill, cache guidance).
 */
export function newImageKey(prefix: string, contentType: string): string {
  const extension = ALLOWED_IMAGE_TYPES[contentType] ?? ".bin";
  return `${prefix}/${randomUUID()}${extension}`;
}

/** Owner-scoped prefix: avatars live under the session user's own subtree. */
export function avatarKeyPrefix(userId: string): string {
  return `avatars/${userId}`;
}

/** Owner-scoped prefix: logos under owner + company id (verified server-side). */
export function logoKeyPrefix(userId: string, companyId: string): string {
  return `logos/${userId}/${companyId}`;
}

/** PUT the bytes; body arrives fully buffered (uploads are ≤ 5 MB). */
export async function putImage(
  key: string,
  body: Uint8Array,
  contentType: string,
): Promise<void> {
  await s3.send(
    new PutObjectCommand({ Bucket: BUCKET, Key: key, Body: body, ContentType: contentType }),
  );
}

/**
 * DELETE an obsolete object (replaced avatar/logo, cleared avatar, deleted
 * company). Missing keys are not errors — cleanup never blocks the caller.
 */
export async function deleteImage(key: string): Promise<void> {
  try {
    await s3.send(new DeleteObjectCommand({ Bucket: BUCKET, Key: key }));
  } catch (cause) {
    console.error(`[storage] delete failed for ${key}:`, cause);
  }
}

/**
 * Credential-free read URL: a presigned GET for the owner-scoped key
 * (signature in the query string, not credentials). Minted per response —
 * cheap local signing, and each fetch issues fresh URLs so the TTL never
 * strands a rendered image.
 */
export async function presignImageUrl(key: string): Promise<string> {
  return getSignedUrl(s3, new GetObjectCommand({ Bucket: BUCKET, Key: key }), {
    expiresIn: DOWNLOAD_TTL_SECONDS,
  });
}
