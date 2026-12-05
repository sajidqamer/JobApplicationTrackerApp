import { defineConfig } from "@neon/config/v1";

export default defineConfig({
  // Managed Better Auth is provisioned on the branches (from the Neon init)
  // but is deliberately NOT used by the app: its client packages are
  // web-only and its server plugin set cannot serve Better Auth's Expo
  // integration. The app authenticates against the self-managed Better Auth
  // server deployed by the `auth` function below (Stage 8 decision, see
  // specs/progress.md §7). The managed service stays enabled-but-unused.
  auth: false,
  // Object Storage (Phase 9.3): one private bucket serving both profile
  // avatars and company logos — keys are namespaced by kind and owner
  // (`avatars/<userId>/…`, `logos/<userId>/<companyId>/…`), never public.
  // Reads go through short-lived presigned URLs minted server-side by the
  // data-api Function (owner-scoped download — validation.md §3), so the
  // bucket itself stays private. Declared here rather than created ad hoc
  // via MCP so branch provisioning stays in IaC: new branches inherit the
  // bucket at `neon checkout` time and `neon deploy` keeps it reconciled.
  buckets: {
    media: {},
  },
  functions: {
    // slug is the permanent identity in the invocation URL — ^[a-z0-9]{1,20}$
    // The data API hosts companies/applications/timeline/dashboard/profile
    // under one URL (Stage 9 decision, see specs/progress.md §7): a single
    // `EXPO_PUBLIC_API_URL` per environment, no per-endpoint Functions.
    // `DATABASE_URL` is injected by the runtime — no env to declare.
    api: {
      name: "data api",
      source: "backend/functions/api/index.ts",
      env: {
        // The api Function imports the shared Better Auth instance for
        // server-side session verification, so it needs the same secret —
        // and the same https baseURL: Better Auth derives the cookie name
        // (`__Secure-` prefix) from baseURL, and without it getSession
        // looked for a differently-named cookie and every request 401'd.
        BETTER_AUTH_SECRET: { value: process.env.BETTER_AUTH_SECRET, required: true },
        BETTER_AUTH_URL: { value: process.env.BETTER_AUTH_URL, required: true },
      },
    },
    auth: {
      name: "better auth",
      source: "backend/functions/auth/index.ts",
      env: {
        BETTER_AUTH_SECRET: { value: process.env.BETTER_AUTH_SECRET, required: true },
        // Public invocation URL of this function — no path suffix; the
        // Better Auth handler serves every path from the function root.
        BETTER_AUTH_URL: { value: process.env.BETTER_AUTH_URL, required: true },
      },
    },
  },
  // Branch policy: per-branch tuning
  branch: (branch) => {
    if (branch.isDefault) {
      // Default branch: no overrides, uses project defaults
      return {};
    }
    if (!branch.exists) {
      // Dedicated long-lived dev branch: Stage 8–9 work spans multiple days, so
      // give it a longer TTL than scratch branches (7d could delete it mid-stage).
      if (branch.name === "development") {
        return { ttl: "30d" };
      }
      // Other new non-default branches: scratch branches auto-expire
      // Run `neon checkout <name>` to create a new branch with these settings
      return { ttl: "7d" };
    }
    // Existing branch: no changes
    return {};
  },
});
