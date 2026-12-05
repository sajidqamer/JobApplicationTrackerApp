/**
 * Application domain model — Stage 5, roadmap Phase 5.1 (tech-stack.md §6).
 *
 * Application-domain types, not the database schema: ownership fields,
 * normalized relations, and storage keys arrive in Part B (tech-stack §7).
 * Dates are ISO-8601 strings.
 */

/** The four application statuses (mission.md §4.2). */
export type ApplicationStatus = "applied" | "interview" | "offer" | "rejected";

/** Work arrangement (mission.md §4.3). */
export type WorkType = "remote" | "hybrid" | "onsite";

/** Employment type (mission.md §4.3). */
export type EmploymentType = "full_time" | "part_time" | "contract" | "internship";

export interface Application {
  id: string;
  /** Owning company — every application belongs to a company (mission.md §8.4). */
  companyId: string;
  jobTitle: string;
  location?: string;
  workType: WorkType;
  employmentType: EmploymentType;
  salaryMin?: number;
  salaryMax?: number;
  salaryCurrency?: string;
  jobUrl?: string;
  appliedAt: string;
  status: ApplicationStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

/** Fields accepted when creating an application (ids and stamps are assigned). */
export type CreateApplicationInput = Omit<Application, "id" | "createdAt" | "updatedAt">;

/** Fields accepted when updating an application (all optional). */
export type UpdateApplicationInput = Partial<CreateApplicationInput>;

/** Sort orders supported by the applications repository (roadmap Phase 7.1). */
export type ApplicationSortOrder = "most_recent" | "oldest";

/** Status filters supported by the applications repository (roadmap Phase 7.1). */
export type ApplicationStatusFilter = ApplicationStatus | "all";

/**
 * Options for the applications repository's composed list query (Stage 7,
 * plan D1). All fields optional; an omitted field disables that step.
 */
export interface ApplicationListOptions {
  /** Case-insensitive search across job title and company name ("" disables search). */
  query?: string;
  /** Status filter ("all" disables the filter). */
  status?: ApplicationStatusFilter;
  /** Sort by appliedAt (omitted leaves the repository's natural order). */
  sort?: ApplicationSortOrder;
  /**
   * Narrow to one company's applications — the `getApplicationsByCompany`
   * step, served by the same composed endpoint in Part B (the mock filters
   * it in-memory and ignores this field).
   */
  companyId?: string;
}
