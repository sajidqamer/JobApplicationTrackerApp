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

/**
 * The date formats a user can pick on the Profile tab (Stage 9 UI pass,
 * user request, 2026-12-05) — token strings exactly as stored on the
 * profile's `dateFormat`. The first entry is the schema's column default
 * (`backend/db/schema/profiles.ts`), so the app's rendering is a pure
 * function of the stored profile everywhere.
 */
export const USER_DATE_FORMATS = [
  "DD MMM YYYY",
  "MMM DD, YYYY",
  "MM/DD/YYYY",
  "DD/MM/YYYY",
  "YYYY-MM-DD",
] as const;

export type UserDateFormat = (typeof USER_DATE_FORMATS)[number];

/** Short month names for the token formats ("15 Sep 2025") — locale-independent. */
const MONTH_SHORT_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

/**
 * Y/M/D of an ISO timestamp in the display timezone (the same zone every
 * date label uses), extracted via formatToParts so a UTC-anchored ISO
 * string renders as the calendar day the user tapped.
 */
function dateParts(iso: string): { year: number; month: number; day: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: DISPLAY_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(iso));
  const byType = new Map(parts.map((part) => [part.type, part.value]));
  return {
    year: Number(byType.get("year")),
    month: Number(byType.get("month")),
    day: Number(byType.get("day")),
  };
}

/**
 * ISO date rendered in one of the profile's `dateFormat` tokens (Stage 9 UI
 * pass): the Profile tab's working Date Format setting drives every date
 * display in the app. Defaults to the schema's column default token. An
 * unknown stored token falls back to that default too — a bad value can
 * never blank a date.
 */
export function formatDate(iso: string, format: string = "DD MMM YYYY"): string {
  const { year, month, day } = dateParts(iso);
  const monthName = MONTH_SHORT_NAMES[month - 1];
  const pad = (value: number): string => String(value).padStart(2, "0");
  switch (format) {
    case "MMM DD, YYYY":
      return `${monthName} ${day}, ${year}`;
    case "MM/DD/YYYY":
      return `${pad(month)}/${pad(day)}/${year}`;
    case "DD/MM/YYYY":
      return `${pad(day)}/${pad(month)}/${year}`;
    case "YYYY-MM-DD":
      return `${year}-${pad(month)}-${pad(day)}`;
    case "DD MMM YYYY":
    default:
      return `${day} ${monthName} ${year}`;
  }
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
