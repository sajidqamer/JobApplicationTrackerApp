/**
 * Profile fixture — Stage 5, roadmap Phase 5.2 (plan Group 2).
 *
 * One profile record for the single-mock-user app (no user ownership
 * fields until Part B introduces them — tech-stack.md §7).
 */

import type { UserProfile } from "@/types";

export const mockProfile: UserProfile = {
  id: "profile-001",
  fullName: "Sajid Qamer",
  email: "sajid.qamer@example.com",
  theme: "light",
  dateFormat: "DD MMM YYYY",
  defaultStatus: "applied",
  defaultSort: "most_recent",
};
