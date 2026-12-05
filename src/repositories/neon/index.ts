/**
 * Neon repository barrel — Stage 9 Phase 9.2 (plan Group 6).
 *
 * Exports singleton repository instances backed by the Phase 9.1 data API.
 * Feature hooks import from here; the import lines are the only retarget
 * against the Stage 5–7 mock barrel — hook logic, the `useFocusEffect`
 * pattern, and every screen stay untouched (D6/D7).
 *
 * The mock barrel (`@/repositories/mock`) remains for the dev-only
 * `resetMockRepositories()` test helper; nothing in the running app
 * imports it anymore.
 */

export { neonApplicationRepository } from "./application.neon";
export { neonCompanyRepository } from "./company.neon";
export { neonProfileRepository } from "./profile.neon";
export type { DeleteCompanyResult } from "@/repositories/interfaces";
