import { betterAuth } from "better-auth";
import { expo } from "@better-auth/expo";
import { drizzleAdapter } from "better-auth/adapters/drizzle";

import { db } from "../db";
import { user, session, account, verification } from "../../db/schema/better-auth";
import { profiles } from "../../db/schema/profiles";

/**
 * Better Auth instance — Stage 8 Phase 8.3, shared across Functions in
 * Stage 9 Phase 9.1a.
 *
 * Self-managed Better Auth (user decision, 2026-12-04): Neon Managed Better
 * Auth cannot serve the native Expo app — its client packages are web-only
 * (no React Native export on @neon/auth) and its fixed server plugin set has
 * no `expo()` plugin, which Better Auth's official Expo integration requires
 * server-side. The neon-auth skill routes that case to self-managed Better
 * Auth keeping Lakebase Postgres, hosted on a Neon Function next to the
 * dev-branch database (tech-stack §2.3).
 *
 * Email/password only (Stage 8 D7) — no forgot-password, no social sign-in.
 *
 * The auth Function uses this instance as its whole handler surface; the
 * Stage 9 data Functions use it server-side to verify sessions (D4 — every
 * data endpoint derives `userId` from the verified session, never from
 * client-supplied input).
 *
 * Locally (schema generation, `neon dev` without a value) baseURL falls
 * back to Better Auth's default.
 */
export const auth = betterAuth({
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL,
  // basePath stays Better Auth's default (`/api/auth`): the CLIENT derives
  // its request path the same way (baseURL + default `/api/auth` + route),
  // so both sides must agree. An earlier `basePath: ""` attempt made the
  // function serve `/sign-up/email` at the root while the app called
  // `/api/auth/sign-up/email` — every client request 404'd (function
  // request logs, 2026-12-04). The function root still routes everything
  // to the handler; the API lives under `/api/auth/*` by contract.
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: { user, session, account, verification },
  }),
  emailAndPassword: {
    enabled: true,
  },
  // Every auth user gets a `profiles` row (Phase 9.1b fix): profiles.id is
  // the Better Auth user id and EVERY ownership column in the domain schema
  // references it — without this hook, insert operations were blocked.
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          await db
            .insert(profiles)
            .values({ id: user.id, fullName: user.name ?? "" })
            .onConflictDoNothing();
        },
      },
    },
  },
  plugins: [expo()],
  // The Expo client sends `expo-origin` (mapped onto Origin by the expo()
  // server plugin) instead of a real Origin header. Trusted origins must
  // cover every dev context the app runs in:
  // - `jobapptracker://` — the app's deep-link scheme (dev/production builds)
  // - `exp://…` — Expo Go on a device/emulator (dev server URL)
  // - `exp+jobapptracker://…` — expo-dev-client scheme form
  // - `http://localhost:<port>` — the web render (expoClient derives the
  //   origin from the running dev server there)
  trustedOrigins: [
    "jobapptracker://",
    "jobapptracker://*",
    "exp://",
    "exp://**",
    "exp+jobapptracker://",
    "exp+jobapptracker://**",
    "http://localhost:*",
    "http://localhost:**",
    "https://localhost:*",
    "https://localhost:**",
  ],
});

/**
 * Session verification for the data Functions — Stage 9 Phase 9.1a (D4).
 *
 * The Expo client's `expoClient` plugin carries the session cookie from
 * `expo-secure-store` on every request, so `auth.api.getSession` resolves
 * identity from the request headers exactly as the auth Function's own
 * routes do. Returns `null` when unauthenticated; callers respond with the
 * unauthorized shape.
 */
export async function getSession(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  return session ?? null;
}

/** The unauthorized response shape shared by every data endpoint. */
export function unauthorizedResponse(): Response {
  return Response.json(
    { error: { code: "unauthorized", message: "Authentication required." } },
    { status: 401 },
  );
}
