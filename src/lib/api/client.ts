import { Platform } from "react-native";

import { authClient } from "@/lib/auth/client";

/**
 * Session-aware fetch client for the data API — Stage 9 Phase 9.2 (plan
 * Group 6, D2/D3).
 *
 * The neon repositories call `apiRequest` instead of `fetch` directly: it
 * resolves the base URL from the recorded `EXPO_PUBLIC_API_URL` convention
 * (one URL for the whole data API; the dev-branch Function URL is the
 * Stage 9 default, mirroring `src/lib/auth/client.ts` — never a connection
 * string, D3), attaches the Better Auth session, and maps every failure
 * onto a typed `ApiError` whose `message` is user-presentable.
 *
 * Session transport (the `session.tsx` idiom): the `expoClient` plugin
 * persists the session cookie in SecureStore and exposes it via
 * `authClient.getCookie()` — the documented way to authenticate a custom
 * fetch against a Better Auth backend. On web the browser's own cookie jar
 * is the transport, so the request carries `credentials: "include"` and the
 * shared CORS helpers on the Function answer with Allow-Credentials.
 *
 * Error mapping mirrors `toAuthResult` in `src/features/auth/session.tsx`:
 * fetch-level failures (no HTTP response — network down, DNS, TLS) surface
 * as the friendly offline message; HTTP errors carry the server's handled
 * error shape (`{ error: { code, message, fields? } }`).
 */

/** Public HTTPS URL of the `api` Neon Function (not a credential). */
const DEV_API_URL = "https://br-royal-sky-beo81k44-api.compute.c-9.us-east-2.aws.neon.tech";

export function getApiBaseUrl(): string {
  return process.env.EXPO_PUBLIC_API_URL ?? DEV_API_URL;
}

/** Fetch-level failure (network down, DNS, TLS) — no HTTP response arrived. */
export const NETWORK_DOWN_MESSAGE =
  "Could not reach the server. Check your internet connection and try again.";

/** Session-expiry message — Better Auth sessions are server-side (7-day expiry). */
const SESSION_EXPIRED_MESSAGE = "Your session has expired. Please sign in again.";

/** Typed API failure: HTTP status plus the server's handled error shape. */
export class ApiError extends Error {
  /** HTTP status; 0 means the request never reached the server (network down). */
  readonly status: number;
  /** Server error code (`validation_error`, `not_found`, …) when present. */
  readonly code?: string;
  /** Per-field messages from a 400 `validation_error`, when present. */
  readonly fields?: Record<string, string>;

  constructor(message: string, status: number, code?: string, fields?: Record<string, string>) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

/** Server error body: the handled shape every api Function failure returns. */
interface ErrorBody {
  error?: { code?: string; message?: string; fields?: Record<string, string> };
}

/**
 * One authenticated request to the data API. Returns the parsed JSON body
 * (2xx) or throws `ApiError` (everything else, including network failure).
 */
export async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const url = `${getApiBaseUrl().replace(/\/$/, "")}${path}`;
  const headers: Record<string, string> = {
    accept: "application/json",
    ...((init?.headers as Record<string, string>) ?? {}),
  };
  const options: RequestInit = { ...init, headers };

  if (Platform.OS === "web") {
    // Web render: the browser cookie jar is the session transport; the
    // Function's CORS layer answers Allow-Credentials for trusted origins.
    options.credentials = "include";
  } else {
    // Native: the expoClient plugin persists the session cookie in
    // SecureStore; getCookie() returns it as a ready `Cookie` header value
    // ("" when signed out — an empty header is omitted, the 401 shape then
    // surfaces through the normal error path).
    const cookie = await authClient.getCookie();
    if (cookie) {
      headers.cookie = cookie;
    }
  }

  let response: Response;
  try {
    response = await fetch(url, options);
  } catch {
    // No HTTP response arrived — network down, DNS, TLS (session.tsx idiom).
    throw new ApiError(NETWORK_DOWN_MESSAGE, 0);
  }

  if (!response.ok) {
    let body: ErrorBody = {};
    try {
      body = (await response.json()) as ErrorBody;
    } catch {
      // Non-JSON failure body — fall through to the status-derived message.
    }
    const expired = response.status === 401;
    throw new ApiError(
      expired
        ? SESSION_EXPIRED_MESSAGE
        : (body.error?.message ?? `Request failed (${response.status}).`),
      response.status,
      body.error?.code,
      body.error?.fields,
    );
  }

  try {
    return (await response.json()) as T;
  } catch {
    throw new ApiError("The server returned an unreadable response.", response.status);
  }
}
