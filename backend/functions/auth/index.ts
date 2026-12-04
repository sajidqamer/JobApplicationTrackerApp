import { auth } from "./auth";
import { corsPreflightResponse, withCors } from "../../lib/cors";

/**
 * Neon Function entry — Stage 8 Phase 8.3; CORS extracted to
 * `backend/lib/cors` in Stage 9 Phase 9.1a.
 *
 * A function is any default export with a `fetch(request)` method returning
 * a `Response` (neon-functions skill). Better Auth's `handler` is exactly
 * that shape: the whole function surface is the Better Auth API
 * (`/sign-in/email`, `/sign-up/email`, `/get-session`, `/sign-out`, …),
 * which the Expo client talks to directly.
 *
 * CORS lives here because Better Auth's router serves neither preflights
 * nor `Access-Control-Allow-Origin` itself; the shared lib/cors helpers now
 * serve the identical behavior for every Function.
 *
 * Requests are authenticated by Better Auth sessions (cookie transport
 * handled by the Expo client plugin); Stage 9 APIs re-verify identity
 * server-side per tech-stack §8.
 */

export default {
  fetch(request: Request): Promise<Response> | Response {
    if (request.method === "OPTIONS") {
      return corsPreflightResponse(request);
    }

    return auth.handler(request).then((response) => withCors(request, response));
  },
};
