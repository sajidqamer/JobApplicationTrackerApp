/**
 * Shared CORS / trusted-origin plumbing — Stage 9 Phase 9.1a.
 *
 * Extracted from `backend/functions/auth/index.ts` so every Neon Function
 * applies the identical origin rule set and CORS header treatment. Keep the
 * patterns in sync with Better Auth's `trustedOrigins` in lib/auth (the auth
 * server plugin validates origins itself; these patterns gate this layer).
 *
 * Native Expo requests carry `expo-origin` (mapped onto Origin by the
 * expo() server plugin) and no browser CORS rules apply, but the web render
 * makes cross-origin fetches from the Expo dev server, which need a 204
 * preflight and CORS headers on actual responses.
 */

/** Mirrors the trustedOrigins rule set in lib/auth (keep in sync). */
const TRUSTED_ORIGIN_PATTERNS: RegExp[] = [
  /^jobapptracker:\/\//,
  /^exp:\/\//,
  /^exp\+jobapptracker:\/\//,
  /^https?:\/\/localhost(:\d+)?$/,
];

export function trustedOrigin(request: Request): string | null {
  const raw = request.headers.get("origin") ?? request.headers.get("expo-origin");
  if (!raw) {
    return null;
  }
  return TRUSTED_ORIGIN_PATTERNS.some((pattern) => pattern.test(raw)) ? raw : null;
}

function corsHeaders(origin: string): Record<string, string> {
  return {
    "Access-Control-Allow-Origin": origin,
    // Session cookies are the auth transport, so credentialed CORS is
    // required for browser clients to hold the session.
    "Access-Control-Allow-Credentials": "true",
    Vary: "Origin",
  };
}

/** Standard preflight response (204) for a trusted origin; 400 otherwise. */
export function corsPreflightResponse(request: Request): Response {
  const origin = trustedOrigin(request);
  if (!origin) {
    return new Response(null, { status: 400 });
  }
  return new Response(null, {
    status: 204,
    headers: {
      ...corsHeaders(origin),
      "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
      "Access-Control-Allow-Headers":
        "content-type, authorization, expo-origin, x-skip-oauth-proxy",
      "Access-Control-Max-Age": "86400",
    },
  });
}

/** Copies the CORS headers for the request's origin onto a response. */
export function withCors(request: Request, response: Response): Response {
  const origin = trustedOrigin(request);
  if (!origin) {
    return response;
  }
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(corsHeaders(origin))) {
    headers.set(name, value);
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
