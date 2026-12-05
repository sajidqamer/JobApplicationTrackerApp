/**
 * Shared TypeScript domain models — Stage 5, roadmap Phase 5.1
 * (tech-stack.md §6). Replaces the Stage 0 path-alias placeholder.
 *
 * UI consumes these types; the concrete shapes must stay compatible with
 * the Part B database schema introductions.
 */
export type {
  ApplicationStatus,
  WorkType,
  EmploymentType,
  Application,
  CreateApplicationInput,
  UpdateApplicationInput,
  ApplicationSortOrder,
  ApplicationStatusFilter,
  ApplicationListOptions,
} from "./application";
export type { Company, CreateCompanyInput, UpdateCompanyInput } from "./company";
export type { ApplicationEvent, CreateApplicationEventInput } from "./application-event";
export type { UserProfile, UpdateProfileInput } from "./profile";
