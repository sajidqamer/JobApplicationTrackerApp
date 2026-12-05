/**
 * Dashboard activity series — Stage 6, roadmap Phase 6.2 groundwork.
 *
 * Builds per-day application counts over a trailing window. `today` is
 * injectable so the series is deterministic regardless of wall-clock time.
 * Day keys are computed in the display timezone (`DISPLAY_TIME_ZONE`,
 * Asia/Karachi per the user's 2026-12-05 request) so a UTC device/server
 * clock cannot shift a day boundary — the backend imports this same
 * function for its dashboard endpoint, so both sides bucket identically.
 */
import type { Application } from "@/types";

/** Supported activity window lengths. */
export type ActivityPeriod = "7d" | "30d";

/** One dated bucket in the activity series. */
export interface ActivityBucket {
  /** ISO-8601 date (yyyy-mm-dd) the bucket represents. */
  date: string;
  /** Applications applied on that date within the window. */
  count: number;
}

/**
 * The timezone all user-facing dates and activity buckets use — Pakistan
 * Standard Time (user request, 2026-12-05). PKT is a fixed offset (+05:00,
 * no DST), so "day in Karachi" is stable year-round.
 */
export const DISPLAY_TIME_ZONE = "Asia/Karachi";

const PERIOD_DAYS: Record<ActivityPeriod, number> = {
  "7d": 7,
  "30d": 30,
};

const MS_PER_DAY = 86_400_000;

/** yyyy-mm-dd formatter keyed to one timezone (en-CA yields ISO-like output). */
function keyFormatter(timeZone: string): Intl.DateTimeFormat {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
}

/** The yyyy-mm-dd day key an instant falls on, in the given timezone. */
function dateKeyInTimeZone(date: Date, timeZone: string): string {
  return keyFormatter(timeZone).format(date);
}

/**
 * Build dated buckets (count per day) for the trailing `period` ending at
 * `today`, oldest first. Days with no applications get count 0 so the
 * chart renders a continuous axis. Bucket days are walked in UTC-day steps
 * off a `yyyy-mm-dd` key derived from `today` in the display timezone.
 *
 * Pure: no imports beyond `@/types`, no side effects.
 */
export function buildActivitySeries(
  applications: Application[],
  period: ActivityPeriod,
  today: Date,
  timeZone: string = DISPLAY_TIME_ZONE,
): ActivityBucket[] {
  const days = PERIOD_DAYS[period];
  const [year, month, day] = dateKeyInTimeZone(today, timeZone).split("-").map(Number);
  const endUtc = Date.UTC(year, month - 1, day);
  const startUtc = endUtc - (days - 1) * MS_PER_DAY;

  const counts = new Map<string, number>();
  for (let i = 0; i < days; i += 1) {
    const key = new Date(startUtc + i * MS_PER_DAY).toISOString().slice(0, 10);
    counts.set(key, 0);
  }

  for (const application of applications) {
    const key = dateKeyInTimeZone(new Date(application.appliedAt), timeZone);
    const count = counts.get(key);
    if (count !== undefined) {
      counts.set(key, count + 1);
    }
  }

  return Array.from(counts, ([date, count]) => ({ date, count }));
}
