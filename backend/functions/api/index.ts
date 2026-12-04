import { Hono } from "hono";

import { getSession, unauthorizedResponse } from "../../lib/auth";
import { corsPreflightResponse, withCors } from "../../lib/cors";
import { applicationsRoutes } from "./routes/applications";
import { companiesRoutes } from "./routes/companies";
import { dashboardRoutes } from "./routes/dashboard";
import { profileRoutes } from "./routes/profile";
import { timelineRoutes } from "./routes/timeline";

/**
 * Data API Function — Stage 9 Phase 9.1a.
 *
 * One Function hosts every data endpoint (companies, applications, timeline,
 * dashboard, profile) behind a single `EXPO_PUBLIC_API_URL`; Better Auth's
 * auth surface stays on the separate `auth` Function. Sessions are verified
 * server-side per request (D4) using the shared Better Auth instance — the
 * Expo client's `expoClient` plugin carries the session cookie from
 * `expo-secure-store` on every request, so `getSession` resolves identity
 * from the request headers exactly as the auth Function's routes do.
 *
 * CORS: Hono serves neither preflights nor `Access-Control-Allow-Origin`
 * (same as Better Auth's router), so the shared lib/cors helpers handle
 * OPTIONS and stamp responses, identical to the auth Function.
 *
 * Stage 9.1a ships the authenticated stub (`GET /health`) proving the
 * session roundtrip; the endpoint matrix lands in 9.1b/9.1c.
 */

type Env = {
  Variables: {
    /** Derived from the verified session — never from client input (D4). */
    userId: string;
  };
};

const app = new Hono<Env>();

/**
 * Session guard: resolves the Better Auth session and stashes `userId` for
 * the handlers, or short-circuits with the shared unauthorized shape.
 */
app.use("*", async (c, next) => {
  const session = await getSession(c.req.raw);
  if (!session) {
    return unauthorizedResponse();
  }
  c.set("userId", session.user.id);
  await next();
});

/** Authenticated stub endpoint proving the client→Function session roundtrip. */
app.get("/health", (c) => {
  return c.json({ ok: true, userId: c.get("userId") });
});

/** Phase 9.1b endpoint groups — companies, applications (incl. atomic status). */
app.route("/", companiesRoutes);
app.route("/", applicationsRoutes);
/** Phase 9.1c endpoint groups — timeline, dashboard, profile read. */
app.route("/", timelineRoutes);
app.route("/", dashboardRoutes);
app.route("/", profileRoutes);

app.notFound((c) => {
  return c.json({ error: { code: "not_found", message: "Unknown API route." } }, 404);
});

app.onError((error, c) => {
  console.error("[api] unhandled error:", error);
  return c.json({ error: { code: "internal_error", message: "Unexpected server error." } }, 500);
});

export default {
  fetch(request: Request): Promise<Response> | Response {
    if (request.method === "OPTIONS") {
      return corsPreflightResponse(request);
    }
    return Promise.resolve(app.fetch(request)).then((response) => withCors(request, response));
  },
};
