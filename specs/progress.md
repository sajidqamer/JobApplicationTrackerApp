# Project Progress Tracker

> **Purpose:** Track implementation progress, completed work, technical decisions, blockers, and verification results for the Job Application Tracker.
>
> **Project workflow:** Plan Stage → Plan Phase → Implement Phase → Verify Phase → Commit → Stage Review.
>
> **Important:** Keep this file updated after every completed phase. Do not mark work as complete unless its acceptance criteria have been verified.

---

## 1. Project Status

| Item                | Status                            |
| ------------------- | --------------------------------- |
| Project             | Job Application Tracker           |
| Platform            | React Native (Expo)               |
| Current Part        | Part B — Neon Backend Integration |
| Current Stage       | Stage 9 — Real Data and Release   |
| Overall Status      | Completed                         |
| Backend Integration | Complete (Stages 8–9)             |
| Backend Platform    | Neon                              |
| Authentication      | Neon Managed Better Auth (Part B) |

### Status Definitions

- `Not Started` — Work has not begun.
- `Planning` — Requirements, dependencies, and implementation approach are being reviewed.
- `In Progress` — Implementation is underway.
- `Blocked` — Work cannot continue due to an unresolved issue.
- `Review` — Implementation is complete and awaiting verification.
- `Completed` — Acceptance criteria have been verified.
- `Deferred` — Intentionally postponed to a later stage.

---

## 2. Development Rules

The AI coding agent must follow these rules throughout development:

1. Read `mission.md`, `tech-stack.md`, and `roadmap.md` before starting a new stage or phase.
2. Plan the entire stage before implementing its phases.
3. Implement one logical phase at a time.
4. Do not implement future phases unless explicitly requested.
5. Do not mark a phase complete without running its relevant checks.
6. Preserve existing working functionality when modifying code.
7. Reuse existing components, hooks, utilities, and patterns instead of creating duplicates.
8. Keep TypeScript strict and avoid unnecessary `any` types.
9. Follow the established design system and UI references.
10. Do not introduce backend integration during Part A.
11. Keep mock data and repository implementations separate from UI components.
12. Update this file after completing each phase.
13. Record important technical decisions instead of silently changing architecture.
14. Ask for clarification when requirements conflict with the project specifications.

---

## 3. Part A — UI-First Development

**Goal:** Complete the entire mobile application UI and its interactions using realistic mock data before beginning backend integration.

| Stage | Description                        | Status    |
| ----- | ---------------------------------- | --------- |
| 0     | Project Foundation                 | Completed |
| 1     | Design System                      | Completed |
| 2     | Shared UI Components               | Completed |
| 3     | Navigation & App Shell             | Completed |
| 4     | Authentication UI (Mock)           | Completed |
| 5     | Domain Models & Mock Data          | Completed |
| 6     | Dashboard                          | Completed |
| 7     | Applications and Companies Screens | Completed |

> **Numbering reconciliation (2026-12-04):** This file previously carried its own Stage 8–11 rows (Companies; Profile & Settings; UI Integration; UI QA). `specs/roadmap.md` is the numbering source of truth: Part A is Stages 0–7 only. Of the removed rows — Stage 8 was merged into Stage 7 (see the reconciliation note in the Stage 7 log); Stage 9 (Profile & Settings) was cut by the 2026-12-03 scope reduction (the Profile tab shipped as a static mock card in Stage 4); the Stage 10/11 integration-and-QA concerns now live in Part B's Phase 9.2 verification and Phase 9.4 quality gate. Historical "deferred to Stage 11 QA" notes in this file map to that gate.

### Stage Completion Log

#### Stage 0 — Project Foundation

- Status: Completed
- Planning: Completed (2026-12-03, planning package in `specs/2026-12-03-stage-0-project-foundation/`)
- Implementation: Completed — Phases 0.1–0.5 (2026-12-03)
- Verification: Completed — full validation.md gate passed (2026-12-03): `expo-doctor` 20/20, typecheck, lint, and format all clean; no dangling starter references; no backend artifacts; app boots with web render and Android/iOS bundle compilation
- Completed date: 2026-12-03

**Notes:**

- Initialize and configure the Expo project. _(Done: Expo SDK 58 / RN 0.88 starter verified; starter scaffolding removed; package versions aligned via `expo install --fix`; `expo-doctor` 20/20.)_
- Configure TypeScript, aliases, linting, and formatting. _(Done: typecheck script added in 0.2; ESLint + Prettier with docs-recommended integration in 0.3 — lint and format checks pass with zero errors.)_
- Establish the agreed project folder structure. _(Done in 0.4: full skeleton per tech-stack.md §3, placeholder layouts for the `(auth)` and `(tabs)` route groups, `ui` barrel, `.gitkeep` files elsewhere.)_
- Configure assets. _(Done in 0.5: all `app.json` asset paths verified on disk; `assets/fonts/` placeholder created — Stage 1 will choose the typeface; `assets/images/logos/` created for company logos.)_
- Confirm the project runs successfully. _(Placeholder screen renders on web; Android/iOS bundles compile cleanly — no emulators attached, fallback per planning decision D6.)_

#### Stage 1 — Design System

- Status: Completed
- Planning: Completed (2026-12-03, planning package in `specs/2026-12-03-stage-1-design-system/`)
- Implementation: Completed — Phases 1.1–1.5 (2026-12-03)
- Verification: Completed — full validation.md gate passed (2026-12-03): `expo-doctor` 20/20 with Inter installed, typecheck/lint/format all clean, token-discipline greps green (no hexes, font sizes, or shadow values outside `src/theme/`), no backend artifacts, boot verified on web render + Android and iOS bundle compilation
- Completed date: 2026-12-03

**Notes:**

- Define colors, typography, spacing, borders, radii, and shadows. _(All four token files complete: colors 1.1, typography 1.2, spacing/sizing 1.3, shadows 1.4.)_
- Establish reusable theme tokens. _(Done in 1.5: `src/theme/index.ts` barrel re-exports all groups plus an assembled `theme` object; acceptance grep proves no design values outside `src/theme/`.)_
- Support the intended light visual design. _(Done: light-only palette per decision D2; Inter as the typeface per D3.)_

#### Stage 2 — Shared UI Components

- Status: Completed
- Planning: Completed (2026-12-03, planning package in `specs/2026-12-03-stage-2-shared-ui-components/`)
- Implementation: Completed — Group 0 + all phases (2.1–2.6) (2026-12-03)
- Verification: Completed — full validation.md gate passed (2026-12-03): typecheck/lint/format clean; design-discipline greps green (no hexes, font sizes, or shadow values in `src/components/` or the showcase); all 30 components in the barrel; boot verified on web render + Android bundle. `expo-doctor`: 19/20 — the failing check is the network-dependent "React Native Directory metadata" lookup ("unexpected server response", twice), not a package mismatch; the SDK version-validation check passes. Recorded as environment note in §8.
- Completed date: 2026-12-03

**Notes:**

- Build reusable buttons, inputs, cards, badges, avatars, toggles, modals, and other required UI primitives. _(Done: 30 components across Phases 2.1–2.6, all token-only styling.)_
- Include loading, empty, error, and confirmation states. _(Done in 2.5/2.6: modal family + confirmation dialog; loading/skeleton/empty/error/success.)_
- Verify components across relevant screen sizes. _(Verification vehicle: dev-only showcase route `(dev)/components` per decision D2 — kept as an internal tool at closeout; visual device sweep belongs to Stage 11.)_

#### Stage 3 — Navigation & App Shell

- Status: Completed
- Planning: Completed (2026-12-03, planning package in `specs/2026-12-03-stage-3-navigation-app-shell/`)
- Implementation: Completed — Phases 3.1, 3.4, 3.2, 3.3, 3.5 (2026-12-03)
- Verification: Completed — full validation.md gate passed (2026-12-03): all 19 planned routes reached from app start via the full navigation walk (4 tabs, 3 auth, 6 detail/add/edit, 4 settings, dev navigation hub — every route HTTP 200 on web render); typecheck/lint/format clean; design-discipline greps green; zero new dependencies (branch diff touches no package files); unrelated screens untouched (`src/app/index.tsx`, `(dev)/components.tsx`, `src/components/ui/*` absent from the branch diff); no backend artifacts; boot verified on web render + Android (3830 modules) and iOS entry-bundle compilation
- Completed date: 2026-12-03

**Notes:**

- Configure Expo Router. _(Route surface laid out in the planning package's planned route surface; Phase 3.1 created all planned routes as placeholders.)_
- Implement authentication and main application route groups. _(Phase 3.1: `(auth)` Stack layout + placeholders; tab screens as placeholders pending 3.2.)_
- Build tab navigation and shared layouts. _(3.4 done in Group 2: `Screen` container in `src/components/layout/` with safe-area insets, scrollable/no-padding variants, and iOS keyboard avoidance; placeholders render inside it. 3.2 done in Group 3: `(tabs)/_layout.tsx` is a real four-tab `Tabs` navigator — switching works. 3.3 done in Group 4: tab bar skinned — Lucide icons (Home / FileText / Building2 / User), `colors.tabBar` tints/background, `controlHeight.tabBar` height + bottom safe-area inset, Inter labels.)_
- Verify navigation and screen transitions. _(3.5 done in Group 5: root Stack configured per screen kind — detail/edit/settings push, add screens `presentation: "modal"` (D5); native headers hidden on all pushed screens in favor of the token-styled `ScreenHeader` (BackButton + title); dev-only `/navigation` hub reaches every planned route.)_
- Stage closeout. _(Group 6: full navigation walk re-run against a fresh dev server — all 19 routes 200; full validation.md gate green; two SSR 500s during the walk were the known warmup noise (§8) and cleared on retry.)_

#### Stage 4 — Authentication UI (Mock)

- Status: Completed
- Planning: Completed (2026-12-03, planning package in `specs/2026-12-03-stage-4-authentication-mock/`; branch `feature/stage-4-authentication-mock`)
- Implementation: Completed — Groups 1–5 (2026-12-03)
- Verification: Completed — full validation.md gate passed (2026-12-03): typecheck/lint/format clean, `expo-doctor` 20/20, design-discipline and backend-artifact greps green, all 12 live routes HTTP 200 on web render, gate code (`useMockSession` + `Redirect`) proven in the per-route bundles for the root index and tabs layout, Android entry bundle compiles 200, zero errors in server output. Interactive form-typing/toggle QA deferred to Stage 11 (no emulator attached — D6 fallback); flagged in §8.
- Completed date: 2026-12-03

**Notes:**

- Implement the sign-in screen with email/password validation and a visibility toggle. _(Done in Group 2 — RHF + Zod, decision recorded in §7.)_
- Simulate authentication without connecting a real authentication provider. _(Done in Group 1: in-memory `MockSessionProvider` + `useMockSession()` in `src/features/auth/` — minimal `MockSession` shape, no Better Auth assumptions.)_
- Verify protected navigation using mock session state. _(Done in Group 3: root `index.tsx` redirects by session; `(tabs)/_layout.tsx` redirects to sign-in whenever the session is null, covering deep links into tab routes.)_
- Static profile tab with mock sign-out; routes cut by the scope reduction removed. _(Done in Groups 4–5: profile card with initials avatar + sign-out; deleted `(auth)/sign-up`, `(auth)/forgot-password`, `settings/*` ×4, `applications/edit/[id]`; dev navigation hub route list updated; no dangling references.)_

#### Stage 5 — Domain Models & Mock Data

- Status: Completed
- Planning: Completed (2026-12-03, planning package in `specs/2026-12-03-stage-5-mock-data-foundation/`; branch `feature/stage-5-mock-data-foundation`)
- Implementation: Completed — Groups 1–4 (2026-12-03)
- Verification: Completed — full plan-Group-5 gate passed (2026-12-03): temporary smoke exercise exercised every mock repository method — create → update → search (title + company name) → filterByStatus → sortBy both orders → `updateStatus` (asserted the atomic timeline-event append, event count +1) → delete (owned events cascaded in-memory) → delete-guarded company (refused with `has_applications` typed result; company without applications deletes) → profile read — 38/38 checks passed; typecheck/lint/format clean; backend-artifact grep green (only doc-comments naming the planned Part B `neon/` swap); branch diff touches no `package.json`/lockfile (zero new deps) and no screen under `src/app/` beyond the planned `index.tsx` alias cleanup; no file under `src/app/`, `src/components/`, or `src/features/` imports `@/lib/mock/data/*`. Smoke script and temporary event-count probe removed after the run.
- Completed date: 2026-12-03

**Notes:**

- Define typed domain models. _(Done in Group 1: `src/types/{application,company,application-event,profile}.ts` with `Create*Input`/`Update*Input` variants; `status-badge.tsx` rewired to the real `ApplicationStatus`; Stage 0 placeholder + alias-proof import removed.)_
- Create realistic mock fixtures. _(Done in Group 2: 8 companies, 14 applications — all statuses/employment/work types, ~9-week spread with recent-week shape for the Stage 6 chart — 22 timeline events, 1 profile.)_
- Define repository interfaces. _(Done in Group 3: `application.repository.ts` with search/filter/sort/atomic `updateStatus`/`getApplicationsByCompany`, `company.repository.ts` with the typed `DeleteCompanyResult` guard, `profile.repository.ts` (read-only), interfaces barrel.)_
- Implement mock repositories for applications, companies, profile, and timeline. _(Done in Group 4: module-level in-memory state seeded from fixtures (D2), singleton barrel + dev-only `resetMockRepositories()`; guarded delete returns a typed result.)_
- Verify CRUD operations and data relationships. _(Done in Group 5 via the smoke exercise above; UI consumption is Stages 6–7's job — acceptance is that the UI *can* retrieve and update mock data through repository interfaces, proven by compiling implementations + smoke run.)_

#### Stage 6 — Dashboard

- Status: Completed
- Planning: Completed (2026-12-03, planning package in `specs/2026-12-03-stage-6-dashboard/`; branch `feature/stage-6-dashboard`)
- Implementation: Completed (2026-12-04, plan Groups 1–5; `feat(6.1):`, `feat(6.2):`)
- Verification: Completed (2026-12-04 — full gate, boot verification, DoD-6/7 diff checks; see §6 6.x entry)
- Completed date: 2026-12-04

**Notes:**

- Implement dashboard layout and widgets. _(Planned: plan.md Groups 3–4.)_
- Calculate statistics from mock application data. _(Planned: `src/domain/dashboard/` pure functions — plan.md Groups 1–2; metrics derived, never hardcoded.)_
- Implement recent applications and activity visualization. _(Planned: recent list from `sortBy("most_recent")`; 7/30-day activity chart via `react-native-gifted-charts` — the stage's only new dependency.)_
- Verify dashboard updates when application data changes. _(Planned: dev-only mutation smoke exercise, removed after the run — plan.md Group 5.)_

#### Stage 7 — Applications Management (merged with Stage 8 — Applications and Companies)

> **Reconciliation note (2026-12-04):** The Stage 7 planning package (`specs/2026-12-04-stage-7-applications-and-companies/`) covers both the applications and companies screens in one numbered stage — what this file had previously split as Stage 7 (Applications) and Stage 8 (Companies). The company phases (7.5–7.7) below implement former Stage 8's scope.

- Status: Completed
- Planning: Completed (2026-12-04, planning package in `specs/2026-12-04-stage-7-applications-and-companies/`; branch `feature/stage-7-applications-and-companies`)
- Implementation: Completed — plan Groups 1–7 (2026-12-04; `feat(7.1):` … `feat(7.7):` plus per-group fixes)
- Verification: Completed (2026-12-04 — full gate, structural acceptance checks, DoD-6/7 diff checks; see §6 7.x entry)
- Completed date: 2026-12-04

**Notes:**

- Applications listing. _(Done in Group 2 — committed as 7.1.)_
- Search, filters, and sorting. _(Done in Groups 1–2 — composed `list()` repository query + list screen chips; committed as 7.1.)_
- Add application form. _(Done in Group 3 — committed as 7.2, incl. company quick-add sheet and the platform-split date picker.)_
- Application detail and timeline. _(Done in Group 4 — committed as 7.3.)_
- Edit and delete application. _(Done in Group 4 — delete via `ConfirmationDialog`; the roadmap's detail-only scope means no edit route, per 7.3.2.)_
- Status updates and timeline event creation. _(Done in Group 4 — via the atomic `updateStatus`; one event per change, history never removed.)_
- Companies listing and search; add and edit company; company detail; related applications; delete confirmation. _(Done in plan Groups 5–7 — former Stage 8 scope; committed as 7.5/7.6/7.7.)_
- Verify all application and company interactions. _(Done in Group 8 — full gate + structural acceptance checks; interactive tap-through QA deferred to Stage 11 per the no-emulator fallback.)_

#### Stage 8 — Companies Management

- Status: Completed via Stage 7 (2026-12-04 — see the Stage 7 reconciliation note; company scope was implemented as Stage 7 plan Groups 5–7, phases 7.5–7.7)
- Planning: Covered by the Stage 7 planning package
- Implementation: Completed — Stage 7 plan Groups 5–7 (2026-12-04; `feat(7.5):`, `feat(7.6):`, `feat(7.7):`)
- Verification: Completed — covered by the Stage 7 full gate + acceptance checks (§6 7.x entry)
- Completed date: 2026-12-04

**Notes:**

- Companies listing and search. _(Done: Stage 7 plan Group 5 — two-column grid, derived counts via `summarizeCompanies`.)_
- Add and edit company. _(Done: Stage 7 plan Group 6 — one shared form across the add modal and edit push route.)_
- Company detail. _(Done: Stage 7 plan Group 7 — stats tiles + related applications list.)_
- Related applications. _(Done: Stage 7 plan Group 7 — `ApplicationCard` rows navigating to application detail.)_
- Delete confirmation. _(Done: Stage 7 plan Group 7 — guarded delete with the typed `has_applications` result rendered as an inline notice.)_
- Verify company/application relationships. _(Done: Stage 7 plan Group 8 closeout.)_

#### Former Stages 9–11 — removed in the 2026-12-04 numbering reconciliation

`specs/roadmap.md` is the numbering source of truth; Part A is Stages 0–7 only. This file's former rows are accounted for as follows:

- **Stage 9 (Profile & Settings)** — cut by the 2026-12-03 scope reduction; the Profile tab shipped as a static mock card with sign-out in Stage 4.
- **Stage 10 (UI Integration)** — concerns covered by Stages 6–7 (every screen already consumes the mock repositories); the Part B repository swap and its verification are roadmap Phase 9.2.
- **Stage 11 (UI QA & Completion Review)** — interactive QA deferrals recorded throughout this file map to roadmap Phase 9.4's quality gate and full regression walk.

**Part A completion gate:** Passed 2026-12-04 — the full prototype runs on mock data (Stages 0–7 all completed and merged); the Part B hard boundary is now open.

---

## 4. Part B — Neon Backend Development

**Goal:** Replace mock implementations with real Neon-backed services while preserving the completed UI. Part B is intentionally compact (roadmap §Part B): the mock app is the product demo, the backend proves the swap works end to end. Object Storage is used solely for profile avatars; no Realtime, no AI Gateway.

| Stage | Description                        | Status    |
| ----- | ---------------------------------- | --------- |
| 8     | Neon Foundation and Authentication | Completed |
| 9     | Real Data and Release              | Completed |

### Stage Completion Log

#### Stage 8 — Neon Foundation and Authentication

- Status: Completed
- Planning: Completed (2026-12-04, planning package in `specs/2026-12-04-stage-8-neon-foundation-auth/`; branch `feature/stage-8-neon-foundation-auth`)
- Implementation: Completed — plan Groups 1–7 (2026-12-04; `feat(8.1):`, `feat(8.2):` ×3, `feat(8.3):` + follow-up fixes)
- Verification: Completed (2026-12-05 — full gate, validation.md fully green incl. on-device auth confirmation; see §6 8.x closeout entry)
- Completed date: 2026-12-05

**Notes:**

> **Working-tree fold-in (2026-12-04, user decision):** pre-existing uncommitted Neon CLI init artifacts on master (`neon.ts` with `auth: false`, `@neon/config` + `@neon/env` deps, `.neon` gitignore entry) were folded into the Stage 8 branch as the opening `chore(8.1):` commit rather than landing on master directly. `.claude/settings.json` remains uncommitted local tooling config.

- Phase 8.1 — Neon setup: **Completed (2026-12-04, plan Group 2).** Neon MCP connection verified (org `org-shiny-flower-94591797`, free plan; this MCP version exposes project-management, branch, and connection-string operations — tech-stack §10 rule 10). Selected the existing project **JobApplicationTrackerApp** (`long-mode-19375645`, region `aws-us-east-2`, PG 18) — created via console during the Neon init that produced the Group 1 fold-in artifacts; no new project created. Default branch: `production` (`br-autumn-term-bem47k79`). Development branch: **`development`** (`br-royal-sky-beo81k44`) created from `production` via `neon checkout development --create --no-env-pull` with the `neon.ts` policy applied (TTL 30d → expires 2027-01-03); env pull skipped so no connection string entered any mobile env file (D3). `neon.ts` TTL policy amended for the dedicated dev branch (§7, Stage 8 D1); `auth: false` confirmed correct until plan Group 6.
- Phase 8.2 — Database schema and migrations: Drizzle ORM for the Neon Functions runtime; tables for profiles, companies, applications, and application events; versioned migrations; credentials server-side; Zod request/response validation. **Phase 8.2a Completed (2026-12-04, plan Group 3 — see §6).** **Phase 8.2b Completed (2026-12-04, plan Group 4 — see §6):** Drizzle schema for the four tables defined in `backend/db/schema/`, migration `0000_past_tag.sql` generated, reviewed, and applied to the `development` branch; verified via MCP inspection and reproduced on a fresh branch. Notable discovery: the `neon_auth` schema (Better Auth tables) **already exists** on the branch — inherited from `production` at branch creation — and its `user.id` is **uuid**, not text; the domain tables keep `text` user ids per the decision recorded in §7, and Group 6 must check `neon neon-auth status` before provisioning. **Phase 8.2c Completed (2026-12-04, plan Group 5 — see §6):** the Zod request/response contracts the Stage 9 APIs will parse live in `backend/lib/validation/` — no handlers yet (Stage 9 owns endpoints); enum vocabularies imported from the app's `options.ts` so they cannot drift (§7).
- Phase 8.3 — Better Auth (email/password): **Completed (2026-12-04, plan Group 6 — see §6).** The plan named Managed Better Auth, but Group 6's own verification (plan step 1) proved it cannot serve the native Expo app (web-only client packages, no `expo()` server plugin); per the neon-auth skill's routing and a user decision, the phase delivered **self-managed Better Auth hosted on the `auth` Neon Function** against the dev-branch Postgres, with the official Better Auth Expo client (expoClient + expo-secure-store). Managed Better Auth stays provisioned-but-unused on the branches.

#### Stage 9 — Real Data and Release

- Status: Completed
- Planning: Completed (2026-12-05, planning package in `specs/2026-12-05-stage-9-real-data-and-release/`; branch `feature/stage-9-real-data-and-release`)
- Implementation: Completed — plan Groups 1–9 (2026-12-05/06; planning package, Phases 9.1a/9.1b/9.1c + 9.1 checkpoint, 9.2 mock swap, 9.3 avatar + logo upload, 9.4 quality gate, 9.x closeout)
- Verification: Completed (2026-12-06 — full validation.md gate green: §1–§5 checked with evidence at their groups, closeout gate re-run clean, §6 merge-readiness boxes checked; see §6 9.x closeout entry)
- Completed date: 2026-12-06

**Notes:**

- Phase 9.1 — Backend APIs: user-scoped companies/applications/timeline/dashboard endpoints; atomic status updates in one transaction; safe company delete.
- Phase 9.2 — Swap mock repositories: Neon implementations behind the existing interfaces, no UI rewrites; remove mock auth + fixtures from the running app.
- Phase 9.3 — Profile avatar upload: Neon Object Storage with server-side authorization; integrated into the profile tab; cleanup on delete.
- Phase 9.4 — Quality gate and release builds: cross-user security testing, network-failure behavior, full regression walk, iOS/Android release builds.

---

## 5. Current Phase Tracker

> Stage 9 planning package committed 2026-12-05 (`docs(9.0):`, `8b4c270`) on `feature/stage-9-real-data-and-release`: `specs/2026-12-05-stage-9-real-data-and-release/{plan,requirements,validation}.md`. User decisions recorded: 9.2 keeps the `useFocusEffect` pattern (no TanStack Query, D7); 9.4 is a verification gate with iOS/Android release builds deferred to post-merge (D8). Implementation starts at plan.md Group 2 (Phase 9.1a API foundation).

Use this section to identify the exact phase currently being implemented.

| Field             | Value                                                                         |
| ----------------- | ----------------------------------------------------------------------------- |
| Current Stage     | Stage 9 — Real Data and Release (Part B)                                      |
| Current Phase     | Group 9 — Stage closeout — closed 2026-12-06; Stage 9 Completed, PR open      |
| Phase Objective   | Full gate re-run, remaining validation boxes, progress.md closeout, PR        |
| Phase Status      | Stage 9 Completed — validation.md fully green, closeout gate clean, PR opened |
| Started Date      | 2026-12-06                                                                    |
| Target Completion | —                                                                             |
| Completed Date    | 2026-12-06                                                                    |

### Current Phase Tasks

Stage 9 (`specs/2026-12-05-stage-9-real-data-and-release/plan.md`):

- [x] Group 1 — Branch and planning package (`docs(9.0):`).
- [x] Group 2 — Phase 9.1a: API foundation (`feat(9.1):`).
- [x] Group 3 — Phase 9.1b: Companies + Applications endpoints (`feat(9.1):`).
- [x] Group 4 — Phase 9.1c: Timeline, Dashboard, Profile endpoints (`feat(9.1):`).
- [x] Group 5 — Phase 9.1 closeout checkpoint (`docs(9.1):`).
- [x] Group 6 — Phase 9.2: Swap mock repositories (`feat(9.2):`) — closed: device walk covered by the user's 2026-12-05 regression walk (§2 fully green).
- [x] Group 7 — Phase 9.3: Avatar + company logo upload (`feat(9.3):`) — user-confirmed in Expo Go (2026-12-05).
- [x] Group 8 — Phase 9.4: Quality gate (`docs(9.4):`, `f2aa5c9`) — closed: cross-user matrix 28/28, network/error paths verified, device regression walk + offline pass user-confirmed in Expo Go (2026-12-05).
- [x] Group 9 — Stage closeout (`docs(9.x):`) — closed 2026-12-06: full gate clean, validation.md fully green, Stage 9 → Completed, PR opened.

Side task (user request, 2026-12-05, done during Group 2): app logo generated (`design/app-logo.svg`) and wired into the launcher icons, splash screen, adaptive icon layers, and the auth screens' hero (AuthShell logo bubble replaced with the logo mark).

---

## 6. Phase Implementation History

Append a new entry whenever a phase is completed.

#### 9.x — Stage closeout: final gate, merge readiness, PR (plan Group 9)

**What Was Done:**

- Full local gate re-run at closeout (2026-12-06): `npx tsc --noEmit` clean · `npx expo lint` clean · `npx prettier --check src specs` clean.
- Ran the remaining `validation.md` checks: §1–§5 were already fully checked with evidence at their owning groups (9.1 endpoint matrix, 9.2 swap + DoD 7 diff gate, 9.3 upload/authz/cleanup, 9.4 cross-user matrix + network pass + device regression walk, project-wide gate/DoD/credential grep) — nothing remained unchecked there; the closeout confirmed the boxes and checked §6's merge-readiness rows against this entry.
- `specs/progress.md` updated: §1 status → Stage 9 Completed, Part B table row → Completed, Stage 9 log → Completed (2026-12-06), §5 tracker → Group 9 closed, §11 summary → release-build next step.
- Opened the PR with a per-group roll-up (Groups 1–9); merge only after validation.md is fully green (it is).

**Files Modified:**

- `specs/progress.md`, `specs/2026-12-05-stage-9-real-data-and-release/validation.md`

**Verification:**

- TypeScript: Pass · Lint: Pass · Prettier: Pass · validation.md: every box checked

**Issues / Blockers:**

- None open.

**Git Commit:**

- `docs(9.x):` (this commit)

#### 9.4 — Quality gate: cross-user matrix, network-failure behavior, DoD (plan Group 8)

**What Was Done:**

- **Cross-user security matrix across all endpoints** (validation §4, curl against the deployed `development` branch with two real accounts, A = `qa93avatar` / B = `qa93opponent`, both sessions verified via `/health` first): B probed every A-owned resource — company detail/patch/delete/logo-upload on both of A's companies → 404; application detail/patch/delete/status-update/events list/events create → 404 (events create re-probed with a fully valid body — the schema runs before the ownership check, so a malformed body 400s for _any_ id, leaking nothing); application create + patch referencing A's company ids → 400 `invalid_company`; B's `/companies`, `/applications`, `/dashboard`, `/profile` payloads contain none of A's ids and serve only B's own row; A's data byte-checked unchanged after the burst (status still `applied`, company name intact, own timeline read 200); all endpoints 401 unauthenticated; handled validation shapes from B (bad status enum 400, malformed id 400 `invalid_id`).
- Two probe corrections during the run (probe-side, no app bugs): the bad-URL company create returned 201 because I sent the wrong field (`website`) — the contract's `websiteUrl` validates identically to the app form (verified with the repo's Zod 4.6.7: `z.url()` uses the WHATWG parser, so `htp:/bad` parses — the app's own `companyFormSchema` accepts it too; no drift). The "missing initial timeline event" observation was parity-correct: the mock's `create` appends no event either. B's own-application PATCH pointing at A's company → 400 `invalid_company` (the last matrix cell). Probe rows cleaned up afterward (B's lists empty again).
- **Network-failure behavior, code-verified on every data path**: `src/lib/api/client.ts` maps fetch-level failures (offline/DNS/TLS) to the typed `ApiError(status 0)` with the friendly `NETWORK_DOWN_MESSAGE` (the `session.tsx` idiom), 401 → the session-expired message, non-JSON bodies → status-derived message, unreadable JSON → handled error — every failure is a typed `ApiError`, never a raw throw. All nine data-path hooks catch: both lists + dashboard (error state + ErrorState/retry), application/company detail (404 → null semantics preserved), both forms (submit `.catch` + error state, the logo-upload retry path included), `updateStatus`/`delete` (catch → false → the spinner sheets/dialogs keep their retry captions), `use-profile` (read + `changeAvatar`/`removeAvatar` catches; sheet surfaces the failure). Server-side handled shapes re-verified in the matrix run above (401/400/404, no 500s).
- **Full local gate**: `npx tsc --noEmit` clean · `npx expo lint` clean · `npx prettier --check src specs` clean · web route walk on a fresh dev server — `/`, `/sign-in`, `/sign-up`, `/home`, `/applications`, `/companies`, `/profile`, `/applications/add`, `/companies/add` all HTTP 200 · Android entry bundle compiles (HTTP 200, 6.9 MB — build-ready evidence for the D8 deferral).
- **DoD 6**: `master...HEAD` package.json diff = 4 runtime deps (`hono` — the api Function's router, 9.1a; `@aws-sdk/client-s3` + `@aws-sdk/s3-request-presigner` — Object Storage, 9.3; `expo-image-picker` — avatar/logo pick, 9.3) + 1 devDependency (`sharp` — `scripts/generate-logo-assets.js`, the committed SVG→launcher-icon/splash pipeline from the app-logo side task; verified via grep that nothing else imports it) — each justified.
- **DoD 7**: `master...HEAD` touches no `src/app`/`src/components` file beyond this stage's recorded user-sanctioned work — the §3 avatar/logo integrations (profile tab, company form + grid + detail, application-card/logo renders, home header avatar) and the mid-stage user-requested UX pass (salary fields, spinner idioms, `ConfirmationDialog.busy`, auth-shell logo hero).
- **Credential grep**: `git grep -E "postgresql://|neon\.tech|npg_"` over tracked files — zero code hits (spec prose only); mock-import gate green (only `src/repositories/mock/*` touches fixtures).
- **Release-build deferral recorded** (D8): §11 updated — iOS/Android release builds (EAS or a local toolchain, to be decided then) are the explicit post-merge next step; the codebase is left build-ready (no known blockers — typecheck/lint clean, Android entry bundle compiles, no pending schema/config work).

**Remaining for the user's Expo Go pass** (same device-QA pattern as Groups 6–7): the on-device regression walk of all journeys (auth, dashboard, applications, companies, profile) and the offline/airplane-mode pass on the data paths — **completed and user-confirmed the same day (2026-12-05, "yes worked")**: the full walk passed (auth, dashboard metrics + chart, applications incl. status/timeline/delete, companies incl. delete refusal, profile) and the offline pass produced handled states. validation §2's device-walk boxes (screen walk, company walk, dashboard, profile) and §4's regression + network boxes are checked on that confirmation; §6 Group 6 closed accordingly.

**Files Modified:**

- `specs/progress.md` (this entry, §5 tracker, §9 quality boxes, §11) · `specs/2026-12-05-stage-9-real-data-and-release/validation.md` (§4/§5 boxes with evidence)

**Verification:**

- TypeScript: Pass · Lint: Pass · Prettier: Pass · Cross-user matrix: 28/28 (25 first pass + 3 corrected probes) · Route walk: 9/9 HTTP 200 · Android bundle: HTTP 200

**Issues / Blockers:**

- None open. Device QA pending the user (walk + offline pass).

**Git Commit:**

- `docs(9.4):` ×2 — `f2aa5c9` (automated portion) + the user-confirmation commit (this one)

#### 9.3 — Avatar + company logo upload on Neon Object Storage (plan Group 7, code portion)

**What Was Done:**

- `neon.ts` gained a `buckets: { media: {} }` block — one private bucket serving both avatars and logos, key-namespaced (`avatars/<userId>/…`, `logos/<userId>/<companyId>/…`). Plan step 1 said "provision via MCP"; the neon-object-storage skill's IaC route was used instead (declarative bucket + `neon deploy`), so the bucket is declared alongside the functions and future branches inherit it at checkout time — an MCP-created bucket would sit undeclared and risk reconcile drift (§7 row). `neon deploy` provisioned `media` on the linked `development` branch and redeployed both Functions; root `.env.local` folded back into `backend/.env.local` (D3).
- `backend/lib/storage.ts` — module-scope S3 client (`forcePathStyle: true`, credentials/endpoint/region from the runtime-injected `AWS_*` vars — no secrets in code, D3), allowlisted content types (JPEG/PNG/WebP), 5 MB cap, fresh-key-per-upload (`newImageKey`), `deleteImage` (missing-key tolerant cleanup) and `presignImageUrl` (1 h presigned GET — the signature rides in the query string, no credentials in any URL).
- Endpoints (`api` Function): `POST /profile/avatar` + `DELETE /profile/avatar` (upload/clear the session user's own avatar; the key is always derived from the session user id — no client-supplied key exists to accept or reject), `POST /companies/:id/logo` (ownership-verified company; key under the verified company's owner subtree — a foreign id is 404 before any storage call), and company delete now removes the logo object. Replacement uploads delete the replaced object after the row repoints; profile/company responses serialize `avatar_key`/`logo_key` to presigned `avatarUrl`/`logoUrl` (keys never leave the server — `toCompany` is async-presigning now, presign failures leave the field absent rather than 500ing). Upload readers share one `readUploadedImage` helper: multipart parse/type/size failures are handled 400s (`invalid_upload`/`invalid_file`/`file_too_large`), never 500s.
- Client, behind the interfaces (D2 — the `ProfileRepository` stays read-only and the company interfaces gain no upload methods): `src/lib/api/storage.ts` uploads via `FormData` through the shared `apiRequest` (native `{uri,name,type}` part, web Blob part); `src/features/profile/use-profile.ts` (new hook, useFocusEffect read idiom) drives `changeAvatar` (permission → picker → client-side size pre-check → upload) and `removeAvatar`; `src/lib/api/expo-image-picker` integration via `npx expo install expo-image-picker` (§7 DoD 6 row).
- Sanctioned screen integrations (validation.md §3 only): the Profile tab renders the real avatar with Add/Change/Remove Photo actions; the shared `CompanyForm` gains a logo slot (preview + Choose Logo) and both company routes stage the pick — `saveCompany` uploads the logo after create/update, with a retry path that updates the created row instead of duplicating when the logo step fails; the companies grid and company detail render `logoUrl` (Logo component) with the initials letter-mark fallback.

**Files Created:** `backend/lib/storage.ts`, `src/lib/api/storage.ts`, `src/features/profile/{use-profile.ts,index.ts}`

**Files Modified:** `neon.ts`, `backend/functions/api/{helpers.ts,routes/companies.ts,routes/profile.ts}`, `src/app/(tabs)/profile.tsx`, `src/app/(tabs)/companies.tsx`, `src/app/companies/[id].tsx`, `src/app/companies/add.tsx`, `src/app/companies/edit/[id].tsx`, `src/features/companies/{company-form.tsx,use-company-form.ts}`, `package.json` (+`@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`, `expo-image-picker`)

**Verification:** `npx tsc --noEmit` clean · `npx expo lint` clean · prettier clean. curl on the deployed `development` branch with two fresh accounts: avatar upload → 200 with presigned `avatarUrl`; presigned GET → 200 `image/jpeg`; re-upload replaces the object (old key deleted); `DELETE /profile/avatar` clears the key and empties the `avatars/` subtree; company logo upload/replace under `logos/<userId>/<companyId>/`, company delete removes the object (bucket listing via MCP empty); bad type → 400 `invalid_file`, 6 MB → 400 `file_too_large`, missing field → 400 `invalid_upload`, unauthenticated upload → 401; second-user probes — foreign company GET/logo POST → 404 (no existence leak), foreign data absent from the other user's list/profile responses. **On-device upload QA in Expo Go: user-confirmed (2026-12-05) — uploads render, the ⋮ menu works, and the follow-up rounds resolved the reported transport failure, the focus-refetch flash, and the shared-spinner nit (spinner now scoped to the tapped option).**

**Follow-up (2026-12-05, first device QA + user requests):**

- **Upload transport switched from multipart to base64 JSON** (device QA: every avatar/logo upload died client-side with the network-down `ApiError` — "Could not reach the server…" — while every JSON request to the same host succeeded, isolating the failure to RN's multipart `FormData` path in Expo Go). `expo-image-picker` now picks with `base64: true` and the upload bodies are `{ base64, mimeType }` JSON (new `image-schemas.ts` contract, `readImageUpload` server reader: data-URL prefix tolerated, decode/type/size checks unchanged), riding the identical session/JSON path as every other endpoint on all platforms. Redeployed to `development` (root `.env.local` folded back, D3) and re-verified by curl: upload → 200 with presigned URL, `text/plain` → 400 `invalid_file`, corrupt base64 → 400 `invalid_upload`, unauth → 401; logo upload + company-delete cleanup re-verified (bucket listing empty).
- **Profile tab: "Edit Profile Picture" moved behind a 3-dots menu** (user request): a `MoreVertical` icon button on the profile card's top-right opens the app's `BottomSheet` with Add/Change Photo and Remove Photo (shown when an avatar exists) — the direct buttons are gone. The sheet stays open with a spinner until the action resolves and closes on success (the status-sheet idiom), surfacing failures inside the sheet; the hooks now return success booleans to support that.
- **Company form: logo slot left-aligned** (user request): the Choose Logo button now stacks below the preview (flush-left with the other form elements) instead of sitting beside the logo in a row.

**Follow-up 2 (2026-12-05, second device QA + user requests):**

- **Image flash on focus refetch fixed** (user report: avatar/logo renders, flashes, renders again on the Profile and Companies screens): every fetch minted a fresh presigned URL (new signature → RN `Image` reloads the source). `presignImageUrl` now signs with an hour-floored date and a 24 h TTL — every presign of the same key within the hour window yields a byte-identical URL, so the client's image cache absorbs the focus refetches (curl-verified: consecutive `/profile` reads return identical URLs; worst-case remaining validity 23 h, still credential-free). Redeployed to `development` (root `.env.local` folded back, D3).
- **Home dashboard avatar** (user request): the header Avatar renders the real `profile.avatarUrl` — the dashboard hook already loads the profile; initials remain the fallback.
- **Logo slot spacing** (user request): the empty placeholder box no longer renders before anything is picked (the Choose Logo button sits flush at the top of the form) and the preview/button gap tightens to `space.xs`.
- **Dummy logos seeded for all dev-branch companies** (user request, 2026-12-05): a one-off script (temp dir, not committed) uploaded a flat-color letter-mark PNG per company (`logos/<userId>/<companyId>/<uuid>.png`, the API's key convention) and set `companies.logo_key` — 18 companies across all three dev accounts (same dummy style the user confirmed keeping; nothing production touched, D5). Every seeded logo presigns and renders (sample verified 200 `image/png`); the Companies grid, company detail, and application cards now exercise real logo rendering in QA.
- **Wordmarks replaced with realistic placeholder logos + logos everywhere a company renders** (user feedback, 2026-12-05: "I don't like these wordmark logos"): a second one-off pass replaced the letter-marks with realistic placeholder brand logos (extracted from logoipsum.com's free inline placeholder set, composited onto white rounded tiles — 11 distinct marks, one per unique company name across accounts, visual contact sheet checked) using the API's replacement semantics (new key, row repointed, replaced object deleted; the user's own Systems Ltd upload left untouched; bucket listing shows exactly 20 objects, no orphans). Screens: the application cards on the applications list, home's Recent Applications, the application detail header, and the company-select sheet rows now render `logoUrl` with the initials fallback — so logos appear everywhere a company does (grid + detail already did).

#### 9.x — User-requested UX pass on the swapped app (during Group 6 device QA feedback)

**What Was Done** (commit `91497b3`, all per the user's 2026-12-05 message — these are sanctioned screen/component changes):

- **Salary capture + display** (reverses the Stage 7 D7 form omission, user decision): optional Salary Min/Max (+ Currency) numeric fields on the add-application form, validated client-side as positive whole numbers with the min ≤ max CHECK mirrored in `addApplicationSchema`; `formatSalary` moved to `src/domain/application/labels.ts` (returns `undefined` when absent) and rendered on the ApplicationCard meta line (`salary?` prop) across the applications list, home recent list, and company related list, plus the detail screen's Salary row ("—" fallback).
- **Spinners on blocking network waits** (user question "when should there be a spinner"): answer recorded — every action the user waits on gets a spinner (form submits already had `loading`); the status sheet now stays open with an ActivityIndicator until the atomic `updateStatus` resolves, closing on success and showing a retry caption on failure; both delete dialogs (application + company) keep their confirm button spinning (`ConfirmationDialog` new `busy` prop, cancel locked) and never close on a maybe-incomplete network action; list refetches stay silent by design (skeletons on first load only).
- **Pakistan timezone** (user request): `DISPLAY_TIME_ZONE = "Asia/Karachi"` in `src/domain/dashboard/activity.ts`; `formatDate`, the chart axis labels, and `buildActivitySeries` buckets all pin to it (PKT has no DST). The backend's dashboard endpoint imports the same function, so server-side buckets match; date **storage** remains UTC instants.
- **Activity chart light restyle** (user request): toggle labels "7 Days"/"30 Days" → "Week"/"Month"; chips use light fills (active = light lavender + purple text, inactive = muted surface) instead of the solid purple fill; filled bars switched from the purple gradient to the soft applied-green pastel with hollow zero days.
- **Bell removed** from the home header (user request; notifications are out of scope — no indicator was added).
- **`iconButton`/`iconGhost` render true circles**: the base `minHeight` (50) was overriding the 40-width icon-button variant and stretching it into a capsule; the variants now pin height + minHeight to `controlHeight.iconButton`.

**Verification**: `npx tsc --noEmit` clean · `npx expo lint` clean · prettier clean · route walk `/`, `/home`, `/applications`, `/applications/add`, `/companies`, `/profile` all HTTP 200 on a fresh dev server. **User-confirmed in Expo Go (2026-12-05)** after the follow-up pass (commit `2a0785e`: bars restored to the lighter-purple linear gradient with lavender zero-day stubs — the green-pastel interpretation was rejected; light chips confirmed; small live spinners added above every initial skeleton state because the static skeletons alone read as inert during network waits).

#### 9.2 — Swap mock repositories for Neon implementations (plan Group 6, code portion)

**What Was Done** (commit `0965105`):

- `src/lib/api/client.ts` — session-aware fetch layer: base URL from the recorded `EXPO_PUBLIC_API_URL` convention (dev-branch Function URL as default, mirroring the auth client; no connection strings, D3); native requests attach the Better Auth session cookie via `authClient.getCookie()` (the `expoClient` plugin's documented path for custom fetches), web render uses `credentials: "include"` with the Function's Allow-Credentials CORS; failures map to a typed `ApiError` (HTTP status + server code/message/fields) reusing the `session.tsx` idiom — fetch-level failures surface as the friendly offline message, 401 as a session-expired message.
- `src/repositories/neon/{application,company,profile}.neon.ts` + barrel — the three repository interfaces implemented against the Phase 9.1 endpoints, satisfying them exactly (D2): composed `list()` maps 1:1 onto `GET /applications` (query/status/sort **and** the `companyId` narrowing `getApplicationsByCompany` uses); `updateStatus` is the server's atomic transaction (no client-composed events, D1); company delete returns the typed `has_applications` refusal verbatim, never thrown; 404s map to the mock's null (getById/update), false (delete), [] (events), and `{ok: true}` (absent company delete) semantics; `ApplicationListOptions` gained the optional `companyId` field the server's list contract already served.
- The 7 feature hooks retargeted to the neon barrel — import lines and singleton names only; hook logic, the `useFocusEffect` pattern, and all screens/components untouched (D6/D7). No TanStack Query introduced.
- Mock quarantine held: fixtures are imported only by `src/repositories/mock/*` (grep gate); no `src/app|components|features` file imports the mock barrel anymore; the mock barrel stays for the dev-only reset helper.

**Verification**: `npx tsc --noEmit` clean · `npx expo lint` clean · prettier clean · mock-import gates green · DoD 7 clean for the swap itself (no `src/app/` or `src/components/` files touched) · web route walk 200 across `/`, `/home`, `/applications`, `/companies`, `/profile` · deployed `api` Function returns the unauth 401 shape. **Device QA in Expo Go (validation.md §2 walk) pending the user's confirmation.**

Known consideration: search fires one network request per keystroke (the mock was instant; hooks intentionally unchanged per D7) — flagged to the user for the device walk.

#### 9.1 — Phase closeout checkpoint (plan Group 5)

**What Was Done:**

- Full local gate: `npx tsc --noEmit` clean · `npx expo lint` clean · `npx prettier --check src specs` clean.
- Mid-stage review: the Phase 9.1 endpoint matrix in `validation.md` §1 checked off before any repository-swap work begins — all 11 boxes verified against the recorded evidence in the 9.1a/9.1b/9.1c entries below (plumbing + D4 scoping, base-URL convention in §7, contract-valid company/application CRUD incl. the typed delete refusal, atomic status update with exactly one event append, chronological ownership-scoped timeline, hand-checked dashboard math, key-free profile shape, cross-user probes, handled validation failures, migrations/env discipline with every `.env.local` folded back).
- No §7 decision additions were owed: the base-URL convention and endpoint-group decisions were recorded during Groups 2–4 (rows dated 2026-12-05).
- Backend-only group — app untouched, still boots.

**Verification:**

- TypeScript: Pass · Lint: Pass · Prettier: Pass
- `validation.md` §1: fully green (2026-12-05) — Phase 9.1 gate cleared; plan Group 6 (Phase 9.2 mock-swap) authorized to start

#### 9.1c — Timeline, dashboard, and profile-read endpoints (plan Group 4)

**What Was Done:**

- Timeline endpoints (`backend/functions/api/routes/timeline.ts`): `GET /applications/:id/events` (chronological — `occurred_at` asc with `created_at` tie-break, the exact order the mock's `getEventsByApplication` returns) and `POST /applications/:id/events` (Stage 8.2c `createApplicationEventSchema`; the path id is authoritative and a mismatched body `applicationId` is a handled 400). Both resolve the parent application through the applications routes' shared `findOwnedApplication` ownership filter, so a foreign application id is a 404, not a leak.
- Dashboard endpoint (`backend/functions/api/routes/dashboard.ts`): `GET /dashboard` returning totals (total/applied/interview/offer/rejected) and 7-day + 30-day activity windows, computed from the session user's `applications` rows. The math reuses the app's own pure domain functions (`computeDashboardMetrics`, `buildActivitySeries`) via relative-path imports (§7 options.ts precedent), so the server derives exactly what Stage 6 derived client-side; no derived/count columns exist (tech-stack §7). Buckets are built on the server clock ("today" = server now).
- Profile read endpoint (`backend/functions/api/routes/profile.ts`): `GET /profile` returning the `profileResponseSchema` shape — `profiles` row inner-joined with the Better Auth `user` row for the email, scoped by the session `userId`. `avatar_key` never leaves the server; the `avatarUrl` mapping is emitted only once the Phase 9.3 credential-free download path exists (the optional field stays absent meanwhile, like the mock profile).
- Seeded the `development` branch with fixture-equivalent data (the Stage 5 fixtures' content, real UUIDs): 8 companies, 14 applications across all four statuses / three work types / four employment types, and 22 timeline events — for the user's real account (`sajid@example.com`) **and** a fresh `qa-9c-main` QA account, so Group 6 device QA exercises realistic content either way. Second fresh account `qa-9c-other` exists for cross-user probing.
- Deployed the `api` Function to `development`; root `.env.local` folded back into `backend/.env.local` (D3).

**Files Created:**

- `backend/functions/api/routes/timeline.ts`, `backend/functions/api/routes/dashboard.ts`, `backend/functions/api/routes/profile.ts`

**Files Modified:**

- `backend/functions/api/index.ts` (mounts the three route groups)
- `backend/functions/api/routes/applications.ts` (exported `findOwnedApplication` for the timeline routes)

**Verification:**

- TypeScript: Pass (`npx tsc --noEmit` clean) · Lint: Pass (`npx expo lint` clean)
- curl on the deployed `development` branch: unauth 401 on all three new groups; timeline list returns the seeded 4 events in chronological order, create → 201 and the list then returns 5; dashboard math hand-checked against the seeded rows (7 applied / 3 interview / 1 offer / 3 rejected = 14 total; 7d counts match the appliedAt dates 11-28/30, 12-01/02; 30d counts match); profile returns the session's own name/email with no storage key present
- Cross-user probes (`qa-9c-other` vs `qa-9c-main`'s ids): foreign events list → 404, foreign event create → 404, profile/dashboard show only the other user's own data
- Validation failures: malformed id → 400 `invalid_id`; missing `title` → 400 `validation_error` with field message; mismatched body `applicationId` → 400 `mismatched_application`; bad `occurredAt` → 400 — no 500s

#### 9.1b — Companies + applications endpoints (plan Group 3)

**What Was Done:**

- Implemented the companies endpoints on the `api` Function (`backend/functions/api/routes/companies.ts`): list (optionally `?query=` case-insensitive name search), detail, create, update (PATCH), delete — every query scoped by the session-derived `userId` (D4); delete refuses with the typed `has_applications` + `applicationCount` shape (D2 `DeleteCompanyResult`) when applications reference the company, deletes otherwise.
- Implemented the applications endpoints (`backend/functions/api/routes/applications.ts`): the composed list query (search across job title **and company name** via a companies join / status filter / `appliedAt` sort / `companyId` narrowing — `ApplicationListOptions` served server-side), detail, create, update, delete; create and PATCH pre-check company ownership with the handled `invalid_company` shape (the composite FK would otherwise surface as a 500).
- Atomic `updateStatus` (mission §8.5): one Drizzle transaction updates the application row (`SELECT … FOR UPDATE`) and appends exactly one timeline event; the event `eventType`/`title`/`description` mirror the mock's `statusEventType`/`statusEventTitle` semantics; no event fields are client-supplied; historical events are never deleted (D1).
- Shared handler helpers (`backend/functions/api/helpers.ts`): Hono env typing, the handled error shapes (400 `validation_error` with field messages from zod, `invalid_id`, `invalid_company`; 404 `not_found` — also used for foreign ids, no existence leak), and row→domain serializers that omit nullish optionals and never expose `logo_key` (D2 contract preservation).
- List-query contracts added to `backend/lib/validation/` (`companyListQuerySchema`, `applicationListQuerySchema`).
- **Found and fixed a latent schema gap:** the `profiles` table was never populated — every ownership insert FK-failed (first companies create 500'd; function logs). Fix: Better Auth `databaseHooks.user.create.after` now inserts a `profiles` row for every new sign-up (in `backend/lib/auth/index.ts`), and a one-time backfill inserted profiles for the branch's existing auth users.
- Deployed twice to `development` (initial + the profiles fix); root `.env.local` folded back into `backend/.env.local` after each (D3).

**Files Created:**

- `backend/functions/api/routes/companies.ts`, `backend/functions/api/routes/applications.ts`, `backend/functions/api/helpers.ts`

**Files Modified:**

- `backend/functions/api/index.ts` (mounts the two route groups)
- `backend/lib/auth/index.ts` (profile-creation database hook)
- `backend/lib/validation/{company,application}-schemas.ts` (list-query contracts)

**Verification:**

- TypeScript: Pass (`npx tsc --noEmit` clean) · Lint: Pass (`npx expo lint` clean) · Prettier: clean on the new backend files
- curl endpoint matrix on the deployed `development` branch (two fresh test users): unauth 401; company create/list/search/detail/patch 200/201; applications create/list (status filter, job-title **and company-name** search, `most_recent` sort, `companyId` narrow)/patch; atomic status ×2 (applied→interview→offer) — exactly one event appended per change, verified via MCP SQL (`application_events`); company-delete refusal `{"ok":false,"reason":"has_applications","applicationCount":1}`; app delete cascades its events; company delete succeeds once empty
- Cross-user probes (user 2 vs user 1's ids): GET/PATCH/DELETE/status-update on foreign company and application → 404 `not_found` (not merely filtered); foreign lists empty
- Validation failures: empty name / bad URL / bad status enum → 400 with field messages; malformed id → 400 `invalid_id`; unknown id → 404; foreign company on create → 400 `invalid_company` — no 500s

#### 9.1a — API foundation: shared plumbing + authenticated stub endpoint (plan Group 2)

- Status: Completed
- Objective: shared Function plumbing under `backend/lib/` (session verification, CORS, db helper), app→API base-URL convention, one authenticated stub endpoint proven end to end.
- Dates: Started 2026-12-05 · Completed 2026-12-05

**What Was Done:**

- Read the neon-functions skill; confirmed the Stage 8 patterns (module-scope pool + `attachDatabasePool`, hand-rolled CORS) are still the current guidance for this runtime.
- Extracted the shared plumbing under `backend/lib/`: `lib/cors.ts` (trusted-origin checks + preflight/response header stamping, extracted verbatim from the auth Function), `lib/db.ts` (module-scope pool + Drizzle instance typed with the full schema), `lib/auth/index.ts` (the Better Auth instance moved out of the auth Function + `getSession(request)` verification helper + the shared unauthorized response shape).
- The auth Function now imports `lib/auth` and `lib/cors` (its `auth.ts` is a re-export; behavior unchanged).
- Stood up the new `api` Function (Hono router) hosting all data endpoints under one URL, with a session guard middleware and the authenticated stub `GET /health` returning `{ ok, userId }` from the verified session.
- Deployed to the `development` branch and verified the roundtrip with curl: signed in against the auth Function, presented the session cookie to `GET /health` → `200 {ok:true, userId:<real id>}`; without a session → `401 {"error":{"code":"unauthorized",…}}`; preflight `204` with a trusted origin / `400` without.
- Fixed a real bug the roundtrip caught: without `BETTER_AUTH_URL` declared on the `api` Function, Better Auth fell back to a non-https baseURL and derived the cookie name without the `__Secure-` prefix — `getSession` looked for a differently-named cookie and every request 401'd. Both Functions now declare `BETTER_AUTH_URL` (and the secret); `neon.ts` documents why.

**Files Created:**

- `backend/lib/cors.ts`, `backend/lib/db.ts`, `backend/lib/auth/index.ts`
- `backend/functions/api/index.ts`

**Files Modified:**

- `neon.ts` (new `api` function + env declarations)
- `backend/functions/auth/{auth,index}.ts` (now import the shared lib)
- `backend/.env.example` (documented the `EXPO_PUBLIC_*` convention)
- `package.json` / `package-lock.json` (`hono` — server-side router for the data Function)

**Verification:**

- TypeScript: Pass (`npx tsc --noEmit` clean)
- Lint: Pass (`npx expo lint` clean)
- Tests: Not Run (no suite configured)
- Manual QA: curl roundtrip against the deployed `development` branch — unauth 401 shape, authed 200 with real `userId`, CORS preflight 204/400. Root `.env.local` folded back into `backend/.env.local` after both deploys (D3).

**Issues / Blockers:**

- None open.

**Decisions Made:**

- See §7 (base-URL convention, 2026-12-05).

**Git Commit:**

- `feat(9.1):` (this commit)

#### 8.x — Stage closeout: verification, documentation, PR (plan Group 7)

- Status: Completed
- Started: 2026-12-05
- Completed: 2026-12-05
- Objective: Stage 8 verified, documented, and merge-ready (plan Group 7).

**Closeout verification:**

- Full gate: `npx tsc --noEmit` clean, `npx expo lint` clean, `npx prettier --check src specs` clean (closeout runs, 2026-12-05).
- Boot verification against the finished code: fresh dev-server route walk — `/`, `/sign-in`, `/sign-up`, `/home`, `/applications`, `/companies`, `/profile`, `/applications/add`, `/companies/add`, plus both detail-route variants with nonexistent ids — all HTTP 200; Android entry bundle compiles (6.9 MB, expo-router shell); Android root-layout route bundle (7.2 MB) carries the real session wiring (`SessionProvider` ×9, `sessionPending`, `expo-secure-store` ×6).
- Credential hygiene: `git grep postgresql://|neon\.tech|npg_` over tracked files — zero hits outside spec prose; connection strings live only in gitignored `backend/.env*` (D3).
- Mock-session removal: zero references to `mock-session`/`useMockSession`/`MOCK_PROFILE` in `src/`; mock-data import gate clean (only `src/repositories/mock/*` touches fixtures).
- DoD 6 (`master...HEAD` package.json diff): only the sanctioned sets — `@neon/config`/`@neon/env` (Group 1 fold-in), `drizzle-orm`/`pg`/`@types/pg`/`dotenv`/`drizzle-kit` (8.2a), `better-auth`/`@better-auth/expo`/`@neon/functions`/`expo-secure-store`/`expo-network` (8.3) — each justified in §7.
- DoD 7 (`master...HEAD` screens/components diff): exactly the session-hook swaps (`_layout.tsx`, `index.tsx`, `(tabs)/_layout.tsx`, `(tabs)/home.tsx`, `(tabs)/profile.tsx`, `(auth)/sign-in.tsx`, `(auth)/sign-up.tsx`) plus one sanctioned exception — `src/components/ui/button.tsx` (user-reported loading-spinner white-on-white fix, `e0e6e04`; loading-only change, no visual redesign).
- **On-device acceptance (Expo Go, real device — stronger than the standing no-emulator fallback):** sign-up creates the account and enters the app (**user-confirmed**, 2026-12-04); wrong password shows the handled "Invalid email or password" message (**user-confirmed**, 2026-12-05); sign-out returns to sign-in with the flash fixed (**user-confirmed**, 2026-12-05); the session persists across a full app restart via SecureStore (**user-confirmed**, 2026-12-05). Server-side flows additionally curl-verified against the deployed Function (sign-up/get-session/sign-in/wrong-password 401/sign-out revoke, all on the `/api/auth` paths the client uses).
- `specs/2026-12-04-stage-8-neon-foundation-auth/validation.md`: every box checked with evidence; merge-gate green.

**Files Created:**

- None (verification + documentation phase)

**Files Modified:**

- `specs/2026-12-04-stage-8-neon-foundation-auth/validation.md` (all boxes checked + evidence)
- `specs/progress.md`

**Issues / Blockers:**

- None (the Phase 8.3 debugging round — INVALID_ORIGIN, then the basePath mismatch — is recorded in the 8.3 entry and §7; all resolved with user confirmation on device)

**Decisions Made:**

- None new — the Stage 8 decision set (D1–D8 in §7) was recorded during implementation, including the reversed basePath decision.

**Git Commit:**

- `docs(8.x):` (this commit)

#### 8.3 — Better Auth on the auth Neon Function (plan Group 6)

- Status: Completed
- Started: 2026-12-04
- Completed: 2026-12-04
- Objective: Real email/password authentication replacing the mock session without disturbing the UI (roadmap Phase 8.3). The plan named Managed Better Auth; Group 6's own verification changed the approach.

**Verification findings that shaped the phase (plan Group 6 step 1 — the check the plan was written for):**

- Managed Better Auth was already provisioned on both branches (`neon neon-auth status`; email/password enabled, sign-up open, no email verification required) — provisioning itself required no action.
- Neon documents Managed Better Auth for **web frameworks only** (Next.js, Vite+React, React Router, TanStack Router) — no React Native/Expo client anywhere in the docs, roadmap, or package home (neon-pkgs).
- `@neon/auth` 0.8.2 (inspected from the npm tarball) exports `.`, `/react`, `/vanilla`, `/next`, `/server` only — no React Native/Expo support; the Managed wrapper pins plugins and would reject Better Auth's Expo client plugin.
- Better Auth's official Expo integration (`expo()` server plugin + `expoClient()` client with expo-secure-store) needs the server-side `expo()` plugin, outside the Managed server's fixed plugin set.
- **Decision (user, 2026-12-04):** self-managed Better Auth on a Neon Function — the neon-auth skill's prescribed fallback — keeping Lakebase Postgres and tech-stack §2.3's "no separate backend server" rule. Managed Better Auth stays provisioned-but-unused.

**Implemented:**

- Server (`backend/functions/auth/`): `auth.ts` — Better Auth instance with `expo()` plugin, Drizzle adapter over the four generated tables, `emailAndPassword.enabled`, `basePath: ""` (the Function root is the mount point), explicit `baseURL` via declared `BETTER_AUTH_URL` env, `trustedOrigins` with the app scheme + Expo Go dev origins; `index.ts` — `default export { fetch }` delegating to `auth.handler`. Module-scope `pg` pool (max 5) + `attachDatabasePool` per the neon-functions skill.
- Schema: `@better-auth/cli generate` → `backend/db/schema/better-auth.ts` (user/session/account/verification; text ids matching 8.2b; amended to `timestamptz` to keep the 8.2b timestamp policy); wired into the schema barrel; migration `0001_rare_sumo.sql` generated, reviewed, applied to the **development branch** (D5) via the programmatic migrator (§8 drizzle-kit TUI note); verified via MCP inspection (tables, PKs, FKs, unique constraints, indexes).
- Deployment: `neon.ts` `functions.auth` block (source `backend/functions/auth/index.ts`; env `BETTER_AUTH_SECRET` + `BETTER_AUTH_URL` declared required) deployed with `neon deploy --env backend/.env.functions` (secret generated with `openssl rand -base64 32`, gitignored). D3 remediation ×2: `neon deploy`'s automatic env pull wrote root `.env.local` files that were moved to gitignored `backend/.env.local` after each deploy.
- Client (`src/lib/auth/client.ts`): `createAuthClient` from `better-auth/react` + `expoClient({ scheme: "jobapptracker", storagePrefix, storage: SecureStore })`; `baseURL` from `EXPO_PUBLIC_AUTH_API_URL` with the dev-branch Function URL as default; no-op storage shim on web (expo-secure-store is unavailable there).
- Session hook (`src/features/auth/session.tsx`): `SessionProvider`/`useSession` keeping the minimal D2 shape (`{ userId, email, name } | null`) plus `sessionPending` (guards hold during restore instead of flashing sign-in), typed `AuthResult` results, friendly messages for known Better Auth error codes, and explicit network-off handling (user request): fetch-level failures (no HTTP status) and the client's throw path surface as "Could not reach the server. Check your internet connection and try again."
- Consumer swap (plan step 4): root `_layout.tsx` (`MockSessionProvider` → `SessionProvider`), `index.tsx`, `(tabs)/_layout.tsx`, `(tabs)/home.tsx` (greeting first name), `(tabs)/profile.tsx` (card reads the real session; sign-out), `(auth)/sign-in.tsx` + `(auth)/sign-up.tsx` (real submit + an error line that only renders on auth failure — styled with `colors.destructive.text`/`typography.caption`, markup otherwise unchanged). `src/features/auth/mock-session.tsx` deleted.
- Expiration handling: Better Auth sessions are server-side rows (7-day expiry); expiration surfaces as the session reverting to null, which the tab-group guard turns into a redirect to sign-in.
- Follow-up fixes (user-reported sign-up failure from the web render, 2026-12-04, commit `0cdabbf`): the first on-app sign-up attempt returned the generic error — root cause `403 INVALID_ORIGIN`: on web the expoClient plugin is bypassed entirely (its `nativeScheme` is undefined), so the browser's own `Origin: http://localhost:<port>` hit the origin check untrusted, and Better Auth's router serves neither CORS preflights nor `Access-Control-Allow-Origin`. Fix: `trustedOrigins` widened to the app scheme + `exp://` (Expo Go) + `exp+jobapptracker://` (expo-dev-client) + localhost web-render origins (dev-only, per the Better Auth Expo guide), and a CORS middleware added to the function entry (204 preflight; ACAO + Allow-Credentials on responses, since session cookies are the transport) gating by the same rule set; client error extraction now falls back to `statusText` so unknown failures show their real reason. Verified via curl: preflight 204 with ACAO; POST 200 + ACAO for the web origin; native-style `expo-origin` 200; no-origin curl 200.
- Follow-up fixes (user-reported sign-up still failing in Expo Go, 2026-12-04/05, commits `e0e6e04` + `e932740`): (1) **the root cause** — request-level logging temporarily added to the function entry (removed after diagnosis) showed the app POSTing `/api/auth/sign-up/email` while the server-side `basePath: ""` experiment served routes at the function root: every client request 404'd silently, and a 404 body carries no code/message so the error line stayed empty (also fixed: `toAuthResult` now treats empty-string messages as absent). Restoring Better Auth's default `/api/auth` basePath re-aligned the client/server path contract; re-verified end-to-end on the exact paths and headers the app sends (sign-up 200 + user created, get-session 200, wrong-password 401, sign-out 200), and **sign-up confirmed working by the user in Expo Go** (2026-12-04). (2) `Button` loading state: the disabled fill flips to the light muted surface while the spinner kept the inverse (white) label color — invisible white-on-white on the auth screens' primary buttons; the spinner now uses the purple accent for every variant.

**Verification:**

- Server flow via curl against the deployed Function (dev branch): `/ok` 200; sign-up 200 (user + session created); `get-session` 200 with the session + user; sign-in 200; wrong password 401 `INVALID_EMAIL_OR_PASSWORD`; sign-out 200 with the app-scheme Origin and the session revoked (`get-session` → null after). Session rows in `public.session` confirmed via MCP (sign-out deletes the row).
- Full gate: `npx tsc --noEmit` clean, `npx expo lint` clean, `npx prettier --check src backend neon.ts` clean (after formatting the drizzle journal snapshot the generator wrote).
- Boot: web route walk on a fresh dev server — `/`, `/sign-in`, `/sign-up`, `/home`, `/applications`, `/companies`, `/profile`, `/applications/add`, `/companies/add` all 200 (one `/profile` 500 was the known §8 warmup noise; cleared on retry); web entry bundle compiles (11.5 MB) and carries `sessionPending`; Android entry bundle compiles (6.9 MB) and carries the `expo-origin`/`expoClient` markers; `src/app/index.bundle` and `(tabs)/_layout.bundle` contain `sessionPending` (guard wiring); sign-in bundle contains `signIn.email` + the offline message. Two §8 environment notes: the first `expo start --clear` run OOM'd Node's default heap (restarted with `NODE_OPTIONS=--max-old-space-size=6144`) and the server wedged once more before the warm-cache restart.
- Interactive QA (register → sign-in → tabs on a device, restart persistence, sign-out tap-through) remains deferred to the Phase 9.4 quality gate per the §8 no-emulator fallback — same treatment as Stages 4–7.

**Files Created:**

- `backend/functions/auth/{auth,index}.ts`
- `backend/db/schema/better-auth.ts`
- `backend/db/migrations/0001_rare_sumo.sql` + `backend/db/migrations/meta/0001_snapshot.json`
- `src/lib/auth/client.ts`
- `src/features/auth/session.tsx`
- `backend/.env.functions` (gitignored — secret + public URL)

**Files Modified:**

- `neon.ts` (functions block + env declarations)
- `package.json` / `package-lock.json` (better-auth, @better-auth/expo, expo-secure-store, expo-network, @neon/functions)
- `app.json` (expo-secure-store config plugin)
- `.gitignore` (backend/.env.functions)
- `backend/db/schema/index.ts`, `backend/db/migrations/meta/_journal.json`
- `src/app/_layout.tsx`, `src/app/index.tsx`, `src/app/(tabs)/_layout.tsx`, `src/app/(tabs)/home.tsx`, `src/app/(tabs)/profile.tsx`, `src/app/(auth)/sign-in.tsx`, `src/app/(auth)/sign-up.tsx`
- `src/features/auth/index.ts`
- `specs/progress.md`

**Files Deleted:**

- `src/features/auth/mock-session.tsx`

**Issues / Blockers:**

- Better Auth's server `basePath` defaults to `/api/auth` regardless of `baseURL` — the first two deploys 404'd at the root paths until `basePath: ""` was set; documented in §7.
- The first deploy's branch-var-derived baseURL fell back to Better Auth's default — replaced with the declared `BETTER_AUTH_URL` Function env; documented in §7.
- `drizzle-kit generate` and `@better-auth/cli generate` both prompt in non-TTY shells; `printf 'y\n' |` piping satisfied the CLI prompt (the drizzle-kit migrate hang workaround from §8 remains the migration path).

**Decisions Made:**

- Self-managed Better Auth on a Neon Function (user decision) + the config/env/schema/client decisions — see §7 (Stage 8, Phase 8.3 rows).

**Git Commit:**

- `467f3d0` — `feat(8.3):`

#### 8.2c — Zod validation layer (plan Group 5)

- Status: Completed
- Started: 2026-12-04
- Completed: 2026-12-04
- Objective: Zod schemas in `backend/lib/validation/` for the request/response contracts the Stage 9 APIs will need, mirroring the app's form-schema idiom; no API handlers yet (plan Group 5).

**Implemented:**

- `backend/lib/validation/common.ts` — shared primitives: `uuidIdSchema` (domain ids are UUIDs, tech-stack §7), `optionalUrlSchema` (the app's empty-or-valid-URL form idiom), `dateStringSchema` (non-empty date-parseable string, mirroring the app form's `appliedAt` rule).
- `application-schemas.ts` — `createApplicationSchema` (covers the full `CreateApplicationInput` surface: salary fields included since the table carries them — the mobile client never sends them while D7 keeps salary out of the form; salary-range refine mirrors the table's CHECK), `updateApplicationSchema` (partial), `statusUpdateSchema` (**status only** — the timeline event is generated by the owning layer in the same transaction, per the repository's atomic `updateStatus` semantics), `applicationStatusSchema`.
- `company-schemas.ts` — `createCompanySchema`/`updateCompanySchema` mirroring the app's `companyFormSchema`; `logoKey` deliberately absent (Phase 9.3 assigns storage keys server-side, never client-supplied).
- `event-schemas.ts` — `createApplicationEventSchema` for Phase 9.1's timeline create; `eventType` stays free text per the domain model (same rule as the table, plan Group 4).
- `profile-schemas.ts` — `profileResponseSchema` mirroring the domain `UserProfile` (the profile repository is read-only, Stage 5 D4, so no update contract until a UI feature needs one); `avatarUrl` in the response — the `avatar_key` → credential-free URL mapping happens server-side in Phase 9.3 and the key never leaves the server.
- Barrel `index.ts`; `.gitkeep` removed. Inferred types exported (`CreateApplicationRequest`, `StatusUpdateRequest`, `ProfileResponse`, …) for the Stage 9 handlers.

**Enum sync decision (plan Group 5 step 2 — see §7):**

- The backend **can** import from app source (one repo, root tsconfig), so per the plan's preferred option the value arrays are **imported from `src/features/applications/options.ts`** (`APPLICATION_STATUSES`/`WORK_TYPES`/`EMPLOYMENT_TYPES` — pure domain constants, no UI dependencies) rather than duplicated. The enum vocabularies have one runtime source and cannot drift. Only the theme literal in `profile-schemas.ts` is duplicated (src/types has no runtime array); it is `satisfies`-checked against the domain union so drift fails typecheck.
- Imports use **relative paths** (`../../../src/...`), not the `@/` alias — the backend's runtime module graph stays resolvable without Expo's tsconfig paths.

**Verification:**

- Full gate: `npx tsc --noEmit` clean, `npx expo lint` clean (exit 0), `npx prettier --check backend/lib/validation` clean.
- Runtime smoke (temporary script, removed after the run; schemas loaded via `node --experimental-strip-types` on a temp copy — Node's strip-types mode needs explicit extensions, a runner quirk, not a schema issue): ~20 assertions — valid create parses; invalid status/enum, bad UUID, non-parseable date, invalid URL, and the salary-range refine all reject; update schemas accept `{}` (partial); `statusUpdateSchema` strips unknown keys (Zod default, desired for the atomic endpoint); company/event/profile contracts accept and reject as designed. All passed.
- No app-bundle impact: backend files are outside `src/` and unreferenced by any app import (Metro only bundles from the app's import graph); app-side files untouched by the diff.

**Files Created:**

- `backend/lib/validation/{common,application-schemas,company-schemas,event-schemas,profile-schemas,index}.ts`

**Files Deleted:**

- `backend/lib/validation/.gitkeep`

**Issues / Blockers:**

- None

**Decisions Made:**

- Enum sync via shared import from app source; status-only atomic-update request body; no client-supplied `logoKey`/storage keys; profile read contract only — see §7 (Stage 8, Phase 8.2c).

**Git Commit:**

- `fa467df` — `feat(8.2):`

#### 8.2b — Schema and migrations (plan Group 4)

- Status: Completed
- Started: 2026-12-04
- Completed: 2026-12-04
- Objective: Drizzle schema for the four domain tables per tech-stack §7; versioned migrations applied to the development branch and verified via MCP inspection.

**Implemented:**

- `user_id` typing finalized (plan step 1): **`text`, one consistent type across the schema** — `profiles.id` carries the Better Auth user id and every ownership column references it. Rationale: the access-token `sub` is a string and Neon's docs direct app tables to "use text because the ID is a string"; no FK reaches into the Neon-managed `neon_auth` schema, so no type coupling is required. Evidence note: the branch's provisioned `neon_auth.user.id` is actually **uuid** (checked via MCP before writing the schema) — `text` stores those UUID-string ids losslessly and compares to the token sub without casts.
- Drizzle schema (plan step 2) in `backend/db/schema/`: `profiles` (text PK = auth user id, theme/date-format/notification-preferences with defaults mirroring the mock fixture), `companies`, `applications`, `application_events`. UUID domain ids via `gen_random_uuid()`; pgEnums (`application_status`, `work_type`, `employment_type`, `theme_preference`) with values exactly mirroring `src/types`; `timestamptz` timestamps throughout; `jsonb` notification preferences; salary-range CHECK.
- Ownership and cross-user guards: `user_id → profiles.id` FKs (`ON DELETE CASCADE`), plus **composite FKs** `applications(company_id, user_id) → companies(id, user_id)` and `application_events(application_id, user_id) → applications(id, user_id)` so an application/event can never reference another user's company/application; events cascade away only with their owning application (historical events are never deleted by the app — mission §8.6).
- Indexes: `user_id` on all three owned tables, `company_id`, `status`, `applied_at` on applications, and `(application_id, occurred_at)` composite on events for chronological timeline reads. No derived dashboard columns.
- Migration (plan step 3): `0000_past_tag.sql` generated by `drizzle-kit generate`; SQL reviewed before applying (MCP rule 5). Applied to the **development branch only** (D5) after confirming `backend/.env` targets `ep-small-field-be22erwo` (the dev branch's endpoint).
- Regeneration fix: the first generated migration placed the `(id, user_id)` FK-target indexes **after** the FK `ALTER`s, so Postgres rejected the composite FKs ("no unique constraint matching given keys"); the schema was switched from `uniqueIndex()` to a real `unique()` **constraint** on `(id, user_id)` (emitted inside `CREATE TABLE`, before the FKs) and the migration regenerated.

**Verification:**

- MCP inspection: `get_database_tables` shows the four `public` tables + `drizzle.__drizzle_migrations` (journal has the 0000 entry); `describe_table_schema` on all four tables confirms columns, defaults, constraints (composite FKs, salary CHECK, unique keys), and indexes; enum query confirms all four pgEnum value lists exactly match `src/types`.
- Reproducibility (plan verify): created a scratch `migration-check` branch from `production`, applied the committed migrations there (4 tables created), then **deleted the scratch branch** — migrations reproduce from a fresh branch.
- Full gate: `npx tsc --noEmit` clean, `npx expo lint` clean (exit 0), backend files prettier-formatted; credential grep (`postgresql://|neon\.tech|npg_` across tracked files) clean.

**Files Created:**

- `backend/db/schema/{profiles,companies,applications,application-events,index}.ts`
- `backend/db/migrations/0000_past_tag.sql` + `backend/db/migrations/meta/` (journal + snapshot)

**Files Modified:**

- `backend/drizzle.config.ts` (prefers `DATABASE_URL_UNPOOLED` for migrations — Neon guidance for DDL; falls back to `DATABASE_URL`)
- `backend/.env.example` (adds `DATABASE_URL_UNPOOLED`; `backend/.env` itself also updated, gitignored)
- `backend/db/schema/.gitkeep`, `backend/db/migrations/.gitkeep` (removed — dirs now hold real content)

**Issues / Blockers:**

- `drizzle-kit migrate` **hangs in this session's non-TTY shell** (hanji TUI progress view never completes when stdout is piped) — recorded in §8. Migration applied via the same official runner programmatically (`drizzle-orm/node-postgres/migrator`), which writes the identical `__drizzle_migrations` journal, so `drizzle-kit migrate` stays consistent; in an interactive terminal the CLI should work normally.

**Decisions Made:**

- `user_id` typed `text` (see §7, Stage 8 D5-entry below); composite-FK ownership model (see §7).

**Git Commit:**

- `feat(8.2):` (this commit)

#### 8.2a — Drizzle tooling and environment (plan Group 3)

- Status: Completed
- Started: 2026-12-04
- Completed: 2026-12-04
- Objective: Choose the Neon Functions runtime database driver (D4); create the `backend/` skeleton; establish the server-side env layout (D3); point `drizzle.config.ts` at the development branch (D5).

**Implemented:**

- D4 resolved (plan step 1): the neon-functions skill/runtime documentation directs Functions code to **Drizzle on node-postgres (`pg`)** — not `@neondatabase/serverless` — with a module-scope pool (small `max`) and `attachDatabasePool` when writing handlers. Installed `drizzle-orm` + `pg` (runtime) and `drizzle-kit` + `@types/pg` + `dotenv` (dev) via npm — backend-only packages that never enter the Expo bundle (no `src/` file imports them; Metro only bundles from the app's import graph).
- `backend/` skeleton (plan step 2) per tech-stack §3, only to Phase 8.2 depth: `backend/db/schema/`, `backend/db/migrations/`, `backend/lib/auth/`, `backend/lib/validation/`, `backend/types/` (each with an intent `.gitkeep`); empty `functions/` subfolders deliberately deferred to Stage 9.
- Server-side env layout (plan step 3, D3): committed `backend/.env.example` (no real values); real dev-branch connection string lives in gitignored `backend/.env` (pooled URL for Drizzle Kit; unpooled is available for migrations/long transactions when needed). Mobile env files contain no connection strings.
- D3 remediation: a stray root `.env.local` was found containing **production-branch** (`br-autumn-term-bem47k79`) `DATABASE_URL`/`DATABASE_URL_UNPOOLED` + Neon branch vars — violating D3 (its 13:04 timestamp suggests an env pull during the Neon init/Group 2 setup despite `--no-env-pull`). Moved it to gitignored `backend/.env.production.local` (preserved, server-side); mobile env is connection-string-free again. Guard: do not run `neon env pull` against the app directory.
- `backend/drizzle.config.ts` (plan step 4): `dotenv/config` → `DATABASE_URL` env var (fails fast if unset, never a literal), `schema: ./db/schema`, `out: ./db/migrations`, `dialect: postgresql`, `strict` + `verbose` on.

**Verification:**

- Full gate: `npx tsc --noEmit` clean (backend files typecheck under the repo's strict config), `npx expo lint` clean.
- Credential grep: `git grep` for `postgresql://|neon\.tech|npg_` across tracked files — zero hits (only gitignored `backend/.env*` carry values).
- Git hygiene: `git check-ignore backend/.env` → ignored; `git status` shows only expected changes.
- App-boot safety: backend files are outside `src/` and unreferenced by any app import — no Metro bundle impact.

**Files Created:**

- `backend/.env.example`, `backend/drizzle.config.ts`, `backend/.env` (gitignored), `backend/.env.production.local` (gitignored, relocated)
- `backend/db/schema/.gitkeep`, `backend/db/migrations/.gitkeep`, `backend/lib/auth/.gitkeep`, `backend/lib/validation/.gitkeep`, `backend/types/.gitkeep`

**Files Modified:**

- `package.json` / `package-lock.json` (drizzle-orm, pg, drizzle-kit, @types/pg, dotenv)
- `.gitignore` (added `backend/.env`)

**Commit:** `feat(8.2):` Drizzle tooling, backend skeleton, server-side env layout.

#### 8.1 — Neon project setup (plan Group 2)

- Status: Completed
- Started: 2026-12-04
- Completed: 2026-12-04
- Objective: Neon MCP connection verified; project selected and region recorded; development branch created separate from production (roadmap Phase 8.1).

**Implemented:**

- Neon MCP verification (plan step 1): listed the org (`org-shiny-flower-94591797`, free plan) and all four existing projects; confirmed this MCP version exposes project-management, branch, and connection-string operations and relied only on verified capabilities (tech-stack §10 rule 10).
- Project selection (plan step 3): selected the existing **JobApplicationTrackerApp** project (`long-mode-19375645`) — created 2026-12-04 via console during the Neon init that produced the Group 1 fold-in artifacts; region **`aws-us-east-2`** (within the Functions/Object Storage-supported set), PG 18. No new project created.
- `neon.ts` TTL evaluation and amendment (plan step 2): the existing 7-day auto-expiry for new non-default branches could delete a dev branch holding Stage 8–9 schema and test data if work pauses mid-stage; amended the branch closure so the dedicated `development` branch gets **ttl 30d** while other new non-default branches keep the 7-day scratch cleanup (§7, Stage 8 D1).
- Development branch (plan step 4): `neon checkout development --create --no-env-pull` — created from `production` with the `neon.ts` policy applied at creation; env pull skipped so no connection string lands in any mobile env file (D3 — Group 3 owns the server-side env layout).
- `auth: false` confirmed correct for now (plan step 5) — Managed Better Auth provisioning belongs to plan Group 6.

**Files Created:**

- None

**Files Modified:**

- `neon.ts` (TTL policy amendment)
- `.neon` (branch pointer → `development`; gitignored)
- `specs/progress.md`

**Verification:**

- MCP `list_branches` re-check: both branches present — `production` (`br-autumn-term-bem47k79`, default/primary) and `development` (`br-royal-sky-beo81k44`, parent `production`, TTL 2591999s → expires 2027-01-03, state `ready`).
- TypeScript: Pass — `npx tsc --noEmit` after the `neon.ts` amendment.
- No destructive operations performed (MCP rule 6); no credentials in tracked files — `.env.local` (init's env pull against `production`) is gitignored, and no mobile `.env` exists.

**Issues / Blockers:**

- None

**Decisions Made:**

- Dev-branch TTL 30d vs 7d — see §7 (Stage 8 D1).

**Git Commit:**

- `feat(8.1):` (this commit)

#### 7.x — Stage closeout: implementation roll-up, verification, documentation (plan Group 8)

- Status: Completed
- Started: 2026-12-04
- Completed: 2026-12-04
- Objective: Stage 7 verified, documented, and ready to merge.

**Implemented (roll-up of plan Groups 4–7, committed as 7.3/7.5/7.6/7.7):**

- `src/features/applications/` — `use-application-detail.ts` (loads application + events + company lookup in one `Promise.all`; `updateStatus` via the repository's atomic method then refetch; not-found surfaced as `application === null`), `timeline.tsx` (presentational vertical timeline, `EVENT_ICONS[eventType] ?? Circle` per D5, empty "No activity yet" row).
- `src/app/applications/[id].tsx` — `ScreenHeader` composed with a trailing destructive trash icon (not extended); detail block (logo, title, company, `StatusBadge`, meta rows, salary-or-"—" per D7, notes card, quick links when URLs present); status sheet (`BottomSheet` + `RadioSelector`); `ConfirmationDialog` delete → `router.back()`.
- `src/features/companies/use-companies-list.ts` + `(tabs)/companies.tsx` — injectable repos, `summarizeCompanies` in `useMemo`, name-only client search (documented choice: repo `search` + separate `getAll` would double-fetch), two-column `CompanyCard` grid (final form: exact 50/50 flexBasis cells), both empty states.
- `src/features/companies/{use-company-form,company-form}.tsx` + `companies/add.tsx` + `companies/edit/[id].tsx` — one shared RHF form (7.6 "edit reuses the form"), edit prefilled from the loaded record.
- `src/features/companies/use-company-detail.ts` + `companies/[id].tsx` — company + `getApplicationsByCompany` load, counts derived (D7: interview count from `status === "interview"`), guarded `deleteCompany()` returning the typed result; `{ ok: false, reason: "has_applications" }` renders an inline notice and keeps the company — never caught as an exception.
- Follow-up fixes per group: header title width bound so the delete icon stays on-screen (7.3), companies-grid column iterations (7.5 — final: exact 50/50), Android keyboard/sheet fixes landed under 7.2, danger-red + borderless header icons (7.7).

**Closeout verification (this phase):**

- Full gate: `npx tsc --noEmit`, `npx expo lint`, `npx prettier --check src specs` all clean. (Repo-wide `prettier --check .` flags only `.claude/settings.json` — a local tooling config whose formatting issue pre-exists on `master`; not project source and untouched by this branch's diff.)
- Backend-artifact grep: green — all `neon`/`Better Auth` hits in `src/` pre-exist on `master` as doc-comments naming the Part B swap ("no Better Auth", "Neon-backed", "`neon/` implementations in Part B"); no code or package references.
- Mock-data-import grep: `@/lib/mock/data` imported only by `src/repositories/mock/*` — no `src/app` / `src/components` / `src/features` file touches fixtures.
- DoD-6/7 `master...HEAD` diff: `package.json` untouched (zero new deps); no unrelated screens — the only pre-Stage-7 file touches are the sanctioned `home.tsx` helper import swap and the dashboard hook's focus-refetch addition, plus shared components extended for Stage 7 needs (Button icon styling, BottomSheet `Animated` rework, Screen keyboard-avoidance note).
- Structural acceptance checks: no `applications/edit` route (7.3.2 — detail read-only apart from status); the detail hook's only status path is atomic `updateStatus` (no `update` call — 7.3.4); `ConfirmationDialog` present in both detail screens (7.4.1 / 7.7.3); dev-only `/date-picker` probe route deleted per its own header comment (Group 3 risk check resolved).
- Interactive acceptance walk (tap-through of every flow, empty-state matrix on a fresh repository, dashboard mutation regression) deferred to Stage 11 per the §8 no-emulator fallback; the group-level route walks and bundle evidence were recorded at each `feat(7.x)` commit.

**Files Created:**

- None (documentation phase — implementation files listed above were created in Groups 4–7)

**Files Modified:**

- `src/app/(dev)/date-picker.tsx` (deleted — probe vehicle retired)
- `specs/progress.md`

**Verification:**

- TypeScript: Pass. Lint: Pass. Format: Pass (src + specs; the `.claude/settings.json` warning pre-exists on master).
- Structural acceptance checks: all pass (listed above).

**Issues / Blockers:**

- None

**Decisions Made:**

- None new — Stage 7 decisions D1–D7 were recorded in §7 during implementation.

**Git Commit:**

- `docs(7.x):` (this commit)

#### 7.2 — Add application form (plan Group 3)

- Status: Completed
- Started: 2026-12-04
- Completed: 2026-12-04
- Objective: Modal add-application form with validation, mid-form company quick-add, and the native date picker (roadmap Phase 7.2).

**Implemented:**

- `src/features/companies/schemas.ts` — `companyFormSchema` (D3; Zod 4 `z.url()` idiom) + barrel; first consumer is the quick-add.
- `src/features/applications/schemas.ts` — `addApplicationSchema` (jobTitle/companyId required, `z.enum` types from `options.ts`, empty-or-valid `jobUrl`, date-parseable `appliedAt`, status enum; salary fields omitted per D7); `options.ts` — enum value arrays for `z.enum`.
- `src/features/applications/use-add-application.ts` — injectable repos; companies read; `createApplication`; `quickAddCompany` (create → re-read → return created).
- `src/features/applications/date-picker-sheet.tsx` — platform-split picker per the probe (Android: default `presentation="dialog"` native Material 3 dialog, unmounted on select/dismiss; iOS: inline picker inside the shared `BottomSheet` + Done). Probe vehicle `(dev)/date-picker.tsx` committed.
- `src/features/applications/company-select-sheet.tsx` — `BottomSheet` with search filter, selectable initials rows (selected highlighted), collapsed "New Company" quick-add form validated by `companyFormSchema`; success resets, selects the created company, closes.
- `src/app/applications/add.tsx` — `ScreenHeader` + `Screen keyboardAvoiding scrollable`; RHF + `zodResolver`; defaults `appliedAt` = today, status `applied` (D7); fields per plan (manual error text under the display-only Select/Date rows); submit trims/drops empty optionals → `CreateApplicationInput` → `router.back()`; create failure surfaced via the hook's error state (DoD 5).
- Barrel updated (`use-add-application`, schemas, both sheets).

**Files Created:**

- `src/features/applications/{options,schemas,use-add-application,date-picker-sheet,company-select-sheet}` + `.ts(x)`
- `src/features/companies/{schemas.ts,index.ts}`
- `src/app/(dev)/date-picker.tsx`

**Files Modified:**

- `src/app/applications/add.tsx`, `src/features/applications/index.ts`, `specs/progress.md`

**Verification:**

- TypeScript: Pass. Lint: Pass. Format: Pass.
- Route walk: `/`, `/applications`, `/applications/add`, `/date-picker` all HTTP 200; add-route bundle contains `addApplicationSchema`/`CompanySelectSheet`/`DatePickerSheet`/`quickAddCompany`; Android entry bundle compiles HTTP 200; zero errors in server output.
- Interactive form QA (typing, quick-add flow, date dialog on device) deferred to Stage 11 per the §8 no-emulator note.

**Issues / Blockers:**

- None

**Decisions Made:**

- Date picker platform-split per the probe result — see the §8 environment note; no new dependency (the `@expo/ui` picker ships with the SDK).

**Git Commit:**

- `8236575` — `feat(7.2):`

#### 7.1 — Applications list (plan Groups 1–2)

#### 7.1 — Repository list query + applications list (plan Groups 1–2)

- Status: Completed
- Started: 2026-12-04
- Completed: 2026-12-04
- Objective: The composed list surface the stage's screens code against (plan Group 1), and the applications list screen with search/filter/sort and the list-side empty states (roadmap Phase 7.1 + 7.4 list-side).

**Implemented (plan Group 1, commit `70b0183`):**

- `ApplicationRepository` extended (D1): `ApplicationListOptions` + composed `list(options?)` and `getEventsByApplication(applicationId)` (chronological); `search`/`filterByStatus`/`sortBy` re-implemented in the mock as one-line delegates to `list()` (Stage 5 behavior preserved); the mock's search reads the live company list so quick-added companies are name-searchable.
- `src/domain/application/labels.ts` — `WORK_TYPE_LABELS`, `EMPLOYMENT_TYPE_LABELS`, `STATUS_FILTER_OPTIONS`, `SORT_ORDER_OPTIONS`, plus `formatDate`/`initialsOf` extracted from `home.tsx` (minimal dedup refactor applied to home).
- `src/domain/company/summary.ts` — pure `summarizeCompanies(companies, applications)` → `CompanySummary[]` (counts + last-application date, derived only).
- `src/components/ui/filter-chips.tsx` — single-select chip row (selected = primary tint, `accessibilityState.selected`); `src/components/layout/screen-title-header.tsx` — tab-screen header (title + subtitle + optional action icon); both in their barrels.

**Implemented (plan Group 2, commit `92f30cf`):**

- `src/features/applications/use-applications-list.ts` — injectable repos (D2 pattern); `{ query, status, sort }` controls re-run one composed `list()` per change; separate `getAll()` for `totalCount` distinguishing `no_applications` from `no_results` empty variants; `companiesById` lookup; silent `useFocusEffect` refetch + `refresh()`.
- `src/features/dashboard/use-dashboard-data.ts` — fetch extracted into a shared `read()` used by both the mount effect and a new silent focus refetch (public API unchanged).
- `(tabs)/applications.tsx` — `ScreenTitleHeader` ("Applications" + Plus → `/applications/add`), `SearchInput`, status `FilterChips` (5 options), sort chips (Most Recent / Oldest), `ApplicationCard` rows → `/applications/[id]`, error/skeleton/content branches, both empty states (7.4 list-side: no applications with "Add Application" CTA vs no-results without).

**Verification:**

- TypeScript: Pass. Lint: Pass. Format: Pass.
- Boot/route walk per the commit session's gate (route renders, list recomposes on control change).
- Two follow-up safe-area fixes committed same day: `e5af023` (SafeAreaProvider at the root so `Screen` insets and tab-bar bottom inset apply) and `8be6a42` (breathing room beyond the safe-area insets on `Screen`).

**Issues / Blockers:**

- None

**Decisions Made:**

- None new — Stage 7 decisions D1–D7 recorded in §7 below.

**Git Commit:**

- `70b0183`, `92f30cf` (+ `e5af023`, `8be6a42` fixes) — `feat(7.1):`

#### 6.x — Stage closeout: implementation roll-up, verification, documentation (plan Group 6)

- Status: Completed
- Started: 2026-12-03
- Completed: 2026-12-04
- Objective: Stage 6 verified, documented, and ready to merge.

**Implemented (roll-up of plan Groups 1–5, committed as 6.1/6.2):**

- `src/domain/dashboard/` — pure `computeDashboardMetrics(applications)` (total/applied/interview/offer/rejected), `buildActivitySeries(applications, period, today)` with injectable today (deterministic series), time-of-day greeting bucket; per-domain barrel (Stage 5 D1 pattern).
- `src/features/dashboard/` — `useDashboardData` (repository reads via interfaces, `useMemo` metrics, `recentApplications` = 5 most recent by `appliedAt`, `refresh()`), `useActivitySeries` (7/30-day state + series), `activity-chart.tsx` (Gifted Charts bar chart, purple accent, pill-chip toggle, empty/zero state); feature-local barrel.
- `(tabs)/home.tsx` — greeting header + first name from `useMockSession()` + `Avatar` + decorative bell; four `MetricCard`s bound to computed metrics (no literals); recent `ApplicationCard` list → `/applications/[id]`, `View All` → Applications tab; full-width add-application `Button` → `/applications/add` modal; `EmptyState` when `total === 0`; `Skeleton` while loading, `ErrorState` + retry on read failure.
- Mutation responsiveness proven by a temporary smoke exercise (removed after the run): 17/17 checks — create/status-update/delete reflected in metrics and the recent list via the mock repository; 7/30-day series recompute verified against the fixture dates (Nov 26–Dec 3 cluster in the 7-day window; older applications in the 30-day view).

**Closeout verification (this phase):**

- Full gate: `npx tsc --noEmit`, `npx expo lint`, `npx prettier --check .` all clean.
- Backend-artifact grep: green — only doc-comments naming the Part B `neon/` swap and "no Better Auth" boundaries; no code/package references.
- Mock-data-import grep: no `src/app|components` file imports `@/lib/mock/data/*`.
- DoD-6/7 `master...HEAD` diff: only `package.json`/lockfile touch is the D2 dependency set (`react-native-gifted-charts` + required peers `expo-linear-gradient`, `tslib`); no unrelated screens — the only non-dashboard shared-file touches are dashboard-driven (Screen scrollable-container fix, MetricCard left alignment, root `StatusBar style="dark"`, `/applications/add` modal registration in `_layout`).
- Boot verification: web render of `/home` (HTTP 200, home web bundle contains `computeDashboardMetrics` + dashboard strings); Android entry bundle compiles (HTTP 200, ~6.9 MB); route walk `/`, `/home`, `/applications`, `/companies`, `/profile`, `/applications/add` all HTTP 200.

**Files Created:**

- None (documentation phase — implementation files listed above were created in 6.1/6.2)

**Files Modified:**

- `specs/progress.md`

**Verification:**

- TypeScript: Pass. Lint: Pass. Format: Pass.
- Boot: web render + Android entry bundle compile + route walk — all pass.

**Issues / Blockers:**

- None new (stale dev-server port reuse encountered; re-verified against a fresh server per the §8 env note).

**Decisions Made:**

- None new — Stage 6 decisions D1–D7 recorded in §7 below.

**Git Commit:**

- `docs(6.x):` (this commit)

#### 5.x — Verification and stage closeout (plan Group 5)

- Status: Completed
- Started: 2026-12-03
- Completed: 2026-12-03
- Objective: Stage 5 verified and merged.

**Implemented:**

- Repo smoke exercise (temporary dev-only script, removed after the run): exercised every mock repository method — getAll/getById (incl. unknown-id null and returned-copy decoupling), create (id/stamp assignment), update (field application + stamp bump), search (job-title fragment, company-name fragment, empty query), filterByStatus (interview-only, all), sortBy (both orders verified descending/ascending + mirror), `updateStatus` (status persisted and exactly one timeline event appended — asserted via a temporary event-count probe on the mock, also removed), `getApplicationsByCompany`, application delete (cascade of owned events confirmed by event count returning to the fixture baseline), company create/search/update, delete-guarded company (typed `has_applications` refusal + company preserved; company without applications deletes), profile read. 38/38 checks passed.
- Full gate: `npx tsc --noEmit`, `npx expo lint`, `npx prettier --check .` all clean; backend-artifact grep green — the only "Neon" matches are doc-comments naming the planned Part B `neon/` swap, no code/package references; `master...HEAD` diff touches no `package.json`/lockfile (D5 holds); no screen diff — only `src/app/index.tsx` (the planned alias-cleanup) under `src/app/`; Group 4 gate re-proven (no `src/app|components|features` file imports `@/lib/mock/data/*`).
- `specs/progress.md` closeout: Stage 5 → Completed, §5 tracker, §6 entries, §7 Stage 5 decisions, §11 summary.

**Files Created:**

- None (verification + documentation phase — the smoke script and temporary probe were removed before commit)

**Files Modified:**

- `specs/progress.md`

**Verification:**

- TypeScript: Pass. Lint: Pass. Format: Pass.
- Smoke exercise: 38/38 checks passed (output captured, then script deleted).

**Issues / Blockers:**

- None

**Decisions Made:**

- None new — Stage 5 decisions D1–D6 recorded in §7 below.

**Git Commit:**

- `docs(5.x):` (this commit)

#### 5.2b — Mock repositories (plan Group 4)

- Status: Completed
- Started: 2026-12-03
- Completed: 2026-12-03
- Objective: In-memory mock repositories implementing the full interface surface (roadmap 5.2, part 2).

**Implemented:**

- `application.mock.ts` — module-level state seeded from fixtures (D2); full CRUD plus `search` (job title + company name, case-insensitive), `filterByStatus`, `sortBy` (most_recent/oldest), atomic `updateStatus` (mutates application **and** appends the matching status event in one call, D3), `getApplicationsByCompany`; deletion cascades owned timeline events in-memory (production semantics documented in the file header).
- `company.mock.ts` — seeded; search by name; CRUD with the guarded delete returning the typed `DeleteCompanyResult` (`has_applications` + count) so Stage 7.7 renders a safe message.
- `profile.mock.ts` — returns the fixture (read-only, D4).
- `index.ts` barrel exporting singleton instances + dev-only `resetMockRepositories()` for tests (D2).
- Grep gate: no `src/app|components|features` file imports `@/lib/mock/data/*` directly.

**Verification:**

- TypeScript: Pass. Lint: Pass. Format: Pass.

**Git Commit:**

- `e12a50a` (`feat(5.2):`)

#### 5.2a — Repository interfaces (plan Group 3)

- Status: Completed
- Started: 2026-12-03
- Completed: 2026-12-03
- Objective: The interfaces UI and Part B both code against (roadmap 5.2, part 1).

**Implemented:**

- `application.repository.ts` — `getAll`/`getById`/`create`/`update`/`delete`, queries `search`/`filterByStatus`/`sortBy`, atomic `updateStatus`, and the `getApplicationsByCompany` relationship query (documented home: the owning side).
- `company.repository.ts` — CRUD + search; delete-safe semantics via the `DeleteCompanyResult` union (`{ ok: true } | { ok: false, reason: "has_applications", applicationCount }`).
- `profile.repository.ts` — minimal read-only `getProfile()` (D4).
- `index.ts` barrel for all interfaces.

**Verification:**

- TypeScript: Pass. Lint: Pass. Format: Pass (interfaces compile standalone; nothing imports mocks yet).

**Git Commit:**

- `060f8bc` (`feat(5.2):`)

#### 5.1 — Domain types (plan Group 1)

- Status: Completed
- Started: 2026-12-03
- Completed: 2026-12-03
- Objective: Typed domain models per tech-stack.md §6 (roadmap 5.1, part 1).

**Implemented:**

- `src/types/{application,company,application-event,profile}.ts` — `ApplicationStatus` / `WorkType` / `EmploymentType` unions, `Application`, `Company`, `ApplicationEvent`, `UserProfile`, plus `Create*Input` / `Update*Input` repository types and the `ApplicationSortOrder` / `ApplicationStatusFilter` query unions.
- `src/domain/{application,company}/types.ts` per-domain re-export stubs (logic lands with Stages 6–7 hooks).
- Removed the Stage 0 alias-proof placeholder content and its `src/app/index.tsx` import.
- `status-badge.tsx` rewired to import the real `ApplicationStatus`.

**Verification:**

- TypeScript: Pass. Lint: Pass. Format: Pass.

**Git Commit:**

- `20955de` (`feat(5.1):`)

#### 5.2 — Mock fixtures (plan Group 2)

- Status: Completed
- Started: 2026-12-03
- Completed: 2026-12-03
- Objective: Realistic fixtures under `src/lib/mock/data/` (roadmap 5.1, part 2).

**Implemented:**

- `companies.ts` — 8 companies (varied locations, websites, notes; stable `company-001…008` ids).
- `applications.ts` — 14 applications: all four statuses, all four employment types, all three work types; `appliedAt` spread across ~9 weeks with 5 in the Nov 26–Dec 3 window (Stage 6 activity-chart shape); salary ranges + job URLs + notes on some records only; every `companyId` references an existing company.
- `timeline-events.ts` — 22 events for applications with histories (app-001/002/004/005/007/009/010); each non-applied status has a submitted → reviewed/interview → final transition landing on the fixture's current status; distinct per-application `occurredAt` ordering (one scheduled future event for app-007's pending screen).
- `profile.ts` — single `UserProfile` fixture.
- Removed `src/lib/mock/data/.gitkeep`.

**Files Created:**

- `src/lib/mock/data/{companies,applications,timeline-events,profile}.ts`

**Files Modified:**

- `specs/progress.md`

**Verification:**

- TypeScript: Pass. Lint: Pass. Format: Pass (7 Prettier violations fixed by format).
- Fixture cross-references checked by inspection: all 14 `companyId` values resolve to `company-001…008`; event `applicationId` values resolve to the fixtures.

**Issues / Blockers:**

- None

**Decisions Made:**

- Timeline events cover only applications with a transition history; `applied`-status fixtures carry no events (consistent with a fresh application), keeping the fixture set realistic for empty-timeline UI states.

**Git Commit:**

- `feat(5.2):` (this commit)

#### 4.1b — Sign-up screen (scope restoration)

- Status: Completed
- Started: 2026-12-03
- Completed: 2026-12-03
- Objective: Restore the mock sign-up screen (user decision, roadmap Phase 4.1b).

**Implemented:**

- Created `(auth)/sign-up.tsx` — name, email, password (visibility toggle), confirm password; RHF + Zod with a cross-field "Passwords do not match" refine; submit calls `signIn({ name, email })` and lands on Home.
- Extracted the shared `AuthShell` layout (`src/components/layout/auth-shell.tsx`) so sign-in and sign-up render one hero/form markup source; sign-in refactored onto it.
- `useMockSession().signIn` now accepts an optional `{ name, email }` override for the sign-up path (still no Better Auth shape assumptions).
- Cross-links added both ways (sign-in footer → `/sign-up`, sign-up footer → back).
- Roadmap updated: scope-reduction note amended (sign-up restored), Phase 4.1b added; planning package requirements/validation synced.

**Files Created:**

- `src/app/(auth)/sign-up.tsx`
- `src/components/layout/auth-shell.tsx`

**Files Modified:**

- `src/app/(auth)/sign-in.tsx` (onto AuthShell, sign-up footer link, placeholder/lock-icon fixes)
- `src/components/ui/password-input.tsx` (`leadingIcon` no longer omitted — Lock icon on password fields)
- `src/features/auth/mock-session.tsx` (signIn profile override)
- `src/components/layout/index.ts`, `src/app/(dev)/navigation.tsx`
- `specs/roadmap.md`, `specs/2026-12-03-stage-4-authentication-mock/{requirements,validation}.md`

**Verification:**

- TypeScript: Pass. Lint: Pass (one unescaped-apostrophe error caught and fixed). Format: Pass.

**Issues / Blockers:**

- None (device-runtime EventEmitter crash earlier in the session was the Expo Go/SDK mismatch, resolved by updating Expo Go — recorded in §8).

**Decisions Made:**

- Stage 4 D4: sign-up restored as a mock screen mirroring sign-in; roadmap scope note amended accordingly.

**Git Commit:**

- `cea4987` (`feat(4.1b):`)

#### 4.x — Stage closeout (Group 6)

- Status: Completed
- Started: 2026-12-03
- Completed: 2026-12-03
- Objective: Stage 4 verified and merged.

**Implemented:**

- Full `validation.md` gate: typecheck, lint, and format clean; `expo-doctor` 20/20; design-discipline greps green (no raw hexes, no non-token `fontSize`/shadow keys in the touched screens); backend-artifact grep empty (no Neon/Better Auth/Drizzle references).
- Route walk against a fresh dev server (port 8110): `/`, `/sign-in`, `/home`, `/applications`, `/companies`, `/profile`, `/components`, `/navigation`, `/applications/1`, `/companies/1`, `/applications/add`, `/companies/add`, `/companies/edit/1` — all HTTP 200.
- Gate evidence: SDK 58 SSR returns empty hydration shells (§8), so the session gate was proven by requesting the per-route Metro bundles — `src/app/index.bundle` and `(tabs)/_layout.bundle` both contain `useMockSession` + `Redirect`; Android entry bundle compiles HTTP 200; zero errors in server output.
- Interactive form-typing QA (error rendering, visibility toggle, sign-in → tabs → sign-out walk) deferred to Stage 11 QA — no emulator/browser automation attached (D6 fallback); recorded in §8.

**Files Created:**

- None (verification + documentation phase)

**Files Modified:**

- `specs/progress.md`

**Verification:**

- TypeScript: Pass. Lint: Pass. Format: Pass. `expo-doctor`: 20/20.
- Manual QA: Route walk all 200; bundle greps prove the gate; Android entry bundle compiles.

**Issues / Blockers:**

- None (interactive-QA deferral recorded in §8).

**Decisions Made:**

- None new — Stage 4 decisions D1–D3 recorded in §7 below.

**Git Commit:**

- `docs(4.x):` (this commit)

#### 3.x — Stage closeout (Group 6)

- Status: Completed
- Started: 2026-12-03
- Completed: 2026-12-03
- Objective: Stage 3 verified and merged.

**Implemented:**

- Full navigation walk against a fresh dev server (port 8097): root, the 4 tabs (`/home`, `/applications`, `/companies`, `/profile`), the 3 auth routes, the 6 detail/add/edit routes (`/applications/1`, `/applications/add`, `/applications/edit/1`, `/companies/1`, `/companies/add`, `/companies/edit/1`), the 4 settings routes, and the `/navigation` hub — all HTTP 200 on web render (validation 3.5.4 / DoD 1).
- Full `validation.md` gate: typecheck, lint, and format all clean; design-discipline greps green (no raw hexes; the single `fontSize` hit in `(tabs)/_layout.tsx` reads `typography.label.fontSize` — token consumption, accepted since 3.3); route-surface check (all 20 files present, no `index.tsx` inside `(auth)`/`(tabs)`); backend-artifact grep empty; DoD 6 proven from the branch diff (`master...HEAD` touches no `package.json`/lockfile — zero new deps); DoD 7 proven the same way (`src/app/index.tsx`, `(dev)/components.tsx`, `src/components/ui/` absent from the diff); boot verified on web render + Android entry bundle (3830 modules) + iOS entry bundle (HTTP 200); root `_layout.bundle` carries the modal Stack config (validation 3.5.2 evidence).
- `specs/progress.md` updated: Stage 3 → Completed; §5 tracker → plan Stage 4; §6 closeout entry; §7 decisions D1–D6; §11 summary → next action: plan Stage 4.

**Files Created:**

- None (verification + documentation phase)

**Files Modified:**

- `specs/progress.md`

**Verification:**

- TypeScript: Pass. Lint: Pass. Format: Pass.
- Manual QA: Full navigation walk all 200 (two transient SSR 500s on first-hit settings routes were the known §8 warmup noise — cleared on retry, matching the documented pattern); Android + iOS entry bundles compile; no errors in server output after warmup.

**Issues / Blockers:**

- None

**Decisions Made:**

- None new — Stage 3 decisions D1–D6 recorded in §7 below.

**Git Commit:**

- `docs(3.x):` (this commit)

#### 3.5 — Navigation transitions

- Status: Completed
- Started: 2026-12-03
- Completed: 2026-12-03
- Objective: Correct stack behavior for every non-tab screen kind (detail / add / edit / settings / modal).

**Implemented:**

- Root `src/app/_layout.tsx`: explicit `Stack.Screen` config per screen kind (plan D5) — detail (`applications/[id]`, `companies/[id]`), edit (`applications/edit/[id]`, `companies/edit/[id]`), and the four `settings/*` screens push normally; the add screens (`applications/add`, `companies/add`) present as modals; `(auth)` and the `(dev)` routes hide the native header.
- All pushed screens hide the native header (`headerShown: false`) and own their chrome — back behavior comes from the Stage 2 `BackButton` inside the new `ScreenHeader`, plus the platform back gesture/swipe.
- Created `src/components/layout/screen-header.tsx` — token-styled header row (circular back button + title, `typography.sectionHeading`) that every pushed screen composes; reusable by the real screens in Stages 6–9.
- `PlaceholderScreen` grew a `back?: boolean` prop rendering `ScreenHeader`; the ten pushed placeholders (detail/add/edit/settings) opt in. Auth placeholders stay header-less — Stage 4 owns their navigation.
- Dev-only verification vehicle `(dev)/navigation.tsx` (`/navigation`): one outline button per planned route — tabs, auth, detail pushes, add modals, edit pushes, settings — proving "all planned screens can be navigated to" from a single screen (roadmap Phase 3.5 acceptance).

**Files Created:**

- `src/components/layout/screen-header.tsx`
- `src/app/(dev)/navigation.tsx`

**Files Modified:**

- `src/app/_layout.tsx` (per-screen-kind Stack config)
- `src/components/layout/placeholder-screen.tsx` (`back` prop)
- `src/components/layout/index.ts` (barrel: `ScreenHeader`)
- 10 pushed placeholders (`applications/[id]`, `applications/add`, `applications/edit/[id]`, `companies/[id]`, `companies/add`, `companies/edit/[id]`, `settings/personal-information`, `settings/change-password`, `settings/notification-preferences`, `settings/preferences` — `back` added)

**Verification:**

- TypeScript: Pass. Lint: Pass. Format: Pass.
- Manual QA: Dev server boots (port 8086); `/navigation` and all 12 remaining routes under test (`/home`, `/applications/1`, `/companies/1`, `/applications/add`, `/companies/add`, `/applications/edit/1`, `/companies/edit/1`, `/settings/*` ×4, `/sign-in`) HTTP 200; Android entry bundle compiles HTTP 200. SDK 58 ships routes as lazy per-route bundles — grepped the graph directly: root `_layout.bundle` carries both `presentation: "modal"` entries; the `applications/edit/[id]` route bundle contains `ScreenHeader`/`BackButton` markers (`Go back`, `ChevronLeft`); zero errors/warnings in server output.

**Issues / Blockers:**

- None (SDK 58 lazy route bundles recorded as a verification note in §8).

**Decisions Made:**

- Native header hidden on every pushed screen (`headerShown: false`) with back carried by the `ScreenHeader` back button + platform gesture — the app's headers are custom (reference design); native headers would fight the design system. Modals keep the same header pattern on iOS; Android `react-native-screens` presents `modal` full-screen (documented fallback, recorded per plan risk table).
- Dev navigation hub rather than URL-only checks — one screen proving pushes, modals, and back behavior exercise real router interactions.

**Git Commit:**

- `feat(3.5):` (this commit)

#### 3.3 — Tab layouts

- Status: Completed
- Started: 2026-12-03
- Completed: 2026-12-03
- Objective: Icons, labels, active states, and navigation behavior on the tab bar.

**Implemented:**

- Skinned `(tabs)/_layout.tsx`: one Lucide icon family per tab — Home / FileText / Building2 / User for home / applications / companies / profile — sized via `iconSize.md`, colored per focused state from `colors.tabBar.active` / `.inactive` (`tabBarActiveTintColor` / `tabBarInactiveTintColor`).
- Bar background from `colors.tabBar.background`, height from `controlHeight.tabBar` plus the bottom safe-area inset (`useSafeAreaInsets`) so the bar clears the home indicator; labels use `typography.label` (Inter, 13pt).
- No design values defined in the layout file — everything consumed through `@/theme` (token-discipline grep clean; the single `fontSize:` reference reads the token, not a value).

**Files Created:**

- None

**Files Modified:**

- `src/app/(tabs)/_layout.tsx` (placeholder icons/labels → full tab bar skin)

**Verification:**

- TypeScript: Pass. Lint: Pass. Format: Pass.
- Manual QA: Dev server boots (port 8095); `/`, `/home`, `/applications`, `/companies`, `/profile` all HTTP 200; Android entry bundle compiles HTTP 200 with the tab-bar skin in the graph (`tabBarActiveTintColor` / `tabBarIcon` / `tabBarStyle` present); zero errors in server output. Tab switching itself was proven in 3.2 — 3.3 changes only the skin.

**Issues / Blockers:**

- None

**Decisions Made:**

- Bottom safe-area inset added to the bar height explicitly — once a custom `tabBarStyle.height` is set, react-navigation no longer applies the safe area automatically, so `paddingBottom: insets.bottom` keeps the labels off the home indicator on iOS.
- Icon stroke kept at Lucide's default (2) with no per-state weight change — the active state is carried by the `colors.tabBar` tint switch alone, keeping the skin token-only.

**Git Commit:**

- `feat(3.3):` (this commit)

#### 3.2 — Bottom navigation

- Status: Completed
- Started: 2026-12-03
- Completed: 2026-12-03
- Objective: Four working tabs — Home, Applications, Companies, Profile.

**Implemented:**

- Checked the current expo-router Tabs docs before implementing (plan Group 3, step 1) — confirmed the `(tabs)/_layout.tsx` `Tabs` pattern, per-tab `Tabs.Screen` options, and that JS tabs ship bundled with expo-router in this SDK (no new dependency).
- Replaced the `(tabs)/_layout.tsx` placeholder with a real `Tabs` navigator registering the four tab screens: `home`, `applications`, `companies`, `profile`, each with a title. Placeholder icons/labels only per plan — icon/label skinning lands in Phase 3.3 (Group 4).
- `headerShown: false` at the `Tabs` level — tab screens are plain `Screen` containers; per-screen headers arrive with the domain stages.
- Root `src/app/_layout.tsx`: added `headerShown: false` for the `(tabs)` screen on the root Stack, so the group's own chrome is the tab bar with no double header.

**Files Created:**

- None

**Files Modified:**

- `src/app/(tabs)/_layout.tsx` (placeholder → Tabs navigator)
- `src/app/_layout.tsx` (`(tabs)` screen header hidden on root Stack)

**Verification:**

- TypeScript: Pass. Lint: Pass. Format: Pass (`src/app` clean).
- Manual QA: Dev server boots (port 8083); `/`, `/home`, `/applications`, `/companies`, `/profile` (tab group paths are URL-stripped) all HTTP 200; Android entry bundle compiles HTTP 200 (1432 modules); web entry bundle contains the BottomTab navigator modules. No route-conflict warnings in server output.
- One-time Metro SSR error at server warmup ("Requiring unknown module \"60\"") before the first bundle finished; every subsequent request rendered fine — transient, not recurring, noted in §8.

**Issues / Blockers:**

- None

**Decisions Made:**

- Titles set on each `Tabs.Screen` now (they are router config, not design tokens); colors/icons/heights stay untouched until Phase 3.3 so the token-discipline boundary between Groups 3 and 4 holds.

**Git Commit:**

- `feat(3.2):` (this commit)

#### 3.4 — Screen layouts

- Status: Completed
- Started: 2026-12-03
- Completed: 2026-12-03
- Objective: Reusable screen containers with safe-area and keyboard handling.

**Implemented:**

- Created `src/components/layout/screen.tsx` — the `Screen` container every screen renders inside: lavender background from `colors.background`, safe-area top/bottom insets via `useSafeAreaInsets`, standard `padding.screen` horizontal padding, plus `scrollable` (ScrollView with `keyboardShouldPersistTaps="handled"`) and `noPadding` variants.
- Keyboard handling (`keyboardAvoiding` prop): iOS wraps children in `KeyboardAvoidingView` (padding behavior); Android relies on Expo's default resize mode, so no extra wrapper there.
- `PlaceholderScreen` re-rendered inside `Screen` — all 14 placeholders inherit the container; no screen defines its own safe-area logic.
- Added a dev-only demo route `(dev)/screen.tsx` (reached at `/screen`) proving the safe-area inset and keyboard avoidance — validation.md evidence 3.4.2.

**Files Created:**

- `src/components/layout/screen.tsx`
- `src/app/(dev)/screen.tsx`

**Files Modified:**

- `src/components/layout/placeholder-screen.tsx` (renders inside `Screen` now)
- `src/components/layout/index.ts` (barrel: `Screen` export)

**Verification:**

- TypeScript: Pass. Lint: Pass. Format: Pass.
- Manual QA: Dev server boots; `/` and `/screen` HTTP 200; Android entry bundle compiles HTTP 200; no resolution errors in server output.

**Issues / Blockers:**

- None

**Decisions Made:**

- Keyboard avoidance: iOS-only `KeyboardAvoidingView` — Expo's Android `softwareKeyboardLayoutMode: resize` already keeps inputs reachable; revisit only if Android behavior regresses on device.
- Keyboard demo as a separate dev route rather than a showcase section — the showcase is one big ScrollView and nesting a `KeyboardAvoidingView` inside it wouldn't prove the real behavior.

**Git Commit:**

- `feat(3.4):` (this commit)

#### 3.1 — Route groups and skeleton screens

- Status: Completed
- Started: 2026-12-03
- Completed: 2026-12-03
- Objective: Every planned Stage 3 route exists and is reachable as a placeholder.

**Implemented:**

- Replaced the `(auth)/_layout.tsx` placeholder with a real Stack layout (`headerShown: false`; visual content arrives in Stage 4).
- Created auth placeholders: `(auth)/sign-in.tsx`, `(auth)/sign-up.tsx`, `(auth)/forgot-password.tsx`.
- Created tab placeholders: `(tabs)/home.tsx`, `(tabs)/applications.tsx`, `(tabs)/companies.tsx`, `(tabs)/profile.tsx` (the `(tabs)/_layout.tsx` placeholder stays until plan Group 3 — Phase 3.2 — replaces it with the tab navigator).
- Created non-tab detail-route placeholders: `applications/[id].tsx`, `applications/add.tsx`, `applications/edit/[id].tsx`, `companies/[id].tsx`, `companies/add.tsx`, `companies/edit/[id].tsx`, and `settings/{personal-information,change-password,notification-preferences,preferences}.tsx`.
- Created the shared `PlaceholderScreen` component (centered token-styled title) so no placeholder duplicates markup; it is Stage 3 scaffolding, replaced per-screen in Stages 4 and 6–9 and deleted once unused.
- Added the `src/components/layout/index.ts` barrel; removed `applications/.gitkeep` and `companies/.gitkeep`.

**Files Created:**

- `src/components/layout/placeholder-screen.tsx`, `src/components/layout/index.ts`
- `src/app/(auth)/{sign-in,sign-up,forgot-password}.tsx`
- `src/app/(tabs)/{home,applications,companies,profile}.tsx`
- `src/app/applications/{[id],add}.tsx`, `src/app/applications/edit/[id].tsx`
- `src/app/companies/{[id],add}.tsx`, `src/app/companies/edit/[id].tsx`
- `src/app/settings/{personal-information,change-password,notification-preferences,preferences}.tsx`

**Files Modified:**

- `src/app/(auth)/_layout.tsx` (placeholder → Stack layout)

**Verification:**

- TypeScript: Pass. Lint: Pass. Format: Pass (also reformatted the planning package's two spec files and `progress.md`, which had drifted from Prettier style).
- Manual QA: Dev server boots; root page HTTP 200; Android entry bundle compiles HTTP 200; no route-conflict warnings in server output (the §7 no-group-index constraint holds).

**Issues / Blockers:**

- None

**Decisions Made:**

- Shared `PlaceholderScreen` in `src/components/layout/` rather than 14 copies of the same 8-line screen — one markup source, trivially deleted later.

**Git Commit:**

- `feat(3.1):` (this commit)

#### 2.6 — Feedback components

- Status: Completed
- Started: 2026-12-03
- Completed: 2026-12-03
- Objective: The five feedback types — loading, skeleton, empty, error, success.

**Implemented:**

- `loading-indicator.tsx` — centered spinner (primary color) + optional label, `accessibilityRole="progressbar"`.
- `skeleton.tsx` — muted rounded placeholder block, width/height/rounded props.
- `empty-state.tsx` — icon bubble (primary tint), title, body, optional CTA — **composes** `Button` + `Icon`.
- `error-state.tsx` — destructive icon bubble, retry outline button — **composes** `Button` + `Icon`.
- `success-feedback.tsx` — green check bubble (reuses `colors.status.applied` pair for the success semantics).
- All added to the barrel; showcase extended with all five.

**Files Created:**

- `src/components/ui/{loading-indicator,skeleton,empty-state,error-state,success-feedback}.tsx`

**Files Modified:**

- `src/components/ui/index.ts` (barrel)
- `src/app/(dev)/components.tsx` (feedback section)

**Verification:**

- TypeScript: Pass. Lint: Pass (2 prettier violations fixed by format). Format: Pass.
- Manual QA: Dev server boots; `/components` HTTP 200; Android bundle compiles.

**Issues / Blockers:**

- None

**Decisions Made:**

- Success feedback reuses the `status.applied` color pair for its check bubble — one green family for both badges and success states, matching the reference.

**Git Commit:**

- `feat(2.6):` (this commit)

#### 2.5 — Other shared components

- Status: Completed
- Started: 2026-12-03
- Completed: 2026-12-03
- Objective: The twelve shared primitives (icon wrapper already built in Phase 2.1's commit per D3).

**Implemented:**

- `avatar.tsx` — circular image/initials avatar, sm/md/lg.
- `logo.tsx` — letter-mark/image logo box (company assets arrive in Stage 5).
- `divider.tsx` — hairline using `colors.border`.
- `section-heading.tsx` — section title + optional "View All" action.
- `back-button.tsx` — circular chevron button, `router.back()` default.
- `icon-wrapper.tsx` — built in Phase 2.1's commit; acceptance covered here.
- `toggle.tsx` — accessible `Switch` with optional inline label.
- `checkbox.tsx` — accessible checkbox with label (`Check` icon when on).
- `radio-selector.tsx` — generic radio group with `radiogroup`/`radio` roles.
- `modal.tsx` — RN `Modal` wrapper: scrim, centered white card, `radii.xl`.
- `bottom-sheet.tsx` — slide-up sheet over Modal: drag handle, scrim dismiss.
- `confirmation-dialog.tsx` — composes `Modal` + `Button` for destructive confirmations.
- Token addition: `colors.overlay.scrim` — modal/sheet scrim token (raw rgba removed from components).
- All added to the barrel; showcase extended with every component including live modal/sheet/dialog demos.

**Files Created:**

- `src/components/ui/{avatar,logo,divider,section-heading,back-button,toggle,checkbox,radio-selector,modal,bottom-sheet,confirmation-dialog}.tsx`

**Files Modified:**

- `src/theme/colors.ts` (`overlay.scrim` token)
- `src/components/ui/index.ts` (barrel)
- `src/app/(dev)/components.tsx` (primitives + overlay demos)

**Verification:**

- TypeScript: Pass. Lint: Pass (9 prettier violations + 1 unused-import warning fixed). Format: Pass.
- Manual QA: Dev server boots; `/components` HTTP 200; Android bundle compiles with all primitives.

**Issues / Blockers:**

- None

**Decisions Made:**

- Modal/bottom sheet use plain `Modal` animations (fade/slide) without reanimated drag — D5's "no concrete need" rule; drag-to-dismiss revisits if the status-update flow (Stage 7) wants it.
- Added `colors.overlay.scrim` token rather than inline rgba — keeps the hex-discipline grep meaningful.

**Git Commit:**

- `feat(2.5):` (this commit)

#### 2.3 — Cards

- Status: Completed
- Started: 2026-12-03
- Completed: 2026-12-03
- Objective: Five card types composing the badges and icon wrapper.

**Implemented:**

- Created `src/components/ui/card.tsx` — the base surface (white, `radii.lg`, `shadowCard`, `padding.card`); renders as `Pressable` when `onPress` is provided.
- Created `metric-card.tsx` — pastel tile from `colors.metricTints` with deep-accent icon, big value, caption label; grid-ready.
- Created `application-card.tsx` — logo slot, job title, company, metadata row, right-aligned `StatusBadge`; composes `StatusBadge` + `Card`.
- Created `company-card.tsx` — centered logo, name, application count, last date; composes `Card`.
- Created `settings-card.tsx` — leading purple icon, label, trailing value or chevron, hairline divider option; composes `Icon`.
- All five added to the barrel; showcase extended: base card, four metric tints, application card, company card, settings group.
- Logo slots accept any node; a tinted placeholder container centers initials/images until company logos arrive in Stage 5.
- Token amendment: `colors.metricTints` extended from plain bg strings to `{ bg, icon }` pairs (deep accent per tint) — recorded below.

**Files Created:**

- `src/components/ui/{card,metric-card,application-card,company-card,settings-card}.tsx`

**Files Modified:**

- `src/theme/colors.ts` (metricTints → `{ bg, icon }` — Stage 1 token amendment)
- `src/components/ui/index.ts` (barrel)
- `src/app/(dev)/components.tsx` (cards sections)

**Verification:**

- TypeScript: Pass (caught a missing `View` import in metric-card).
- Lint: Pass (2 unused-icon warnings fixed; prettier violations fixed by format). Format: Pass.
- Manual QA: Dev server boots; `/components` HTTP 200; Android bundle compiles.

**Issues / Blockers:**

- None

**Decisions Made:**

- `metricTints` restructured to `{ bg, icon }` pairs — the reference shows a deep accent per pastel tile and no orange text token existed; recorded as a Stage 1 token amendment (same pattern as D7).

**Git Commit:**

- `feat(2.3):` (this commit)

#### 2.2 — Inputs

- Status: Completed
- Started: 2026-12-03
- Completed: 2026-12-03
- Objective: Six input types with a shared label/error/focus skin.

**Implemented:**

- Created `src/components/ui/text-input.tsx` — the base `TextField`: label, optional leading icon (purple on focus), focus border via `colors.border.focus`, error slot (`accessibilityRole="alert"`, destructive color), and a generic `rightSlot` for trailing elements. Exported as `TextField` to avoid shadowing RN `TextInput`.
- Created the five composites, all consuming the base skin:
  - `password-input.tsx` — `secureTextEntry` + eye/eye-off toggle in `rightSlot`.
  - `search-input.tsx` — leading `Search` icon, clear button when text is present.
  - `multiline-input.tsx` — multiline with taller min height, top-aligned text.
  - `date-input.tsx` — read-only calendar-glyph display; `onPress` wires the Stage 7 picker (no picker library per D5).
  - `select-input.tsx` — read-only selected-option display + chevron; `onPress` opens the Phase 2.5 bottom sheet.
- All added to the barrel; showcase extended with one example per type plus an error-slot demo.

**Files Created:**

- `src/components/ui/{text-input,password-input,search-input,multiline-input,date-input,select-input}.tsx`

**Files Modified:**

- `src/components/ui/index.ts` (barrel)
- `src/app/(dev)/components.tsx` (inputs section)

**Verification:**

- TypeScript: Pass (caught and fixed a stale `styles.placeholder` reference in `date-input.tsx`).
- Lint: Pass (6 prettier violations fixed by format). Format: Pass.
- Manual QA: Dev server boots; `/components` HTTP 200; Android bundle compiles.

**Issues / Blockers:**

- None

**Decisions Made:**

- `rightSlot` generic slot rather than hard-coding the password toggle into the base — keeps `TextField` reusable for any trailing element.
- Stage 4 form wiring (RHF) consumes `value`/`onChangeText`/`error` props; no form library yet (D5).

**Git Commit:**

- `feat(2.2):` (this commit)

#### 2.4 — Status components

- Status: Completed
- Started: 2026-12-03
- Completed: 2026-12-03
- Objective: The four semantic status badges (Applied, Interview, Offer, Rejected).

**Implemented:**

- Created `src/components/ui/status-badge.tsx`: maps the `ApplicationStatus` union (documented stub matching tech-stack.md §6 naming until Stage 5 domain types land) to the `colors.status` `{ bg, text }` pairs; pill shape (`radii.full`), `sm`/`md` sizes, `accessibilityRole="text"` with status label.
- Added to the barrel; showcase extended with all four badges in both sizes.

**Files Created:**

- `src/components/ui/status-badge.tsx`

**Files Modified:**

- `src/components/ui/index.ts` (barrel)
- `src/app/(dev)/components.tsx` (showcase section)

**Verification:**

- TypeScript: Pass. Lint: Pass (2 prettier violations fixed by format). Format: Pass.
- Manual QA: Dev server boots; `/components` HTTP 200; Android bundle compiles with the badge module. SSR output is an empty hydration shell (Expo Router client-side rendering) — final visual badge check happens on device/web, consistent with the D6 fallback pattern used throughout.

**Issues / Blockers:**

- None

**Decisions Made:**

- Status union kept as a stub in the component file rather than importing from `@/types` — the placeholder types module stays alias-proof-only until Stage 5.

**Git Commit:**

- `feat(2.4):` (this commit)

#### 2.1 — Buttons

- Status: Completed
- Started: 2026-12-03
- Completed: 2026-12-03
- Objective: All six button variants with all four states, token-only styling.

**Implemented:**

- Created `src/components/ui/button.tsx`: variants `primary | secondary | outline | ghost | destructive | iconButton`; states default/pressed/disabled/loading — pressed via the `Pressable` style callback, loading replaces content with `ActivityIndicator` while keeping height, disabled mutes via `surface.muted`.
- Full-width support (`fullWidth`) for the reference's "Add Application" bar; icon support for all variants.
- Created `src/components/ui/icon-wrapper.tsx` (the Phase 2.5 icon wrapper, built early per D3 because the icon button depends on it): standardizes Lucide size (`iconSize` map) / color / stroke over a `View` container.
- Both re-exported from the `src/components/ui/index.ts` barrel.
- Created the dev-only showcase `src/app/(dev)/components.tsx` rendering all variants/states (decision D2).

**Files Created:**

- `src/components/ui/button.tsx`, `src/components/ui/icon-wrapper.tsx`
- `src/app/(dev)/components.tsx`

**Files Modified:**

- `src/components/ui/index.ts` (barrel exports)

**Verification:**

- TypeScript: Pass (forwardRef removed after tsc flagged the Pressable ref-type mismatch — refs not needed).
- Lint: Pass (3 prettier violations caught and fixed by `npm run format`).
- Format: Pass.
- Manual QA: Dev server boots; the `/components` route renders server-side (SSR bundled the showcase + Lucide icons); Android entry bundle compiles; root route unaffected.

**Issues / Blockers:**

- None

**Decisions Made:**

- Icon wrapper pulled forward from Phase 2.5 into this commit (D3 allows it — the icon button needs it); its Phase 2.5 acceptance will reference this file.
- Button has no `forwardRef` — Pressable ref typing mismatched under strict TS and no consumer needs refs.

**Git Commit:**

- `feat(2.1):` (this commit)

#### Stage 2 — Icon library setup (plan.md Group 0)

- Status: Completed
- Started: 2026-12-03
- Completed: 2026-12-03
- Objective: Lucide icons available; destructive token added; app boots with SVG in the graph.

**Implemented:**

- Installed `lucide-react-native@^1.86.0` + `react-native-svg@15.16.0` via `npx expo install` (user-confirmed decision D1).
- Added the `colors.destructive` group (`{ default, pressed, light, text }`) to `src/theme/colors.ts` — the Stage 1 token amendment (decision D7), distinct from the `status.rejected` badge tint.

**Files Created:**

- None

**Files Modified:**

- `package.json`, `package-lock.json` (Lucide packages)
- `src/theme/colors.ts` (destructive group)

**Verification:**

- TypeScript: Pass. Lint: Pass. Format: Pass.
- `expo-doctor`: 20/20 with the new packages.
- Manual QA: App boots — web render + Android bundle compile with SVG in the graph, no errors.

**Issues / Blockers:**

- None

**Decisions Made:**

- None beyond D1/D7 (recorded in the planning package).

**Git Commit:**

- `feat(2.0):` (this commit)

#### 1.5 — Create theme configuration

- Status: Completed
- Started: 2026-12-03
- Completed: 2026-12-03
- Objective: All design tokens centralized behind `@/theme`; no screen requires its own design tokens.

**Implemented:**

- Created `src/theme/index.ts` — the barrel re-exports `colors`, `typography` (+ `TypeScaleEntry`), `space`, `radii`, `controlHeight`, `iconSize`, `padding`, and the shadow tiers (aliased `shadowCard`/`shadowFloating`/`shadowOverlay` to avoid generic names), plus an assembled `theme` object for single-import consumers.
- Confirmed decision D6: plain-object exports, no React context — a dark palette slots in behind the same interface later (D2).

**Files Created:**

- `src/theme/index.ts`

**Files Modified:**

- None

**Verification:**

- TypeScript: Pass — `npm run typecheck`, plus a temporary compile-time smoke test importing every export through the barrel (removed before commit). The smoke test caught a real error on the first draft: `export {}` re-exports do not bind names into local scope for the `theme` object (TS18004), fixed by importing the groups explicitly.
- Lint: Pass — `npm run lint`.
- Format: Pass — `npm run format:check`.
- Token-discipline grep: no raw hexes and no `fontSize`/`fontWeight`/`shadowColor`/`shadowOpacity` outside `src/theme/` — the Phase 1.5 acceptance holds.
- Manual QA: App boots — root page HTTP 200, Android entry bundle compiles with the barrel in the graph, no errors.

**Issues / Blockers:**

- None

**Decisions Made:**

- Barrel re-exports shadow tiers under `shadow*` aliases so generic names (`card`) don't leak into consumers' namespaces.

**Git Commit:**

- `feat(1.5):` (this commit)

#### 1.4 — Define shadows and elevations

- Status: Completed
- Started: 2026-12-03
- Completed: 2026-12-03
- Objective: Consistent card and floating-element elevation.

**Implemented:**

- Created `src/theme/shadows.ts` with three `ViewStyle`-compatible elevation tiers, each carrying iOS shadow props plus the Android `elevation` counterpart:
  - `card` — barely-there lift (opacity 0.06, blur 8, y-offset 2, elevation 2): metric/application cards, inputs. The reference separates cards by background contrast first, shadow second — deliberately softer than default Material elevations.
  - `floating` — header widgets, FAB, dropdowns (opacity 0.1, blur 12, y-offset 4, elevation 6).
  - `overlay` — modals and bottom sheets (upward offset, opacity 0.16, blur 20, elevation 12).
- Shadow color pulled from the `text.primary` near-black (`#1A1A2E`) rather than pure black — matches the reference's soft gray shadows.
- Fixed the file's doc-comment to import `ViewStyle` from `react-native` (not `expo-router`, as originally drafted).

**Files Created:**

- `src/theme/shadows.ts`

**Files Modified:**

- None

**Verification:**

- TypeScript: Pass — `npm run typecheck` (the `ViewStyle` typing is checked by tsc).
- Lint: Pass — `npm run lint`.
- Format: Pass — `npm run format:check`.
- Manual QA: App boots — root page HTTP 200, Android entry bundle compiles, no errors.

**Issues / Blockers:**

- None

**Decisions Made:**

- Three tiers (card/floating/overlay) rather than a numeric ladder — Stage 2 components pick by role, and the tiers match the reference's visible elevation steps.

**Git Commit:**

- `feat(1.4):` (this commit)

#### 1.3 — Define spacing and sizing

- Status: Completed
- Started: 2026-12-03
- Completed: 2026-12-03
- Objective: One spacing/sizing vocabulary covering the roadmap bullets: spacing scale, radii, input/button heights, icon sizes, card padding, screen horizontal padding.

**Implemented:**

- Created `src/theme/spacing.ts` on a 4pt base grid: `space` (xs 4 → xxxl 32), `radii` (sm 12 inputs/chips, md 14 buttons, lg 16 cards, xl 20 hero containers, full pills), `controlHeight` (input 50, button 50, chip 34, tabBar 60, iconButton 40), `iconSize` (sm 16 / md 20 / lg 24 / xl 32), `padding` (card 16, cardLg 20, screen 20, sheet 24).
- Values derived from the reference's proportions (inputs ≈ 50pt tall, chips ≈ 34pt, cards ≈ 16pt padding, ≈ 20pt screen margins).

**Files Created:**

- `src/theme/spacing.ts`

**Files Modified:**

- None

**Verification:**

- TypeScript: Pass — `npm run typecheck`.
- Lint: Pass — `npm run lint`.
- Format: Pass — `npm run format:check`.
- Manual QA: App boots — root page HTTP 200, Android entry bundle compiles, no errors.

**Issues / Blockers:**

- None

**Decisions Made:**

- `radii.full = 9999` as the pill/circle constant (RN has no percentage-radius on all shapes without size coupling).
- Control heights named by role (input/button/chip) rather than size names, so Stage 2 components pick semantically.

**Git Commit:**

- `feat(1.3):` (this commit)

#### 1.2 — Define typography

- Status: Completed
- Started: 2026-12-03
- Completed: 2026-12-03
- Objective: Inter loaded at the app root; complete role-named type scale with weights and line heights.

**Implemented:**

- Checked current SDK 58 docs (per AGENTS.md) before writing code: confirmed the `useFonts` + `SplashScreen.preventAutoHideAsync()`/`hideAsync()` hold pattern and that `@expo-google-fonts/inter` (0.4.2) exposes the five needed faces.
- Installed `@expo-google-fonts/inter` via `npx expo install` (`expo-font` was already a dependency at ~58.0.12).
- Updated `src/app/_layout.tsx`: loads Inter 400/500/600/700/800 and holds the splash screen until fonts resolve or error; renders nothing (splash) while loading.
- Created `src/theme/typography.ts`: `fontFamily` map (regular/medium/semiBold/bold/extraBold → Inter faces) and six role-named scale entries — `displayHeading` (28/34 extraBold), `pageTitle` (26/32 bold), `sectionHeading` (18/24 semiBold), `body` (15/21 regular), `label` (13/18 medium), `caption` (12/16 regular) — proportions taken from the reference sheet.

**Files Created:**

- `src/theme/typography.ts`

**Files Modified:**

- `package.json`, `package-lock.json` (`@expo-google-fonts/inter@^0.4.2`)
- `src/app/_layout.tsx` (font loading with splash hold)

**Verification:**

- TypeScript: Pass — `npm run typecheck`.
- Lint: Pass — `npm run lint` (caught one long import line via `prettier/prettier`; fixed by `npm run format`).
- Format: Pass — `npm run format:check`.
- `expo-doctor`: 20/20 with the new package.
- Manual QA: App boots — root page HTTP 200, web render + Android entry bundle compile with the font package in the graph, no errors in server output.

**Issues / Blockers:**

- None

**Decisions Made:**

- Runtime `useFonts` loading (works on all platforms incl. web) rather than the `expo-font` config plugin — the plugin is more efficient on native but doesn't serve web, and per docs the runtime hook is the cross-platform pattern; revisit at Part B release builds.
- Scale sizes derived from the reference's proportions (greeting ≈ 28pt, titles ≈ 26pt, body ≈ 15pt, captions ≈ 12pt) — pixel-exact values are finalized visually in Stage 11 QA.

**Git Commit:**

- `feat(1.2):` (this commit)

#### 1.1 — Define color tokens

- Status: Completed
- Started: 2026-12-03
- Completed: 2026-12-03
- Objective: Role-named color tokens for every color in the reference, centralized in `src/theme/colors.ts`.

**Implemented:**

- Created `src/theme/colors.ts` with `as const` grouped exports: `primary` (default/pressed/light/gradientStart), `background` (default/blob), `surface` (default/muted), `text` (primary/secondary/tertiary/inverse), `border` (default/focus), `status` (applied green, interview purple, offer teal, rejected red — each `{ bg, text }`), `metricTints` (lavender/green/orange/red), `tabBar` (active/inactive/background).
- Palette sampled from `design/job app tracker reference.png` and cross-checked against mission.md §5 descriptors.
- Removed `src/theme/.gitkeep` (directory now has real content).

**Files Created:**

- `src/theme/colors.ts`

**Files Modified:**

- None

**Verification:**

- TypeScript: Pass — `npm run typecheck`.
- Lint: Pass — `npm run lint`.
- Format: Pass — `npm run format:check`.
- Stray-hex gate: `grep -rE "#[0-9a-fA-F]{3,8}" src/ --exclude-dir=theme` → no matches outside the theme directory.
- Manual QA: App boots (root HTTP 200, Android entry bundle compiles, no errors). A stale dev server again held port 8081 from the previous session — killed; verified against the fresh server on 8082.

**Issues / Blockers:**

- None (the recurring stale-port issue is an environment artifact, tracked as a known working pattern: always check the "Waiting on" port line).

**Decisions Made:**

- Per planning decisions D1 (palette from reference) and D2 (light-only); token grouping uses role names from the reference's own vocabulary (status badges, metric tints, tab bar) so Stage 2 components map 1:1.

**Git Commit:**

- `feat(1.1):` (this commit)

#### 0.5 — Configure assets

- Status: Completed
- Started: 2026-12-03
- Completed: 2026-12-03
- Objective: Assets load correctly.

**Implemented:**

- Verified every asset path referenced in `app.json` exists on disk: app icon, iOS icon source, three Android adaptive-icon images, favicon, splash icon — all present (Expo defaults serve as placeholders per the roadmap).
- Created `assets/fonts/` placeholder — per planning decision D3, no font package was added because the app boots with system fonts; Stage 1 will choose the typeface and typography tokens.
- Created `assets/images/logos/` for future company logo assets.

**Files Created:**

- `assets/fonts/.gitkeep`
- `assets/images/logos/.gitkeep`

**Files Modified:**

- None

**Verification:**

- TypeScript: Pass — unchanged from 0.4 (no source changes).
- Lint / Format: Pass — unchanged (no source changes).
- Manual QA: Dev server boots; root page renders (HTTP 200); web render and Android entry bundle compile with zero errors and **no missing-asset warnings** in server output. (A stale dev-server process from the previous session held port 8081 again — killed; verification done against the fresh server on 8082.)

**Issues / Blockers:**

- None (the stale-port issue is an environment artifact of background dev servers on Windows, not a project issue).

**Decisions Made:**

- No font dependency added at Stage 0 (decision D3): the typeface choice belongs to Stage 1 typography tokens.

**Git Commit:**

- `chore(0.5):` (this commit)

#### 0.4 — Establish folder structure

- Status: Completed
- Started: 2026-12-03
- Completed: 2026-12-03
- Objective: Routes, features, shared components, themes, types, and mock data have clear locations.

**Implemented:**

- Created the full skeleton from tech-stack.md §3 under `src/`: route groups `(auth)` and `(tabs)` with placeholder `_layout.tsx` files; empty `applications/` and `companies/` route directories; `components/ui` (with empty barrel `index.ts`) and `components/layout`; all five `features/` domains; `repositories/interfaces` + `repositories/mock` (no `neon/` — decision D4); `lib/{api,auth,query}` and `lib/mock/data`; all three `domain/` folders; `hooks/`, `theme/`, `types/` (types existed from Phase 0.2).
- Empty directories tracked with `.gitkeep`; every file in this phase is a placeholder (no tokens, no real components — Stage 1+ boundary).
- Recorded a plan deviation: placeholder `index.tsx` in `(auth)`/`(tabs)` would create a route conflict with the existing root `src/app/index.tsx` (both resolve to `/`), so the root placeholder remains the only `/` route and the groups get layouts + `.gitkeep` only.

**Files Created:**

- `src/app/(auth)/_layout.tsx`, `src/app/(tabs)/_layout.tsx` (placeholder layouts)
- `src/components/ui/index.ts` (empty barrel)
- `.gitkeep` files in: `src/app/applications/`, `src/app/companies/`, `src/components/layout/`, all `src/features/*`, both `src/repositories/*`, `src/lib/{api,auth,query}`, `src/lib/mock/data/`, all `src/domain/*`, `src/hooks/`, `src/theme/`

**Files Modified:**

- None

**Verification:**

- TypeScript: Pass — `npm run typecheck` exits 0.
- Lint: Pass — `npm run lint` exits 0.
- Format: Pass — `npm run format:check` (after formatting the updated `progress.md`).
- Manual QA: Dev server boots on port 8081; root page renders (HTTP 200); `src/app/index.tsx` bundles; Android entry bundle compiles with HTTP 200; no route-conflict warnings in server output.

**Issues / Blockers:**

- None

**Decisions Made:**

- No `index.tsx` inside the `(auth)`/`(tabs)` groups — it would collide with the root placeholder route (`/`); screens are added in Stages 3–4.

**Git Commit:**

- `feat(0.4):` (this commit)

#### 0.3 — Configure code quality

- Status: Completed
- Started: 2026-12-03
- Completed: 2026-12-03
- Objective: Project passes linting and formatting checks.

**Implemented:**

- ESLint set up the docs-recommended way: `npx expo lint` auto-installed `eslint@^9` + `eslint-config-expo@~58.0.4` and generated `eslint.config.js` (flat config, `defineConfig` pattern from https://docs.expo.dev/guides/using-eslint.md).
- Added Prettier 3 with the docs-recommended ESLint integration (`eslint-config-prettier` + `eslint-plugin-prettier/recommended` appended to the flat config), so `npm run lint` catches formatting as errors.
- Added `.prettierrc.json` (`printWidth: 100`, double quotes matching the existing code style, `endOfLine: "auto"` for the Windows checkout) and `.prettierignore` (ignore `node_modules/`, `.expo/`, `dist/`, `ios/`, `android/`, lockfiles, `assets/`).
- Added `format` / `format:check` scripts.
- Formatted the whole project once; fixed one markdown table in `naming-conventions.md` that Prettier's table formatting mangled.

**Files Created:**

- `eslint.config.js` (generated by `expo lint`, extended with Prettier preset)
- `.prettierrc.json`, `.prettierignore`

**Files Modified:**

- `package.json`, `package-lock.json` (dev deps: prettier, eslint-config-prettier, eslint-plugin-prettier; scripts)
- `eslint.config.js`, `tsconfig.json`, `.claude/settings.json` (formatting only)
- Spec markdown files (Prettier table alignment only)

**Verification:**

- TypeScript: Pass (unchanged from 0.2; `src/` files were Prettier-unchanged)
- Lint: Pass — `npm run lint` exits 0 with zero errors
- Format: Pass — `npm run format:check` reports all files formatted
- Manual QA: Not required — no app source changes (all `src/` files Prettier-unchanged)

**Issues / Blockers:**

- None

**Decisions Made:**

- Adopted the ESLint-plugin-Prettier integration (docs-recommended) so formatting is enforced by `npm run lint` as well as `format:check`; keeps a single command as the pre-merge gate.
- `endOfLine: "auto"` rather than `lf` to avoid whole-file line-ending rewrites on the Windows checkout; Git handles normalization on commit.

**Git Commit:**

- `build(0.3):` (this commit)

#### 0.2 — Configure TypeScript

- Status: Completed
- Started: 2026-12-03
- Completed: 2026-12-03
- Objective: Strict TypeScript with working path aliases, enforced by a script.

**Implemented:**

- Verified `tsconfig.json` already has `"strict": true` and both aliases (`@/*` → `./src/*`, `@/assets/*` → `./assets/*`) — confirmed, not redesigned.
- Added the `typecheck` npm script.
- Proved alias resolution with a placeholder `@/types` import in the home screen; both files are marked for removal in Stage 5 when real domain types land.
- Documented naming conventions in the Stage 0 planning package (`naming-conventions.md`).

**Files Created:**

- `src/types/index.ts` (placeholder alias-proof module)
- `specs/2026-12-03-stage-0-project-foundation/naming-conventions.md`

**Files Modified:**

- `package.json` (added `typecheck` script)
- `src/app/index.tsx` (alias import)

**Verification:**

- TypeScript: Pass — `npm run typecheck` exits 0 with the alias import present.
- Lint: Not Run (not configured yet — Phase 0.3)
- Tests: Not Run (no test suite configured)
- Manual QA: App boots after the change — dev server up, Android entry bundle compiles with HTTP 200.

**Issues / Blockers:**

- None (a stale dev-server process was left holding port 8081 from Phase 0.1's session; killed during verification).

**Decisions Made:**

- Alias proof kept as a comment-only placeholder module rather than a fake domain type, so Stage 5 cleanup is a two-file delete.

**Git Commit:**

- `build(0.2):` (this commit)

#### 0.1 — Initialize Expo

- Status: Completed
- Started: 2026-12-03
- Completed: 2026-12-03
- Objective: Starter application runs on Android and iOS, free of dangling starter references.

**Implemented:**

- Treated as verify-and-finish-cleanup: Expo SDK 58 / RN 0.88 project already existed (decision D1 in the Stage 0 planning package).
- Removed the dead `reset-project` npm script (`scripts/reset-project.js` was already deleted).
- Verified no dangling imports of removed starter modules across `src/` and `package.json`.
- Aligned package versions with the SDK via `npx expo install --fix` (`expo` → ~58.1.1, `expo-router` → ~58.0.34, `@expo/ui` → ~58.1.0); `npx expo-doctor` then passed 20/20 checks.

**Files Created:**

- — (verification phase only; planning package created earlier in the session)

**Files Modified:**

- `package.json` (removed `reset-project` script; version alignment via `expo install --fix`)
- `package-lock.json`

**Verification:**

- TypeScript: Not Run (not configured yet — Phase 0.2)
- Lint: Not Run (not configured yet — Phase 0.3)
- Tests: Not Run (no test suite configured)
- Manual QA: `npx expo start` boots; placeholder screen renders on web; Android and iOS entry bundles compile via Metro with HTTP 200 and zero errors (no emulators attached — fallback per decision D6); `npx expo-doctor` 20/20.

**Issues / Blockers:**

- No Android/iOS emulator or simulator attached during verification — bundle-compilation fallback used per planning decision D6; real-device rendering still to be confirmed before Part B.

**Decisions Made:**

- See planning package `specs/2026-12-03-stage-0-project-foundation/requirements.md` (D1, D6).

**Git Commit:**

- `chore(0.1):` (this commit)

### Phase Entry Template

#### [Stage Number].[Phase Number] — [Phase Name]

- Status: Not Started
- Started: —
- Completed: —
- Objective: —

**Implemented:**

- —

**Files Created:**

- —

**Files Modified:**

- —

**Verification:**

- TypeScript: Not Run
- Lint: Not Run
- Tests: Not Run
- Manual QA: Not Run

**Issues / Blockers:**

- None

**Decisions Made:**

- None

**Git Commit:**

- —

---

## 7. Technical Decisions Log

Record decisions that affect architecture, dependencies, data flow, or future implementation.

| Date       | Decision                                                                                                                                                                                       | Reason                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Impact       |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| 2026-12-02 | Use Neon as the backend platform                                                                                                                                                               | Selected platform for database and backend services                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Part B       |
| 2026-12-02 | Use mock repositories during UI development                                                                                                                                                    | Complete UI independently of backend readiness                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | Part A       |
| 2026-12-02 | Separate repository interfaces from implementations                                                                                                                                            | Allow mock-to-Neon replacement without rewriting screens                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | Part A & B   |
| 2026-12-02 | Use Neon MCP during backend development                                                                                                                                                        | Allow the coding agent to inspect and work with supported Neon resources                                                                                                                                                                                                                                                                                                                                                                                                                                                     | Part B       |
| 2026-12-03 | Treat Phase 0.1 as verify-and-cleanup, not create-from-scratch                                                                                                                                 | The Expo SDK 58 project already existed from the starter                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | Stage 0      |
| 2026-12-03 | Defer font choice to Stage 1                                                                                                                                                                   | Reference design does not name a typeface; app boots on system fonts                                                                                                                                                                                                                                                                                                                                                                                                                                                         | Stage 0–1    |
| 2026-12-03 | No placeholder `index.tsx` inside route groups                                                                                                                                                 | Would conflict with the root placeholder route (`/`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | Stage 0, 3–4 |
| 2026-12-03 | Enforce formatting via ESLint Prettier plugin                                                                                                                                                  | Docs-recommended integration; keeps `npm run lint` as the single gate                                                                                                                                                                                                                                                                                                                                                                                                                                                        | Project      |
| 2026-12-03 | One commit per roadmap phase on the feature branch                                                                                                                                             | Clean, reviewable history; merge only after the stage gate passes                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Project      |
| 2026-12-03 | Palette sampled from the design reference, light-only (D1, D2)                                                                                                                                 | mission §5 names the reference as the visual source of truth; dark theme deferred behind the same token interface                                                                                                                                                                                                                                                                                                                                                                                                            | Stage 1      |
| 2026-12-03 | Use Inter via @expo-google-fonts/inter, loaded at runtime (D3)                                                                                                                                 | User-confirmed typeface; `useFonts` + splash hold is the cross-platform (incl. web) documented pattern for SDK 58                                                                                                                                                                                                                                                                                                                                                                                                            | Stage 1      |
| 2026-12-03 | Theme consumed as plain objects via `@/theme` (D6)                                                                                                                                             | No React context until dark mode needs it; simplest thing meeting the Phase 1.5 acceptance                                                                                                                                                                                                                                                                                                                                                                                                                                   | Stage 1+     |
| 2026-12-03 | Token files use role-based names from the reference's vocabulary                                                                                                                               | Stage 2 components map 1:1 to tokens (status badges, chips, tabBar)                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Stage 1+     |
| 2026-12-03 | Lucide + react-native-svg as the icon system (Stage 2 D1)                                                                                                                                      | User-confirmed; planned stack §2.1; icon buttons/feedback need icons                                                                                                                                                                                                                                                                                                                                                                                                                                                         | Stage 2+     |
| 2026-12-03 | Dev showcase `(dev)/components` kept as an internal tool (D2)                                                                                                                                  | Visual verification for Stages 2 and 11 QA; unlinked route, no production impact                                                                                                                                                                                                                                                                                                                                                                                                                                             | Stage 2+     |
| 2026-12-03 | Build order 2.1→2.4→2.2→2.3→2.5→2.6 (D3)                                                                                                                                                       | Badges embed in cards; feedback composes buttons/modal family                                                                                                                                                                                                                                                                                                                                                                                                                                                                | Stage 2      |
| 2026-12-03 | Token amendments: `colors.destructive`, `metricTints {bg, icon}`, `overlay.scrim`                                                                                                              | Distinct destructive family, per-tint accents, scrim token — each recorded rather than inline values                                                                                                                                                                                                                                                                                                                                                                                                                         | Stage 2+     |
| 2026-12-03 | Build order 3.1 → 3.4 → 3.2 → 3.3 → 3.5 (Stage 3 D1)                                                                                                                                           | Containers exist before tab screens need them; 3.3 only skins what 3.2 creates                                                                                                                                                                                                                                                                                                                                                                                                                                               | Stage 3      |
| 2026-12-03 | Screen container lives in `src/components/layout/` (Stage 3 D2)                                                                                                                                | tech-stack.md §3 reserves `components/layout` for it; `components/ui/` stays for visual primitives                                                                                                                                                                                                                                                                                                                                                                                                                           | Stage 3+     |
| 2026-12-03 | Placeholders render `Screen` + centered title only (Stage 3 D3)                                                                                                                                | Prevents redesign churn when real screens land in Stages 4, 6–9                                                                                                                                                                                                                                                                                                                                                                                                                                                              | Stage 3–9    |
| 2026-12-03 | Bottom tabs via expo-router `Tabs` with Lucide icons + `colors.tabBar` skin (Stage 3 D4)                                                                                                       | Mission §4 fixes exactly four destinations; tech-stack.md §2.1 mandates Lucide                                                                                                                                                                                                                                                                                                                                                                                                                                               | Stage 3+     |
| 2026-12-03 | Stack presentation by screen kind: detail/edit/settings push, add modal (Stage 3 D5)                                                                                                           | Roadmap 3.5 lists exactly these kinds; confirmations stay in Stage 2 dialogs, not routes                                                                                                                                                                                                                                                                                                                                                                                                                                     | Stage 3+     |
| 2026-12-03 | No new dependencies for the app shell (Stage 3 D6)                                                                                                                                             | Navigation uses expo-router built-ins + already-installed safe-area/screens/gesture-handler                                                                                                                                                                                                                                                                                                                                                                                                                                  | Stage 3      |
| 2026-12-03 | Sign-in form uses React Hook Form + Zod (Stage 4 D1)                                                                                                                                           | User-confirmed; planned stack §2.1 — Stage 7 forms reuse the same mechanism                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Stage 4+     |
| 2026-12-03 | Mock session = React context + hook in `src/features/auth/` (Stage 4 D2)                                                                                                                       | User-confirmed; in-memory per roadmap 4.2, minimal `MockSession` shape with no Better Auth assumptions                                                                                                                                                                                                                                                                                                                                                                                                                       | Stage 4–8    |
| 2026-12-03 | Gate lives on the `(tabs)` group, root `index.tsx` redirects by session (Stage 4 D3)                                                                                                           | One gate covers every tab route incl. deep links; the root entry just routes by session state                                                                                                                                                                                                                                                                                                                                                                                                                                | Stage 4–8    |
| 2026-12-03 | Sign-up restored as a mock screen mirroring sign-in (Stage 4 D4)                                                                                                                               | User decision 2026-12-03; roadmap scope note amended, Phase 4.1b added                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Stage 4      |
| 2026-12-03 | Domain types live in `src/types/`, re-exported per `src/domain/` group (Stage 5 D1)                                                                                                            | tech-stack §6 shared models; domain folders give Stages 6–7 hooks a per-domain import point                                                                                                                                                                                                                                                                                                                                                                                                                                  | Stage 5+     |
| 2026-12-03 | Mock repos: module-level in-memory state from fixtures, resettable, no persistence (Stage 5 D2)                                                                                                | Roadmap 4.2 "in-memory" pattern; singleton barrels with a dev-only `resetMockRepositories()` for tests                                                                                                                                                                                                                                                                                                                                                                                                                       | Stage 5–10   |
| 2026-12-03 | `updateStatus` is a dedicated atomic repository method (Stage 5 D3)                                                                                                                            | Roadmap 7.3 requires the timeline append and mutation in one call — enforced in the mock layer                                                                                                                                                                                                                                                                                                                                                                                                                               | Stage 5+7    |
| 2026-12-03 | Profile repository is read-only for Part A (Stage 5 D4)                                                                                                                                        | Scope reduction — profile is a static mock card; mutation surface added when a UI feature needs it                                                                                                                                                                                                                                                                                                                                                                                                                           | Stage 5–9    |
| 2026-12-03 | No new npm dependencies for the data layer (Stage 5 D5)                                                                                                                                        | Repository pattern is plain TS; branch diff touches no `package.json`/lockfile                                                                                                                                                                                                                                                                                                                                                                                                                                               | Stage 5      |
| 2026-12-03 | Ids are plain mock-generated strings (Stage 5 D6)                                                                                                                                              | Mocks need uniqueness only; tech-stack §7 UUID rule is a database rule for Part B                                                                                                                                                                                                                                                                                                                                                                                                                                            | Stage 5–16   |
| 2026-12-03 | Dashboard data access via feature hooks only (Stage 6 D1)                                                                                                                                      | Screen imports `useDashboardData()` from `src/features/dashboard/`; repositories via interfaces — continues the no-direct-mock-data gate                                                                                                                                                                                                                                                                                                                                                                                     | Stage 6+     |
| 2026-12-03 | Activity chart via `react-native-gifted-charts` (Stage 6 D2)                                                                                                                                   | Roadmap 6.2 names it as the stage's only new dependency; `expo-linear-gradient` + `tslib` installed as required peers (tslib is undeclared by the library but imported at runtime)                                                                                                                                                                                                                                                                                                                                           | Stage 6      |
| 2026-12-03 | Metrics derived in `src/domain/dashboard/` pure functions (Stage 6 D3)                                                                                                                         | Unit-testable, reusable by Part B, structurally enforces "never hardcoded" metrics                                                                                                                                                                                                                                                                                                                                                                                                                                           | Stage 6+     |
| 2026-12-03 | "Recent applications" = N most recent by `appliedAt` in the hook, not a new repository method (Stage 6 D4)                                                                                     | Reuses `sortBy("most_recent")` semantics; avoids growing the Stage 5 interface surface Part B must reimplement                                                                                                                                                                                                                                                                                                                                                                                                               | Stage 6+     |
| 2026-12-03 | Activity series counts applications by `appliedAt` date in the selected window (Stage 6 D5)                                                                                                    | An application counts on the day it was applied; injectable `today` keeps the series deterministic                                                                                                                                                                                                                                                                                                                                                                                                                           | Stage 6      |
| 2026-12-03 | No TanStack Query yet — hook-local `useEffect` + `refresh()` (Stage 6 D6)                                                                                                                      | TanStack Query enters with Part B's network layer per tech-stack §4; mutation responsiveness proven by the dev-only smoke exercise                                                                                                                                                                                                                                                                                                                                                                                           | Stage 6–16   |
| 2026-12-03 | Greeting = time-of-day bucket + first name from mock session; avatar from profile fixture (Stage 6 D7)                                                                                         | Matches the reference header; `Avatar` initials fallback per Stage 2                                                                                                                                                                                                                                                                                                                                                                                                                                                         | Stage 6      |
| 2026-12-04 | Composed `list(options)` + `getEventsByApplication` on the application repository interface (Stage 7 D1)                                                                                       | The Stage 5 methods each read the table independently and do not compose; one composed query mirrors Phases 7.1/9.1 and gives Part B a 1:1 endpoint                                                                                                                                                                                                                                                                                                                                                                          | Stage 7+     |
| 2026-12-04 | Freshness: hand-rolled hooks + silent `useFocusEffect` refetch (Stage 7 D2)                                                                                                                    | Continues Stage 6's hook skeleton (no TanStack Query until Part B); silent refetch keeps content visible across screen-to-screen mutations                                                                                                                                                                                                                                                                                                                                                                                   | Stage 7+     |
| 2026-12-04 | Zod schemas colocated per feature; Zod 4 `z.url()` (Stage 7 D3)                                                                                                                                | Stage 4 precedent of schemas near screens; `companyFormSchema` created with quick-add (Group 3) and reused by Group 6's add/edit                                                                                                                                                                                                                                                                                                                                                                                             | Stage 7      |
| 2026-12-04 | Company quick-add is an in-place BottomSheet mini-form (Stage 7 D4)                                                                                                                            | Navigating to `/companies/add` from the add-application modal would lose entered RHF state; the sheet reuses existing components and keeps state                                                                                                                                                                                                                                                                                                                                                                             | Stage 7      |
| 2026-12-04 | Timeline icons: local free-form-string map with neutral `Circle` fallback (Stage 7 D5)                                                                                                         | `eventType` is free-form by design; known types map to Lucide icons, unknown types need no code change                                                                                                                                                                                                                                                                                                                                                                                                                       | Stage 7      |
| 2026-12-04 | Ordering: applications first, companies second (Stage 7 D6)                                                                                                                                    | Company screens consume `summarizeCompanies`/related-application queries built in the application groups                                                                                                                                                                                                                                                                                                                                                                                                                     | Stage 7      |
| 2026-12-04 | Salary fields omitted from the add form; interview count from application status; date/status defaults (Stage 7 D7)                                                                            | Roadmap 7.2 lists no salary capture; detail renders "—" when absent; count derives from `status === "interview"`, not timeline events; add form defaults today/`applied`                                                                                                                                                                                                                                                                                                                                                     | Stage 7      |
| 2026-12-04 | Dev-branch TTL 30d for the dedicated `development` branch; other new non-default branches keep 7d (Stage 8 D1)                                                                                 | Stage 8–9 work spans multiple days; 7-day auto-expiry could delete the dev branch holding schema + test data mid-stage; scratch branches still self-clean                                                                                                                                                                                                                                                                                                                                                                    | Stage 8–9    |
| 2026-12-04 | Branch creation via `neon checkout --create` (applies `neon.ts` policy) with `--no-env-pull` (Stage 8 D2)                                                                                      | CLI path honors the committed branch policy; env pull skipped so no connection string lands in a mobile env file (D3 constraint)                                                                                                                                                                                                                                                                                                                                                                                             | Stage 8–9    |
| 2026-12-04 | Database driver: node-postgres (`pg`) under Drizzle, not `@neondatabase/serverless` (Stage 8 D4)                                                                                               | Neon Functions runtime documentation directs Functions code to `pg` with a module-scope pool + `attachDatabasePool`; serverless driver is for edge/serverless hosts, not this runtime                                                                                                                                                                                                                                                                                                                                        | Stage 8–9    |
| 2026-12-04 | Stray root `.env.local` (production connection string) relocated to `backend/.env.production.local` (D3)                                                                                       | D3 requires the mobile env to be connection-string-free; the file was left by an env pull during Neon init; preserved server-side rather than deleted                                                                                                                                                                                                                                                                                                                                                                        | Stage 8–9    |
| 2026-12-04 | `user_id`/`profiles.id` typed **text** (Stage 8, Phase 8.2b)                                                                                                                                   | Better Auth ids are strings (the access-token `sub`); Neon's docs direct app tables to "use text because the ID is a string"; no FK enters the managed `neon_auth` schema. Note: the branch's provisioned `neon_auth.user.id` is uuid — text stores those UUID strings losslessly and compares to the token sub without casts                                                                                                                                                                                                | Stage 8–9    |
| 2026-12-04 | Ownership via composite FKs: `(company_id, user_id) → companies(id, user_id)`, `(application_id, user_id) → applications(id, user_id)`                                                         | Tech-stack §7 "prevent cross-user company references" enforced at the database level, not just app queries; cascades mirror the mock repository's documented deletion semantics                                                                                                                                                                                                                                                                                                                                              | Stage 8–9    |
| 2026-12-04 | FK targets are `unique()` constraints, not `uniqueIndex()`                                                                                                                                     | drizzle-kit emits FK `ALTER`s before its indexes, so an index-only target fails the apply ("no unique constraint matching given keys"); a table-level UNIQUE constraint exists by FK-creation time                                                                                                                                                                                                                                                                                                                           | Stage 8–9    |
| 2026-12-04 | Backend validation enums imported from the app's `src/features/applications/options.ts` (Stage 8, Phase 8.2c)                                                                                  | Plan Group 5's preferred sync option: the backend _can_ reach app source (one repo, root tsconfig), and the arrays are pure domain constants with no UI deps — one runtime source beats deliberate duplication; only the theme literal is `satisfies`-checked duplication (no runtime array in src/types). Backend imports use relative paths, not the `@/` alias, so the Functions runtime graph needs no Expo path mapping                                                                                                 | Stage 8–9    |
| 2026-12-04 | Contract shapes: status-update body carries only `status`; no client-supplied `logoKey`; profile read response maps `avatar_key` → `avatarUrl` server-side (Stage 8, Phase 8.2c)               | The atomic update's timeline event is generated by the owning layer (repository `updateStatus` semantics); storage keys are assigned and resolved server-side in Phase 9.3 (tech-stack §11.1 — keys never leave the server); the profile repository is read-only, so no update contract until a UI feature needs one                                                                                                                                                                                                         | Stage 8–9    |
| 2026-12-04 | **Self-managed Better Auth on a Neon Function** replaces the planned Managed Better Auth client (Stage 8, Phase 8.3 — user decision)                                                           | Phase 8.3's own verification (plan step 1) showed Managed Better Auth cannot serve the native app: web-only frameworks (Next/Vite/React Router/TanStack), `@neon/auth` has no React Native export (inspected the 0.8.2 tarball), the wrapper rejects the Expo client plugin, and the server's fixed plugin set has no `expo()` plugin which Better Auth's official Expo integration requires; neon-auth skill routes this to self-managed, keeping Lakebase Postgres and tech-stack §2.3's "no separate backend server" rule | Stage 8–9    |
| 2026-12-04 | Better Auth server config: `basePath: ""` + explicit `BETTER_AUTH_URL` Function env (Stage 8, Phase 8.3)                                                                                       | The Function root is the Better Auth mount, so the API must live at `/sign-up/email` etc., not Better Auth's default `/api/auth/*` prefix; deriving the URL from injected branch vars was unreliable (first deploy fell back to the default base) — the declared env value is deterministic; the app scheme and Expo Go dev origins are in `trustedOrigins` (the Expo client's `expo-origin` header is mapped to Origin by the expo() plugin)                                                                                | Stage 8–9    |
| 2026-12-04 | **basePath decision reversed:** Better Auth's default `/api/auth` basePath stands (Stage 8, Phase 8.3 follow-up — supersedes the `basePath: ""` row above)                                     | The client derives its request paths as `baseURL + default /api/auth + route` — with the server serving the root, every app request 404'd silently (caught by temporary request logging in the function, removed after diagnosis); client and server must share the default path contract. The explicit `BETTER_AUTH_URL` env decision stands. Full re-verification and user confirmation in Expo Go, 2026-12-04                                                                                                             | Stage 8–9    |
| 2026-12-04 | Better Auth tables: CLI-generated schema in `backend/db/schema/better-auth.ts`, default table names in `public`, `timestamptz` amendment (Stage 8, Phase 8.3)                                  | `npx @better-auth/cli generate` output reviewed and amended: withTimezone everywhere to keep the Phase 8.2b consistent-timestamp policy; names/ids stay Better Auth defaults (required unless modelNames remapped); `user.id` text matches the 8.2b decision; no users existed, so no migration from the unused managed `neon_auth` schema was needed                                                                                                                                                                        | Stage 8–9    |
| 2026-12-04 | Auth client: Better Auth Expo client (`expoClient` + expo-secure-store) in `src/lib/auth/client.ts`; URL overridable via `EXPO_PUBLIC_AUTH_API_URL` (Stage 8, Phase 8.3)                       | Official integration per the verified Better Auth Expo docs; SecureStore carries the session cookie with `credentials: "omit"` and caches the session across restarts; web render gets a no-op storage shim (expo-secure-store is unavailable on web); Stage 9/9.4 owns per-environment URL values                                                                                                                                                                                                                           | Stage 8–9    |
| 2026-12-04 | Function env declared in `neon.ts` (`BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` required) and loaded from gitignored `backend/.env.functions` via `neon deploy --env` (Stage 8, Phase 8.3)         | Secrets server-side only (D3): the secret is generated with `openssl rand -base64 32`, never committed, and an unset required value fails the deploy before any change; `neon deploy`'s automatic env pull writes a root `.env.local` with connection strings — it is moved to gitignored `backend/.env.local` after every deploy (D3 guard)                                                                                                                                                                                 | Stage 8–9    |
| 2026-12-04 | Network-off handling in the auth screens (user request, 2026-12-04)                                                                                                                            | Sign-in/sign-up map Better Auth errors through `toAuthResult`: known codes get friendly messages; fetch-level failures (no HTTP status — network down, DNS, TLS) surface as "Could not reach the server…", plus a try/catch on the throw path so the offline case never becomes an unhandled rejection                                                                                                                                                                                                                       | Stage 8–9    |
| 2026-12-04 | CORS middleware on the auth Function + widened `trustedOrigins` (Stage 8, Phase 8.3 follow-up)                                                                                                 | Better Auth's router serves no CORS preflight/response headers, and on web the expoClient plugin is bypassed so the browser's own `Origin` (localhost dev server) hit the origin check untrusted — the first real sign-up attempt failed with 403 INVALID_ORIGIN; the middleware gates origins by the same rule set as `trustedOrigins` (kept in sync), and only trusted origins get CORS headers (native/no-origin requests unchanged)                                                                                      | Stage 8–9    |
| 2026-12-05 | **One data API Function** (`api`, Hono router) behind a single `EXPO_PUBLIC_API_URL`; auth stays on the separate `auth` Function with its own `EXPO_PUBLIC_AUTH_API_URL` (Stage 9, Phase 9.1a) | One Function hosts companies/applications/timeline/dashboard/profile under one base URL: one deploy, one env value per environment, shared lib imports bundle naturally per function; per-endpoint Functions would multiply URLs and deploys for no isolation benefit. Hono added as the server-side router (bundled into the Function, never the app) — its `export default app` is exactly the fetch-handler shape the runtime expects                                                                                     | Stage 9+     |
| 2026-12-05 | Shared Function plumbing extracted to `backend/lib/` (`lib/auth`, `lib/cors`, `lib/db`) — auth Function now imports it too (Stage 9, Phase 9.1a)                                               | Session verification (D4), CORS, and the pooled-Drizzle helper were proven patterns trapped inside one function's files; extracting them means every data endpoint verifies identity identically and the patterns cannot drift. Caveat learned from the first `api` deploy: any Function importing the Better Auth instance must declare **both** `BETTER_AUTH_SECRET` and `BETTER_AUTH_URL` — without the https baseURL Better Auth derives its cookie name without the `__Secure-` prefix and `getSession` sees no session | Stage 9+     |
| 2026-12-05 | Every Better Auth sign-up creates a `profiles` row via `databaseHooks.user.create.after`; branch's existing users backfilled once (Stage 9, Phase 9.1b)                                        | `profiles.id` is the ownership anchor every domain table FK-references, but nothing created it — the first companies insert 500'd on the FK. Creating the profile in the auth hook makes it automatic and complete for all future users; a one-time SQL backfill covered the branch's existing accounts (found via function logs + MCP row counts, 2026-12-04/05)                                                                                                                                                            | Stage 9+     |
| 2026-12-05 | Dashboard endpoint reuses the app's pure domain functions (`computeDashboardMetrics`, `buildActivitySeries`) via relative imports (Stage 9, Phase 9.1c)                                        | The §7 options.ts precedent (backend may import app source through relative paths): one runtime source for the metric/activity math means the server-side derivation cannot drift from what the UI computed in Stage 6; buckets build on the server clock ("today" = server now) — the client keeps computing its own series from the applications list, so this endpoint is proof + hand-verification target, not a UI dependency                                                                                           | Stage 9+     |
| 2026-12-05 | Object Storage bucket declared in `neon.ts` (`media`, private) instead of an ad-hoc MCP `create_storage_bucket` (Stage 9, Phase 9.3)                                                           | Plan Group 7 step 1 said "via MCP"; the neon-object-storage skill's IaC route fits the existing deploy loop better: the bucket is declared alongside the functions, `neon deploy` provisions it on the linked branch (development, D5), and new branches inherit the declaration at checkout — an MCP-created bucket would sit undeclared and risk reconcile drift. Reads are presigned GETs (1 h) minted server-side per response; keys derive from the session server-side and never leave the server                      | Stage 9+     |
| 2026-12-05 | Dependencies added for Phase 9.3: `@aws-sdk/client-s3` + `@aws-sdk/s3-request-presigner` (server-side S3 access) and `expo-image-picker` (DoD 6 justification)                                 | The two AWS packages are the minimal path to Neon's S3-compatible API (the Files SDK wrapper would add three deps for no gain — its neon adapter resolves the same injected `AWS_*` env); `expo-image-picker` is the standard Expo library for the avatar/logo pick flows. All three are one purpose each; nothing else was added for Phase 9.3                                                                                                                                                                              | Stage 9+     |

Add new decisions below. Do not silently overwrite an earlier decision. If a decision changes, record the new decision and explain why.

---

## 8. Blockers & Known Issues

| Date       | Issue                                                                                                                                                                      | Impact                                                                                                                             | Status                   | Resolution                                                                                                                                                                                               |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-12-03 | Stale dev-server processes survive background-session termination on Windows and hold port 8081                                                                            | Verification noise (checks may hit a stale port)                                                                                   | Recurring env note       | Always read the "Waiting on http://localhost:<port>" line and verify against that port; kill stragglers with `taskkill`                                                                                  |
| 2026-12-03 | `expo-doctor` "React Native Directory metadata" check fails with "unexpected server response"                                                                              | Doctor reports 19/20                                                                                                               | Not a blocker            | Network-dependent external lookup fails from this environment; SDK version-validation check passes — re-run from another network if it persists                                                          |
| 2026-12-03 | First SSR render on a freshly started dev server can fail with Metro "Requiring unknown module" before warmup completes                                                    | Root `/` returns 500 once, then 200 on every retry                                                                                 | Transient, not a blocker | Treat as warmup noise: verify against the second and later requests; only investigate if it recurs after warmup                                                                                          |
| 2026-12-03 | SDK 58 Expo Router ships screens as lazy per-route Metro bundles (route modules absent from the entry bundle)                                                              | Entry-bundle greps miss screen code                                                                                                | Verification note        | To prove code is in the graph, request the per-route bundle (`/src/app/<path>.bundle?platform=android`, URL-encoded) and grep that; root `_layout.bundle` carries the Stack config                       |
| 2026-12-03 | No emulator/browser automation attached — interactive QA (typing into forms, toggles, full sign-in→sign-out walk) cannot be exercised by the verification harness          | Stage 4 form/gate UX verified by HTTP route walk + per-route bundle evidence only                                                  | Deferred to Stage 11 QA  | Re-run the interactive walk in Stage 11 (or with an attached emulator) before the Part A completion gate                                                                                                 |
| 2026-12-03 | Device run through Expo Go crashed with "Cannot read property 'EventEmitter' of undefined" on module load                                                                  | Native binary/SDK mismatch, not a project bug (expo-doctor 20/20, versions SDK-aligned)                                            | Resolved                 | Updating Expo Go to the latest store version + `npx expo start -c` cleared it; keep Expo Go current when SDK versions bump                                                                               |
| 2026-12-04 | `@expo/ui` DateTimePicker: inline presentation renders glitched in Expo Go on Android; default dialog presentation opens the native Material 3 dialog cleanly              | Android ignores the custom sheet (dialog opens on mount, unmount after select/dismiss); iOS ignores `presentation` (always inline) | Verification note        | Probe vehicle `(dev)/date-picker.tsx`; the 7.2 `DatePickerSheet` platform-splits accordingly — re-check on device in Stage 11 QA                                                                         |
| 2026-12-04 | `drizzle-kit migrate` hangs indefinitely when stdout is piped (this session's non-TTY shell) — the hanji TUI progress view never resolves even though the connection works | Migrations can't be applied through the CLI from the verification harness                                                          | Recurring env note       | Apply via the same official runner programmatically (`drizzle-orm/node-postgres/migrator` — writes the identical `__drizzle_migrations` journal); the CLI is expected to work in an interactive terminal |

Use this section to track:

- Technical blockers.
- Dependency or compatibility problems.
- Unresolved design questions.
- Failed tests.
- Backend service limitations.
- Decisions requiring user approval.

---

## 9. Quality & Verification Checklist

Update this checklist as the project progresses.

### Code Quality

- [x] TypeScript strict checks pass. _(verified at Stage 0 closeout — `npm run typecheck`)_
- [x] ESLint passes. _(verified at Stage 0 closeout — `npm run lint`)_
- [x] Formatting is consistent. _(verified at Stage 0 closeout — `npm run format:check`)_
- [x] No unnecessary `any` types. _(verified at Stage 1 closeout — tokens are `as const`; the only `any` was removed with the 0.4 smoke module)_
- [x] No duplicated components or business logic. _(verified at Stage 1 closeout — single token source per value)_
- [ ] No unused dependencies or dead code. _(starter-bundled deps such as `@expo/ui`, `expo-glass-effect`, `expo-symbols` remain — retained intentionally with the starter template; candidate for pruning during Stage 2 review)_

### UI Quality

- [x] Consistent design tokens. _(verified at Stage 1 closeout — all tokens in `src/theme/`, grep proves nothing outside defines design values)_
- [x] Consistent typography and spacing. _(verified at Stage 1 closeout — Inter scale + 4pt spacing grid tokenized)_
- [ ] Consistent cards, inputs, buttons, and status badges.
- [ ] Correct screen layouts and navigation.
- [ ] Loading, empty, error, and success states.
- [ ] Appropriate keyboard handling and accessibility.
- [ ] UI matches the supplied reference designs.

### Functional Quality

- [ ] Forms validate correctly.
- [ ] Search works.
- [ ] Filters work.
- [ ] Sorting works.
- [ ] Create, read, update, and delete operations work.
- [ ] Dashboard calculations are correct.
- [ ] Timeline events are preserved.
- [ ] Application/company relationships are correct.
- [x] Navigation works without unexpected resets. _(verified at Stage 3 closeout — full navigation walk: all 19 routes reachable, tab switching, pushes/modals, no route conflicts)_

### Backend Quality (Part B)

- [x] Authentication is securely integrated. _(verified at Stage 8 closeout — self-managed Better Auth on the auth Neon Function: server-side sessions, SecureStore persistence, origin/CORS hardening, on-device auth loop confirmed)_
- [x] Protected data is scoped to the authenticated user. _(verified at the 9.4 gate — cross-user matrix over all endpoints with two real accounts: foreign read/mutate/delete all 404, create/patch can't reference a foreign company, list/dashboard/profile payloads contain no foreign ids)_
- [x] Database relationships and constraints are correct. _(verified at Stage 8 closeout — 8.2b/8.3 schema + migrations inspected via MCP: FKs, composite ownership FKs, enums, CHECKs, indexes)_
- [x] Server-side validation is implemented. _(verified across the 9.1 endpoint matrix + the 9.4 run — Zod contracts return handled 400 shapes with field messages; no 500s)_
- [x] API authorization is verified. _(verified at the 9.4 gate — every endpoint 401s unauthenticated and ownership-filters by the verified session; storage uploads are session-keyed, foreign company logo POST → 404)_
- [x] Mock repositories are replaced without UI rewrites. _(Phase 9.2 — neon implementations satisfy the interfaces exactly (D2); the 7 hooks retargeted by import lines only; DoD 7 diff clean; the swapped app user-confirmed in Expo Go)_
- [x] Secrets are not exposed in the mobile app. _(verified at Stage 8 closeout — credential grep clean over tracked files; secrets server-side in gitignored env files only; the mobile app holds no connection string or auth secret)_
- [x] Network and error handling are tested. _(verified at the 9.4 gate — server-side handled shapes + client typed-`ApiError` paths on every data path; on-device offline/airplane-mode pass user-confirmed in Expo Go, 2026-12-05)_

---

## 10. Instructions for the AI Coding Agent

At the beginning of each new phase:

1. Read all three project specification files.
2. Read this progress tracker.
3. Identify the current stage and phase.
4. Inspect the existing codebase before proposing changes.
5. Plan the requested phase and identify dependencies.
6. Do not assume that an incomplete feature is already implemented.

After completing a phase:

1. Run all relevant verification commands.
2. Report what was implemented and which files changed.
3. Report tests and checks that passed or failed.
4. Identify unresolved issues.
5. Update the relevant stage status and phase history.
6. Update the current phase tracker.
7. Record any significant architectural decisions.
8. Never mark unverified work as completed.

**Important implementation boundary:**

During Part A, use mock data and mock repositories exclusively. Do not connect Neon, configure real authentication, create production database schemas, or introduce backend dependencies unless explicitly approved.

During Part B, preserve the UI and replace mock implementations through the repository layer wherever possible.

---

## 11. Latest Project Summary

Update this section after each stage review.

| Item                 | Current Value                                                                                |
| -------------------- | -------------------------------------------------------------------------------------------- |
| Last Completed Stage | Stage 9 — Real Data and Release (Part B complete)                                            |
| Last Completed Phase | 9.x — Stage closeout (final gate, merge readiness, PR)                                       |
| Current Stage        | Stage 9 — Completed (PR open, merge after validation.md green — it is)                       |
| Current Phase        | Post-merge: iOS/Android release builds (D8 deferral)                                         |
| Next Action          | Merge the Stage 9 PR; then iOS/Android release builds (EAS or local toolchain — decide then) |
| Active Blockers      | None                                                                                         |
| Last Updated         | 2026-12-06                                                                                   |

**Next milestone:** Stage 9 is complete on `feature/stage-9-real-data-and-release` (2026-12-06). All four phases delivered: 9.1 (user-scoped companies/applications/timeline/dashboard/profile endpoints on one Hono `api` Function — curl-verified matrix, cross-user probes, handled validation shapes), 9.2 (mock repositories swapped for `src/repositories/neon/` behind the existing interfaces — zero screen rewrites, DoD 7 clean), 9.3 (avatar + company logo upload on Neon Object Storage — server-derived keys, presigned owner-scoped downloads, cleanup on replace/delete; user-confirmed in Expo Go), 9.4 (cross-user security matrix 28/28, network-failure handling on every data path, full device regression walk user-confirmed, DoD 6/7 clean). The full validation.md gate is green, the closeout gate re-run is clean, and the PR is open with a per-group roll-up.

**Post-merge next step (D8 deferral, recorded 2026-12-05):** iOS/Android **release builds** — the toolchain choice (EAS Build vs a local toolchain) is to be decided when that work starts. The codebase is left build-ready with no known blockers: typecheck/lint/prettier clean at the 9.4 gate, the Android entry bundle compiles (6.9 MB), and no pending schema/config work remains.
