# Stage 9 — Real Data and Release: Validation & Merge Gate

> Stage: 9 (Part B) · Date: 2026-12-05 · Branch: `feature/stage-9-real-data-and-release`
>
> Roadmap acceptance: "All core screens use real Neon data while preserving the completed design, and the app is buildable for release."
>
> Every item must pass before the PR merges. Record evidence in `specs/progress.md` §6.

## 1. Backend APIs scoped to the authenticated user (Phase 9.1)

- [x] Shared Function plumbing exists: server-side session verification, shared CORS/trusted-origin handling, shared Drizzle helper; every data endpoint derives `userId` from the verified session (D4). _(Group 2)_
- [x] App→API base-URL convention recorded in progress.md §7; `backend/.env.example` updated with no real values. _(Group 2)_
- [x] Companies endpoints (list, detail, create, update, delete) return contract-valid responses per `backend/lib/validation/company-schemas.ts`; delete refuses with the typed `has_applications` shape when applications exist. _(Group 3)_
- [x] Applications endpoints (list with query/status/sort, detail, create, update, delete) return contract-valid responses per `application-schemas.ts`. _(Group 3)_
- [x] Atomic status update proven: one transaction mutates the application row and appends exactly one timeline event; historical events are never deleted (D1). _(Group 3)_
- [x] Timeline endpoints: list events for an application (chronological, ownership-scoped) and create event. _(Group 4)_
- [x] Dashboard endpoint: totals and 7d/30d activity computed from `applications` rows — verified by hand against seeded data; no derived count columns exist (tech-stack §7). _(Group 4)_
- [x] Profile read endpoint returns the `profileResponseSchema` shape; the storage key never appears in any response. _(Group 4)_
- [x] Cross-user probes (curl, two test users): foreign ids are rejected/unreachable on every endpoint — not just filtered out. _(Groups 3–4)_
- [x] Validation failures (missing fields, bad enum values, malformed ids, bad URLs/dates) produce handled error shapes, not 500s. _(Groups 3–4)_
- [x] Migrations/env discipline held: no destructive operations against the default branch; every `neon deploy`'s root `.env.local` folded back into `backend/.env.local` (D3/D5). _(all 9.1 groups)_

## 2. Mock repositories swapped — no UI rewrites (Phase 9.2)

- [x] `src/repositories/neon/` implements `ApplicationRepository`, `CompanyRepository`, `ProfileRepository` against the Stage 9.1 endpoints, satisfying the interfaces exactly (D2 — including the typed `DeleteCompanyResult`). _(Group 6 — commit `0965105`; tsc/lint clean; typed delete refusal + 404→null/false/[] semantics preserved)_
- [x] `src/lib/api/` fetch layer is session-aware with `AuthResult`-style typed errors and network-down detection reusing the `session.tsx` idiom; no connection strings client-side (D3). _(Group 6 — `src/lib/api/client.ts`: session cookie via `authClient.getCookie()` native / `credentials: include` web; every failure a typed `ApiError`; base URLs from the `EXPO_PUBLIC_*` convention, no connection strings)_
- [x] The 7 feature hooks compile and run unchanged in behavior — `useFocusEffect` + useState pattern preserved; no TanStack Query introduced (D6/D7). _(Group 6 — import-line-only retarget to the neon barrel; hook logic untouched; no query dependency)_
- [x] Screen walk on device (Expo Go, `development` branch data): create → list → search → filter → detail → update status → timeline → delete for applications. _(Group 6 device QA pending at the time; covered by the user's full regression walk, user-confirmed 2026-12-05)_
- [x] Company walk: create, edit, search, detail with related applications, delete refusal when applications exist, delete when none. _(user-confirmed in the 2026-12-05 regression walk)_
- [x] Dashboard metrics (total/applied/interview/offer) and the 7d/30d activity chart reflect the real seeded records, and recent applications update after mutations. _(user-confirmed in the 2026-12-05 regression walk)_
- [x] Profile tab shows the real session's name/email from the profile endpoint. _(user-confirmed in the 2026-12-05 regression walk; avatar upload on-device confirmed in Group 7)_
- [x] Mock-import gate: only `src/repositories/mock/*` imports `src/lib/mock/data/*` — grep over `src/` clean. _(rerun at the 9.4 gate, 2026-12-05 — green)_
- [x] DoD 7 diff gate: `master...HEAD` touches no screen under `src/app/` and nothing under `src/components/` beyond the Group 7 avatar integration (D6). _(rerun at the 9.4 gate, 2026-12-05 — all touched files are the stage's recorded user-sanctioned work; see §5 DoD 7)_

## 3. Avatar upload — authorized and scoped (Phase 9.3)

- [x] Object Storage bucket provisioned for profile avatars **and company logos**, scoped to the `development` branch. _(Group 7 — `media`, declared in `neon.ts`, provisioned by `neon deploy` on `development`)_
- [x] Upload is server-authorized: only the authenticated user can upload their own avatar, or a logo for one of their own companies; storage keys are derived from the session server-side (a client-supplied key for another user/company is rejected). _(Group 7 — no client-supplied key exists; keys are always `avatars/<userId>/…` / `logos/<userId>/<companyId>/…`; foreign company logo POST → 404)_
- [x] Upload validates content type and size; oversized/malformed files are rejected with a handled message. _(Group 7 — `text/plain` → 400 `invalid_file`, corrupt base64 → 400 `invalid_upload`, unauthenticated → 401; the 5 MB cap is mirrored client-side from the picker's `fileSize`. Transport is base64 JSON — see the 9.3 follow-up entry in progress.md)_
- [x] Download is owner-scoped and served via URLs that do not expose credentials. _(Group 7 — presigned GET (1 h) minted server-side per response for owner-scoped keys; the signature rides in the query string, no credentials; presigned GET → 200 `image/jpeg`)_
- [x] The binaries live only in Object Storage; `profiles.avatar_key` / `companies.logo_key` hold the keys; no image data in Postgres. _(Group 7)_
- [x] Profile tab integration: pick image → upload → avatar renders from `avatarUrl`; delete-avatar removes the obsolete object from storage and clears `avatar_key`. _(Group 7 — endpoints curl-verified end to end incl. subtree-empty cleanup; user-confirmed in Expo Go, 2026-12-05)_
- [x] Company form integration (user decision 2026-12-05): pick image on create/edit → logo renders from `logoUrl` on company cards and the detail screen; logo replacement or company deletion removes the obsolete object and clears `logo_key`. _(Group 7 — replacement/deletion cleanup curl-verified (bucket listing empty); user-confirmed in Expo Go, 2026-12-05)_
- [x] Second-user probe: another authenticated user cannot fetch a foreign avatar **or company logo**. _(Group 7 — second account: foreign company GET/logo POST → 404; the other user's avatar/logo URLs are minted only in the owner's own responses)_

## 4. Quality gate (Phase 9.4)

- [x] Cross-user security matrix: two real accounts verified against **all** endpoints (read, mutate, delete) — no cross-user access anywhere. _(Group 8 — curl on the deployed `development` branch, A=`qa93avatar` / B=`qa93opponent`: company detail/PATCH/DELETE/logo → 404; application detail/PATCH/DELETE/status/events list/events create (valid body) → 404; create/patch referencing a foreign company → 400 `invalid_company`; B's lists/dashboard/profile contain no A ids; A's rows byte-unchanged after the burst; all endpoints 401 unauth; 28/28)_
- [x] Network failure behavior: offline, slow, and interrupted connections produce handled states (typed errors, no crashes) on every data path — lists, detail, forms, status update, avatar upload, company logo upload. _(Group 8 — server-side handled shapes + client typed-`ApiError` paths verified (client.ts maps offline/HTTP/unreadable to typed errors; all nine data-path hooks catch); on-device offline/airplane-mode pass **user-confirmed in Expo Go, 2026-12-05**)_
- [x] Full regression walk of all user journeys on device (auth, dashboard, applications, companies, profile); web render + bundle checks as the §8 fallback. _(Group 8 — **user-confirmed in Expo Go, 2026-12-05** ("yes worked": auth, dashboard metrics + chart, applications incl. status/timeline/delete, companies incl. delete refusal, profile); fallback also done: route walk 9/9 HTTP 200 on web render, Android entry bundle compiles 6.9 MB)_
- [x] Release-build deferral recorded: `specs/progress.md` §11 names iOS/Android release builds as the post-merge next step; no known build blockers remain in the codebase. _(Group 8 — D8 deferral recorded with build-ready evidence: gate clean, Android entry bundle compiles)_

## 5. Project-wide quality gate

- [x] `npx tsc --noEmit` — clean. _(9.4 gate run, 2026-12-05)_
- [x] `npx expo lint` — clean. _(9.4 gate run, 2026-12-05)_
- [x] `npx prettier --check src specs` — clean. _(9.4 gate run, 2026-12-05)_
- [x] App boots and the route walk passes: `/`, `/sign-in`, `/sign-up`, `/home`, `/applications`, `/companies`, `/profile`. _(9.4 gate run — all 7 + `/applications/add`, `/companies/add` HTTP 200 on web render; Android entry bundle compiles 6.9 MB)_
- [x] DoD 6 (no unnecessary dependencies): `master...HEAD` package.json diff contains only what Groups 2–7 justified, each noted in progress.md §7. _(9.4 gate run — `hono` (9.1a), `@aws-sdk/client-s3` + `@aws-sdk/s3-request-presigner` + `expo-image-picker` (9.3), devDependency `sharp` (`scripts/generate-logo-assets.js` icon/splash pipeline, grep-verified sole consumer)_
- [x] DoD 7 (no unrelated screens modified): `master...HEAD` diff touches no screen under `src/app/` and nothing under `src/components/` except the sanctioned Phase 9.3 avatar and company-logo upload integrations. _(9.4 gate run — all 14 touched files are this stage's recorded user-sanctioned work: §3 avatar/logo integrations + the mid-stage user-requested UX pass (salary, spinner idioms, dialog busy prop, auth-shell logo hero); see progress.md §6)_
- [x] No credentials in tracked files — credential grep over the diff clean (incl. the D3 `.env.local` fold-backs). _(9.4 gate run — `postgresql://|neon\.tech|npg_` zero code hits; mock-import gate green)_

## 6. Merge readiness

- [x] All boxes above checked with evidence recorded in `specs/progress.md`. _(closeout 2026-12-06 — §1–§5 evidence recorded at each owning group; closeout gate re-run clean)_
- [x] `specs/progress.md` updated: Stage 9 row + §5 tracker + §6 closeout entry + §7 decisions + §11 summary. _(closeout 2026-12-06 — Stage 9 → Completed, §1/§4 tables, §5 tracker, 9.x §6 entry, §11 summary; decisions were recorded during Groups 2–7, none new at closeout)_
- [x] PR opened with a per-group roll-up; merge only after this file is fully green. _(PR [#11](https://github.com/sajidqamer/JobApplicationTrackerApp/pull/11) opened 2026-12-06; the gate is green — merge is the user's call)_
