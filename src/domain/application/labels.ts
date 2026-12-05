/**
 * Application display labels and formatting helpers — Stage 7, plan Group 1.
 *
 * Single source for enum → display wording (mission.md §4.3) and the
 * date/initials/salary formatters, extracted from `(tabs)/home.tsx` so the
 * Stage 7 applications screens don't re-duplicate them.
 */

import type {
  ApplicationSortOrder,
  ApplicationStatusFilter,
  EmploymentType,
  WorkType,
} from "@/types";

import { DISPLAY_TIME_ZONE } from "@/domain/dashboard/activity";

/** Enum → display label maps (roadmap mission.md §4.3 wording). */
export const WORK_TYPE_LABELS: Record<WorkType, string> = {
  remote: "Remote",
  hybrid: "Hybrid",
  onsite: "On-site",
};

export const EMPLOYMENT_TYPE_LABELS: Record<EmploymentType, string> = {
  full_time: "Full-time",
  part_time: "Part-time",
  contract: "Contract",
  internship: "Internship",
};

/** Status filter chips for the applications list (Phase 7.1) — All/Applied/Interview/Offer/Rejected. */
export const STATUS_FILTER_OPTIONS: { value: ApplicationStatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "applied", label: "Applied" },
  { value: "interview", label: "Interview" },
  { value: "offer", label: "Offer" },
  { value: "rejected", label: "Rejected" },
];

/** Sort-order chips for the applications list (Phase 7.1). */
export const SORT_ORDER_OPTIONS: { value: ApplicationSortOrder; label: string }[] = [
  { value: "most_recent", label: "Most Recent" },
  { value: "oldest", label: "Oldest" },
];

/** ISO date → reference style ("Dec 3, 2026"), in the display timezone. */
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    timeZone: DISPLAY_TIME_ZONE,
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/**
 * Salary display: range + currency, single bound, or `undefined` when the
 * record carries no salary at all (callers render "—" where a value row
 * needs a placeholder, and omit the line entirely on cards).
 */
export function formatSalary(min?: number, max?: number, currency?: string): string | undefined {
  const unit = currency ? ` ${currency}` : "";
  if (min != null && max != null) return `${min.toLocaleString()}–${max.toLocaleString()}${unit}`;
  if (min != null) return `${min.toLocaleString()}+${unit}`;
  if (max != null) return `up to ${max.toLocaleString()}${unit}`;
  return undefined;
}

/** Initials fallback for the logo slot ("Northwind Analytics" → "NA"). */
export function initialsOf(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");
}
