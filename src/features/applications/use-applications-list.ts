/**
 * Applications list data hook — Stage 7, roadmap Phase 7.1 (plan Group 2, D2).
 *
 * Controls (`query`/`status`/`sort`) feed one composed repository call —
 * `applicationRepository.list()` — per change (no debounce; the mock is
 * instant. Part B revisits debouncing when `list` becomes a network call).
 * A separate `getAll()` read supplies `totalCount` so the screen can tell
 * "no applications at all" apart from "no results for this search/filter".
 *
 * One `useFocusEffect` does all fetching: it fires on mount (the initial
 * read, with the loading skeleton) and silently on every later focus, so
 * returning from add/detail reflects mutations without a loading flash.
 * `refresh()` is the loading-variant of the same fetch (retry).
 */
import { useCallback, useMemo, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";

import type { ApplicationRepository, CompanyRepository } from "@/repositories/interfaces";
import { neonApplicationRepository, neonCompanyRepository } from "@/repositories/neon";
import { useProfile } from "@/features/profile";
import type { Application, ApplicationSortOrder, ApplicationStatusFilter, Company } from "@/types";

/** Why the list is empty — drives the Phase 7.4 empty-state branch. */
export type ApplicationsEmptyVariant = "no_applications" | "no_results";

interface FetchOptions {
  query: string;
  status: ApplicationStatusFilter;
  sort: ApplicationSortOrder;
}

function fetchApplications(
  applicationRepository: ApplicationRepository,
  companyRepository: CompanyRepository,
  { query, status, sort }: FetchOptions,
): Promise<{ applications: Application[]; totalCount: number; companies: Company[] }> {
  return Promise.all([
    applicationRepository.list({ query: query.trim(), status, sort }),
    applicationRepository.getAll(),
    companyRepository.getAll(),
  ]).then(([applications, all, companies]) => ({
    applications,
    totalCount: all.length,
    companies,
  }));
}

export interface ApplicationsList {
  /** Applications matching the current controls. */
  applications: Application[];
  /** All applications in the repository (unfiltered) — the empty-state discriminator. */
  totalCount: number;
  /** Loaded companies keyed by id — the screen's companyId → name lookup. */
  companiesById: Record<string, Company>;
  /** Current search text. */
  search: string;
  setSearch: (query: string) => void;
  /** Current status filter. */
  status: ApplicationStatusFilter;
  setStatus: (status: ApplicationStatusFilter) => void;
  /** Current sort order. */
  sort: ApplicationSortOrder;
  setSort: (sort: ApplicationSortOrder) => void;
  /** True while the initial read (or a retry) is in flight. */
  loading: boolean;
  /** Set when a read fails. */
  error: Error | null;
  /** Re-run the composed list query with loading state (retry path). */
  refresh: () => Promise<void>;
  /** Empty-state branch for the current state. */
  emptyVariant: ApplicationsEmptyVariant;
}

export function useApplicationsList(
  applicationRepository: ApplicationRepository = neonApplicationRepository,
  companyRepository: CompanyRepository = neonCompanyRepository,
): ApplicationsList {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<ApplicationStatusFilter>("all");
  // The initial sort comes from the profile's Default Sort preference
  // (Stage 9 UI pass); the chips still override it per visit. The read is
  // usually already done (the provider loads at app start), so the
  // lazy initializer sees it.
  const { profile } = useProfile();
  const [sort, setSort] = useState<ApplicationSortOrder>(
    () => profile?.defaultSort ?? "most_recent",
  );
  const [applications, setApplications] = useState<Application[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // True once any read has completed; while false the loading skeleton shows.
  const hasLoaded = useRef(false);

  const apply = useCallback(
    (data: { applications: Application[]; totalCount: number; companies: Company[] }) => {
      setApplications(data.applications);
      setTotalCount(data.totalCount);
      setCompanies(data.companies);
      setError(null);
    },
    [],
  );

  const fail = useCallback((cause: unknown) => {
    setError(cause instanceof Error ? cause : new Error(String(cause)));
  }, []);

  const read = useCallback(
    async (options: FetchOptions) => {
      try {
        apply(await fetchApplications(applicationRepository, companyRepository, options));
      } catch (cause) {
        fail(cause);
      } finally {
        if (!hasLoaded.current) {
          hasLoaded.current = true;
          setLoading(false);
        }
      }
    },
    [applicationRepository, companyRepository, apply, fail],
  );

  // One fetch mechanism for all three triggers: fires on mount (the initial
  // read), silently on every later focus — returning from add/detail shows
  // mutations without a loading flash (D2) — and re-fires when a control
  // changes (one composed `list()` call per change).
  useFocusEffect(
    useCallback(() => {
      void read({ query: search, status, sort });
    }, [read, search, status, sort]),
  );

  const refresh = useCallback(async () => {
    setLoading(true);
    hasLoaded.current = false;
    await read({ query: search, status, sort });
  }, [read, search, status, sort]);

  const companiesById = useMemo(() => {
    const map: Record<string, Company> = {};
    for (const company of companies) {
      map[company.id] = company;
    }
    return map;
  }, [companies]);

  const emptyVariant: ApplicationsEmptyVariant =
    totalCount === 0 ? "no_applications" : "no_results";

  return {
    applications,
    totalCount,
    /** companyId → Company lookup for card names/initials (dashboard's pattern). */
    companiesById,
    search,
    setSearch,
    status,
    setStatus,
    sort,
    setSort,
    loading,
    error,
    refresh,
    emptyVariant,
  };
}
