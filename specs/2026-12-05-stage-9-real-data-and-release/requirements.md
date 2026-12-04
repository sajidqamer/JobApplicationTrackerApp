# Stage 9 — Real Data and Release: Requirements & Context

> Stage: 9 (Part B — Neon Backend Development) · Date: 2026-12-05 · Branch: `feature/stage-9-real-data-and-release`
>
> Roadmap reference: `specs/roadmap.md` Stage 9 (Phases 9.1–9.4) · Architecture: `specs/tech-stack.md` §2.2–§2.3, §7–§12 · Status source: `specs/progress.md` §4

## 1. Scope

Close out the project by putting real Neon data behind the completed UI, proving the mock → real swap works end to end, and passing the release quality gate:

- **Phase 9.1 — Backend APIs**: implement Neon Function APIs scoped to the authenticated user: companies (list, detail, create, update, delete with safe behavior when applications reference a company); applications (list, detail, create, update, delete; search, status filtering, sorting); timeline (retrieve and create application events); dashboard (application totals and activity calculations); atomic status updates (application status change and timeline event append in one transaction).
- **Phase 9.2 — Swap mock repositories**: create Neon implementations of the existing repository interfaces and replace the mock repositories behind them — no UI rewrites; remove development mock authentication and the mock fixtures from the running app; verify every screen still behaves per its existing design and interaction contracts.
- **Phase 9.3 — Profile avatar upload (Neon Object Storage)**: configure Neon Object Storage for profile images; authorized upload (only the authenticated user can upload their own avatar — server-side authorization); authorized download (avatars accessible to their owner, served via URLs that do not expose credentials); integrate upload into the profile tab; cleanup on avatar delete. **Extended (user decision 2026-12-05):** the same storage mechanism also serves company brand logos — authorized upload/download/cleanup keyed to the owning user's company records, integrated into the company form.
- **Phase 9.4 — Quality gate and release builds**: security and cross-user testing; network failure behavior (offline, slow, interrupted connections handled gracefully); full regression walk of all user journeys; TypeScript and lint clean; create iOS and Android release builds.

**Acceptance (roadmap):** all core screens use real Neon data while preserving the completed design, and the app is buildable for release.

## 2. In / Out of Scope

**In scope**

- Neon Function endpoints for companies, applications, timeline events, dashboard, and profile — wired to the Stage 8.2c Zod contracts and the Stage 8.2 Drizzle schema, scoped by the Better Auth session.
- Server-side session verification shared across data Functions (pattern already proven on the `auth` Function).
- `src/repositories/neon/` implementations of `ApplicationRepository`, `CompanyRepository`, `ProfileRepository` behind the existing interfaces, plus a session-aware fetch layer in `src/lib/api/`.
- Removal of the running app's dependence on mock fixtures (mock files may remain in-tree, quarantined, for future test use).
- Fixture-equivalent seed data on the `development` branch so device QA exercises realistic content.
- Neon Object Storage bucket for profile avatars **and company logos** (user decision 2026-12-05, added after initial planning); upload/download/cleanup integrated into the Profile tab and the company create/edit form.
- Cross-user security testing, network-failure behavior testing, full regression walk, full quality gate.

**Out of scope**

- TanStack Query / `src/lib/query` — **user decision (2026-12-05):** the 9.2 swap keeps the `useFocusEffect` + useState pattern; hooks keep their call signatures. `lib/query` stays an empty placeholder.
- iOS and Android release builds — **user decision (2026-12-05):** this machine has no emulator and local release builds need Android SDK/Xcode toolchains that are out of reach; EAS cloud setup is deliberately not taken on during the stage. 9.4 completes the quality gate and *records* release builds as the explicit post-merge next step (progress.md §11).
- Realtime and AI Gateway — cut by the Part B scope note.
- Forgot-password, social sign-in — cut by the 2026-12-03 scope reduction.
- Any redesign of completed screens — screens, hooks, and components keep their Stage 0–7 visuals and interaction contracts; only the data layer underneath changes.

## 3. Dependencies

### On completed stages (all satisfied)

| Dependency                                                                                                                    | Source           | Status |
| ------------------------------------------------------------------------------------------------------------------------------ | ---------------- | ------ |
| Drizzle schema + migrations applied to the `development` branch (four domain tables, composite ownership FKs, pgEnums, `profiles.avatar_key`) | 8.2              | ✅     |
| Zod request/response contracts in `backend/lib/validation/` (Stage 9 owns the endpoints; contracts exist, handlers do not)     | 8.2c             | ✅     |
| Self-managed Better Auth on the `auth` Neon Function + Expo client (`src/lib/auth/client.ts`, `SessionProvider`)               | 8.3              | ✅     |
| Server-side session plumbing pattern (module-scope pool, `attachDatabasePool`, hand-rolled CORS, trusted-origin checks)        | 8.3              | ✅     |
| Repository interfaces + mock implementations — the seam 9.2 swaps (`src/repositories/interfaces/`, `src/repositories/mock/`)   | Stage 5          | ✅     |
| Domain types without `userId`/`avatarKey` fields (server scopes by session; client types unchanged)                            | Stage 5          | ✅     |
| Completed Part A UI with `useFocusEffect` data flow (7 feature hooks importing mock singletons)                                | Stages 0–7       | ✅     |
| Part B stage 8 acceptance passed (env operational, migrations reproducible, auth replaced mock session)                        | Stage 8 closeout | ✅     |

### Phase-to-phase dependencies within Stage 9

```
Group 1 — branch + planning package commit
    |
    v
Group 2 — Phase 9.1a: API foundation (session verification, shared plumbing, base-URL convention)
    |
    v
Group 3 — Phase 9.1b: Companies + Applications endpoints (incl. atomic updateStatus)
    |
    v
Group 4 — Phase 9.1c: Timeline + Dashboard + Profile-read endpoints
    |
    v
Group 5 — Phase 9.1 closeout checkpoint (largest phase gates before the swap)
    |
    v
Group 6 — Phase 9.2: swap mock repositories (needs ALL 9.1 endpoints live)
    |            |
    |            +-----------------------------+
    v                                          v
Group 7 — Phase 9.3: avatar upload (needs the  \
          profile endpoint from Group 4;        \
          Object Storage provisioning may        \
          parallel Group 6 but integration        \
          lands after the swap)                   v
                                              Group 8 — Phase 9.4: quality gate (cross-user,
                                              network, regression, full DoD)
                                                  |
                                                  v
                                              Group 9 — Stage closeout: validation.md green
                                              + progress.md + PR
```

Key constraints encoded above:

1. **9.2 depends on all of 9.1** — the Neon repositories call the endpoints; a partial endpoint set would mean hooks silently mixing mock and real data.
2. **9.3 depends on Group 4's profile endpoint** (its response shape already maps `avatar_key` → `avatarUrl` server-side) and lands **after 9.2** so the profile tab consumes real data before gaining upload.
3. **9.4 depends on everything** — cross-user and network testing are meaningless against mocks.
4. **Downstream of the stage:** release builds (deferred) — the quality gate must leave the codebase build-ready so that follow-up requires no code changes.

### Environment / working-tree state

- Neon project `JobApplicationTrackerApp` (`long-mode-19375645`, `aws-us-east-2`); default branch `production` (`br-autumn-term-bem47k79`); dev branch `development` (`br-royal-sky-beo81k44`, TTL 30d — expires **2027-01-03**). All data/migration work targets `development` only.
- Uncommitted on `master`: `.claude/settings.json` only — stays uncommitted (local tooling config, same precedent as Stages 7–8).
- `neon deploy` writes a root `.env.local` with connection strings — after **every** deploy it must be moved back to gitignored `backend/.env.local` (Stage 8 D3 guard, §7).
- Known environment issues (progress.md §8): `drizzle-kit migrate` hangs in non-TTY shells (apply programmatically via the migrator); no emulator on this machine (device QA via Expo Go; web render + bundle checks as fallback); `expo start` may need `NODE_OPTIONS=--max-old-space-size=6144`; stale dev-server port on Windows.

## 4. Decisions & Constraints Carried Forward

- **D1 — Atomic status update:** changing an application status updates the row and appends a timeline event in one server-side transaction; historical events are never deleted (mission §8, tech-stack §7). The mock's `updateStatus` semantics are the contract.
- **D2 — Repository contract preservation:** `DeleteCompanyResult` stays a typed refusal (`{ ok: false, reason: "has_applications", applicationCount }`) — never a thrown error; `ProfileRepository` stays read-only in its interface (avatar write goes through a dedicated storage/profile endpoint, not a repo `update` method added ad hoc; the same pattern serves company logos — the company interfaces gain no upload methods, and `companies.logo_key` is mapped to `logoUrl` server-side like the profile's `avatar_key`).
- **D3 — Credentials server-side only:** connection strings and storage secrets live in server-side env; after every `neon deploy`, the root `.env.local` it writes is folded back into gitignored `backend/.env.local`. The mobile app sees only `EXPO_PUBLIC_*` Function URLs.
- **D4 — Session-scoped queries:** every data endpoint derives `userId` from the verified Better Auth session, never from client-supplied input; ownership FKs (composite, cross-user-safe) back this up at the schema level.
- **D5 — Dev-branch data only:** all API traffic during the stage hits the `development` Neon branch; no destructive operations against `production` (MCP rules 5–6).
- **D6 — No UI rewrites:** the swap happens behind the repository interfaces; hooks keep `useFocusEffect` + useState (user decision, 2026-12-05); no screen markup, theme, or component changes. The `src/app/` + `src/components/` diff gate in validation.md enforces this.
- **D7 — useFocusEffect stays:** no TanStack Query in Stage 9 (user decision, 2026-12-05); `src/lib/query` remains a placeholder.
- **D8 — Release builds deferred:** 9.4 completes the security/network/regression gate and records release builds as the explicit next step (user decision, 2026-12-05); the stage still ends build-ready.

## 5. Risks

| Risk                                                                                          | Mitigation                                                                                                                                            |
| ---------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Data-call session transport differs from the auth Function's cookie/expo-client contract        | Prove the session-verification roundtrip on a stub endpoint in Group 2 before building the endpoint matrix (Group 3–4)                                 |
| Cross-user data leakage through a missed scoping clause                                        | Composite ownership FKs + D4 server-side session scoping + explicit cross-user curl probes per endpoint in Groups 3–4 and the 9.4 matrix              |
| Atomic status+event transaction regressing the mock's exact timeline semantics                  | Mirror `statusEventType`/`statusEventTitle` mapping server-side; verify event history is append-only in the 9.1 checks                                 |
| Avatar upload security (upload to another user's key, oversized/malicious files)                | Server-side authorization derives the key from the session, never the client; validated content type/size; owner-scoped download URLs (9.3)            |
| Compute cold-start latency making the app feel broken after the swap                            | Regression walk in 9.4 includes perceived responsiveness; loading states from Stage 2 components already exist for async waits                        |
| Neon deploy root `.env.local` side effect leaking credentials into git                          | D3 fold-back step is an explicit numbered task in every group that deploys; credential grep at closeout                                                 |
| Removing mock fixtures breaking hidden imports                                                  | Mock-import gate grep (only `src/repositories/mock/*` may touch fixtures) rerun at Groups 6 and 9                                                       |
