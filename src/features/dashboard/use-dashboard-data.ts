/**
 * Dashboard data hook — Stage 6, roadmap Phase 6.1 groundwork (plan Group 2).
 *
 * Loads applications and the profile through the Stage 5 repository
 * interfaces (never mock data arrays directly), derives metrics with the
 * Group 1 domain functions, and exposes the "recent applications" slice
 * (D4: N most recent by `appliedAt`, N fixed here) plus a `refresh()` used
 * by Phase 6.2 mutation-responsiveness verification.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import { useFocusEffect } from "expo-router";

import { computeDashboardMetrics, type DashboardMetrics } from "@/domain/dashboard";
import type {
  ApplicationRepository,
  CompanyRepository,
  ProfileRepository,
} from "@/repositories/interfaces";
import {
  neonApplicationRepository,
  neonCompanyRepository,
  neonProfileRepository,
} from "@/repositories/neon";
import type { Application, Company, UserProfile } from "@/types";

/** How many recent applications the dashboard shows (D4). */
const RECENT_APPLICATIONS_LIMIT = 5;

/** Most recent N applications by `appliedAt`, newest first (D4). */
export function selectRecentApplications(
  applications: Application[],
  limit: number = RECENT_APPLICATIONS_LIMIT,
): Application[] {
  return [...applications]
    .sort((a, b) => new Date(b.appliedAt).getTime() - new Date(a.appliedAt).getTime())
    .slice(0, limit);
}

interface FetchedData {
  applications: Application[];
  companies: Company[];
  profile: UserProfile;
}

/**
 * Single read of all three repositories, shared by the initial load and
 * refresh. Companies are read so the dashboard can render application
 * cards with company names (and logo initials) without importing mock
 * data arrays (D1).
 */
function fetchDashboardData(
  applicationRepository: ApplicationRepository,
  companyRepository: CompanyRepository,
  profileRepository: ProfileRepository,
): Promise<FetchedData> {
  return Promise.all([
    applicationRepository.getAll(),
    companyRepository.getAll(),
    profileRepository.getProfile(),
  ]).then(([applications, companies, profile]) => ({ applications, companies, profile }));
}

export interface DashboardData {
  /** All loaded applications. */
  applications: Application[];
  /** Status totals derived from `applications` — never literals. */
  metrics: DashboardMetrics;
  /** Most recent N applications by `appliedAt` (D4). */
  recentApplications: Application[];
  /** The current user's profile. */
  profile: UserProfile | null;
  /** Loaded companies keyed by id — the screen's companyId → name/logo lookup. */
  companiesById: Record<string, Company>;
  /** True while a repository read is in flight. */
  loading: boolean;
  /** Set when a read fails. */
  error: Error | null;
  /** Re-reads both repositories; used after mutations (Phase 6.2). */
  refresh: () => Promise<void>;
}

/**
 * Dashboard data source. Repository implementations are injectable so the
 * Phase 6.2 smoke exercise can exercise mutation flows against the mock
 * repositories while keeping the default singletons for the screen.
 */
export function useDashboardData(
  applicationRepository: ApplicationRepository = neonApplicationRepository,
  companyRepository: CompanyRepository = neonCompanyRepository,
  profileRepository: ProfileRepository = neonProfileRepository,
): DashboardData {
  const [applications, setApplications] = useState<Application[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // setState only runs in async callbacks (never synchronously in the
  // effect body), and stale results after a dependency change are dropped.
  useEffect(() => {
    let active = true;
    fetchDashboardData(applicationRepository, companyRepository, profileRepository)
      .then((data) => {
        if (!active) return;
        setApplications(data.applications);
        setCompanies(data.companies);
        setProfile(data.profile);
        setError(null);
        setLoading(false);
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setError(cause instanceof Error ? cause : new Error(String(cause)));
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [applicationRepository, companyRepository, profileRepository]);

  // Silent focus refetch (Stage 7, plan step 9 / D2): returning from the
  // Stage 7 screens after a mutation (add/edit/delete, status change)
  // refreshes the dashboard without toggling `loading`, so metrics, the
  // recent list, and the activity chart stay derived from live records.
  useFocusEffect(
    useCallback(() => {
      void fetchDashboardData(applicationRepository, companyRepository, profileRepository)
        .then((data) => {
          setApplications(data.applications);
          setCompanies(data.companies);
          setProfile(data.profile);
          setError(null);
        })
        .catch((cause: unknown) => {
          setError(cause instanceof Error ? cause : new Error(String(cause)));
        });
    }, [applicationRepository, companyRepository, profileRepository]),
  );

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchDashboardData(
        applicationRepository,
        companyRepository,
        profileRepository,
      );
      setApplications(data.applications);
      setCompanies(data.companies);
      setProfile(data.profile);
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause : new Error(String(cause)));
    } finally {
      setLoading(false);
    }
  }, [applicationRepository, companyRepository, profileRepository]);

  const metrics = useMemo(() => computeDashboardMetrics(applications), [applications]);
  const recentApplications = useMemo(() => selectRecentApplications(applications), [applications]);
  const companiesById = useMemo(() => {
    const map: Record<string, Company> = {};
    for (const company of companies) {
      map[company.id] = company;
    }
    return map;
  }, [companies]);

  return {
    applications,
    metrics,
    recentApplications,
    profile,
    companiesById,
    loading,
    error,
    refresh,
  };
}
