# Stage 9 — Real Data and Release: Implementation Plan

> Stage: 9 (Part B) · Date: 2026-12-05 · Branch: `feature/stage-9-real-data-and-release`
>
> Companion docs: `requirements.md` (scope, dependencies, decisions D1–D8) · `validation.md` (merge gate)
>
> Rules in force: one group at a time; read mission/tech-stack/roadmap before each group; run `npx tsc --noEmit` + `npx expo lint` after meaningful changes; keep the app runnable; update `specs/progress.md` after every completed group; commit tags shown per group; after every `neon deploy`, fold the generated root `.env.local` back into gitignored `backend/.env.local` (D3).

## Group 1 — Branch and planning package (`docs(9.0):`)

1. Create branch `feature/stage-9-real-data-and-release` from `master` (done 2026-12-05).
2. Commit this planning package (`plan.md`, `requirements.md`, `validation.md`) as `docs(9.0):`. Leave `.claude/settings.json` uncommitted.

**Verify:** `git status` clean apart from `.claude/settings.json`; package files committed on the branch; master untouched.

## Group 2 — Phase 9.1a: API foundation (`feat(9.1):`)

1. Read the neon-functions skill for the current Function runtime guidance before writing endpoints (roadmap Phase 9.1; tech-stack §9).
2. Build shared Function plumbing under `backend/lib/`:
   - `backend/lib/auth/` — server-side Better Auth session verification for data Functions (reuse the auth Function's handler/database-adapter pattern); every endpoint resolves `userId` from the verified session (D4) and rejects unauthenticated requests.
   - Shared CORS middleware + trusted-origin checks extracted from `backend/functions/auth/index.ts` so all Functions behave identically.
   - Shared Drizzle/db helper (module-scope pool + `attachDatabasePool`, mirroring the auth Function) for all data Functions.
3. Decide and record the app→API base-URL convention (one `EXPO_PUBLIC_API_URL` per Function vs a prefix scheme) in `specs/progress.md` §7; add the env template entries to `backend/.env.example` (no real values).
4. Stand up one authenticated stub endpoint (e.g. a health/ping Function) and prove the roundtrip end to end.

**Verify:** curl with a real session cookie/token returns 200 from the stub endpoint; curl without a session returns the unauthorized shape; typecheck/lint clean; app still boots.

## Group 3 — Phase 9.1b: Companies + Applications endpoints (`feat(9.1):`)

1. Implement the companies Function: list, detail, create, update, delete — wired to `backend/lib/validation/company-schemas.ts`; every query scoped by the session `userId` (D4); delete returns the typed refusal shape (`has_applications` + count) instead of cascading (D2).
2. Implement the applications Function: list (with `ApplicationListOptions` — query/status/sort composed server-side), detail, create, update, delete — wired to `application-schemas.ts`; ownership-scoped throughout.
3. Implement `updateStatus` as a single Drizzle transaction: application row update + timeline event append; event type/title mapping mirrors the mock's `statusEventType`/`statusEventTitle` semantics; historical events are never deleted (D1).
4. curl-verify the endpoint matrix per contract, including: cross-user probes with a second test user (404/403 on foreign ids), validation failures (422/400 shapes), company-delete refusal when applications exist.

**Verify:** every endpoint returns contract-valid responses; cross-user probes pass; the status-update transaction appends exactly one event and mutates only the target row; typecheck/lint clean.

## Group 4 — Phase 9.1c: Timeline, Dashboard, Profile endpoints (`feat(9.1):`)

1. Implement the timeline endpoints: list events for an application (chronological), create event — wired to `event-schemas.ts`, ownership-scoped.
2. Implement the dashboard endpoint: totals (total/applied/interview/offer) and activity data for 7-day and 30-day windows, computed from `applications` rows — no derived/count columns (tech-stack §7).
3. Implement the profile read endpoint returning the `profileResponseSchema` shape: `avatarUrl` mapped server-side from `profiles.avatar_key`; the storage key never leaves the server.
4. Seed the `development` branch with fixture-equivalent data (companies, applications across all four statuses, timeline events) so the curl checks and later device QA exercise realistic content.

**Verify:** dashboard math matches seeded rows (checked by hand); events list/create respect ownership; profile response never contains `avatar_key`; typecheck/lint clean.

## Group 5 — Phase 9.1 closeout checkpoint (`docs(9.1):`)

1. Full local gate: `npx tsc --noEmit`, `npx expo lint`, `npx prettier --check src specs`.
2. Update `specs/progress.md` §5/§6/§7: Phase 9.1 entry, decisions (base-URL convention, endpoint groups), deploy `.env.local` fold-backs confirmed.
3. Mid-stage review: endpoint matrix in `validation.md` §1 checked off before any repository swap work begins (the largest phase gates here).

**Verify:** Phase 9.1 section of `validation.md` fully green; progress.md updated; app still boots (backend-only changes so far).

## Group 6 — Phase 9.2: Swap mock repositories (`feat(9.2):`)

1. Create the fetch layer in `src/lib/api/`: session-aware client (attaches the Better Auth session/cookie context like `src/lib/auth/client.ts`), `AuthResult`-style typed errors, network-down detection reusing the `session.tsx` idiom; base URLs from the recorded `EXPO_PUBLIC_*` convention (D3 — no connection strings).
2. Implement `src/repositories/neon/{application,company,profile}.neon.ts` against the Group 3–4 endpoints, satisfying the existing interfaces exactly (D2 contract preservation — including `DeleteCompanyResult` and atomic `updateStatus` being server-side).
3. Retarget the repository imports (mock barrel → neon exports, same-named singletons) so the 7 feature hooks compile unchanged (D6/D7 — `useFocusEffect` pattern stays, no TanStack Query).
4. Quarantine the mock repositories/fixtures: nothing under `src/` outside `src/repositories/mock/*` may import fixtures (grep gate).
5. Device QA in Expo Go against the `development` branch: full application workflow create → list → search → filter → detail → update status → timeline → delete; companies create/edit/search/detail/delete (incl. delete refusal); dashboard metrics math and 7d/30d chart; profile shows the real session's data.

**Verify:** screen walk matches the Stage 7 behavior contract exactly; `master...HEAD` diff touches no screen under `src/app/` and nothing under `src/components/` (D6); mock-import gate clean; typecheck/lint clean.

## Group 7 — Phase 9.3: Avatar + company logo upload — Neon Object Storage (`feat(9.3):`)

1. Read the neon-object-storage skill; provision the bucket/resource on the project via MCP (dev-branch-scoped; D5) covering both profile avatars and company logos (user decision 2026-12-05).
2. Implement server-side upload authorization: only the authenticated user can upload their own avatar or a logo for one of **their own** companies — the storage key is derived from the session `userId` (and, for logos, the ownership-verified company id) server-side, never accepted from the client; validate content type and size; the binary lives only in Object Storage (metadata/keys in `profiles.avatar_key` / `companies.logo_key`, never in Postgres rows as data).
3. Implement authorized download: owner-scoped access via URLs that do not expose credentials (presigned or Function-mediated per the skill's guidance); map `logo_key` → `logoUrl` in company responses the same way `avatar_key` → `avatarUrl` works for profiles.
4. Integrate into the Profile tab: pick image → upload → refresh profile (avatar renders from `avatarUrl`); delete-avatar path removes the obsolete object from storage and clears `avatar_key` (cleanup requirement).
5. Integrate into the company form (shared Stage 7 component): pick image on create/edit → upload → company cards and the company detail screen render the logo from `logoUrl`; delete-company (or logo replacement) removes the obsolete object from storage and clears `logo_key`.
6. Device QA: upload roundtrips render the real images; a second user cannot fetch another user's avatar **or company logo**; oversized/wrong-type uploads are rejected with handled messages; deletes remove the objects.

**Verify:** upload/authz/cleanup boxes in `validation.md` §3 green (avatars + logos); typecheck/lint clean; no screens changed beyond the two sanctioned upload integrations.

## Group 8 — Phase 9.4: Quality gate (`feat(9.4):` + `docs(9.4):`)

1. Cross-user security pass across **all** endpoints with two real accounts: neither can read, mutate, or delete the other's companies, applications, timeline events, dashboard data, or avatar (matrix in `validation.md` §4).
2. Network failure behavior: offline, slow, and interrupted connections produce handled states (typed errors/messages, no crashes) on every data path — list, detail, forms, status update, avatar upload.
3. Full regression walk of all user journeys (auth, dashboard, applications, companies, profile) on device; web render + bundle checks as the §8 fallback.
4. DoD checklist: TypeScript and lint clean; no unnecessary dependencies (DoD 6 diff); no unrelated screens modified (DoD 7 diff).
5. Record the **deferred release builds** explicitly: update `specs/progress.md` §11 to name iOS/Android release builds (EAS or local toolchain — to be decided then) as the post-merge next step; the codebase must be left build-ready (no known blockers).

**Verify:** every Phase 9.4 box in `validation.md` §4–§5 green; release-build deferral recorded in progress.md §11.

## Group 9 — Stage closeout (`docs(9.x):`)

1. Full gate: `npx tsc --noEmit`, `npx expo lint`, `npx prettier --check src specs`.
2. Run every remaining check in `validation.md`; record evidence in `specs/progress.md` §6.
3. Update `specs/progress.md`: Stage 9 → Completed (only if the gate passes), §5 tracker, §6 closeout entry, §7 decisions, §11 summary → next action: iOS/Android release builds (deferred from 9.4).
4. Open the PR (merge only after validation.md is fully green).

**Verify:** `validation.md` every box checked; PR description roll-up per group.
