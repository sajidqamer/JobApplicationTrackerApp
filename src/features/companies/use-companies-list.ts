/**
 * Companies list data hook — Stage 7, roadmap Phase 7.5 (plan Group 5, D2).
 *
 * One read fetches both lists (`companyRepository.getAll()` +
 * `applicationRepository.getAll()`), and `summarizeCompanies` derives the
 * per-company counts/timestamps from the records — pure domain logic, no
 * repository-side summary needed.
 *
 * Search filters the summaries by company name client-side (in `useMemo`)
 * rather than calling `companyRepository.search`: the summary needs every
 * application joined anyway, so filtering the already-derived list avoids
 * a second company read (a `search` call plus a separate `getAll` for
 * counts would double-fetch). Name-only, mirroring the repository's
 * `search` contract.
 *
 * One `useFocusEffect` does all fetching: it fires on mount (the initial
 * read, with the loading skeleton) and silently on every later focus, so
 * returning from add/detail reflects mutations without a loading flash.
 * `refresh()` is the loading-variant of the same fetch (retry).
 */
import { useCallback, useMemo, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";

import { summarizeCompanies, type CompanySummary } from "@/domain/company";
import type { ApplicationRepository, CompanyRepository } from "@/repositories/interfaces";
import { neonApplicationRepository, neonCompanyRepository } from "@/repositories/neon";

/** Why the list is empty — drives the Phase 7.4 empty-state branch. */
export type CompaniesEmptyVariant = "no_companies" | "no_results";

export interface CompaniesList {
  /** Per-company summaries (count + last application) for the grid. */
  summaries: CompanySummary[];
  /** All companies in the repository (unfiltered) — the empty-state discriminator. */
  totalCount: number;
  /** Current search text. */
  search: string;
  setSearch: (query: string) => void;
  /** True while the initial read (or a retry) is in flight. */
  loading: boolean;
  /** Set when a read fails. */
  error: Error | null;
  /** Re-run the read with loading state (retry path). */
  refresh: () => Promise<void>;
  /** Empty-state branch for the current state. */
  emptyVariant: CompaniesEmptyVariant;
}

export function useCompaniesList(
  companyRepository: CompanyRepository = neonCompanyRepository,
  applicationRepository: ApplicationRepository = neonApplicationRepository,
): CompaniesList {
  const [search, setSearch] = useState("");
  const [summaries, setSummaries] = useState<CompanySummary[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // True once any read has completed; while false the loading skeleton shows.
  const hasLoaded = useRef(false);

  const read = useCallback(async () => {
    try {
      const [companies, applications] = await Promise.all([
        companyRepository.getAll(),
        applicationRepository.getAll(),
      ]);
      setSummaries(summarizeCompanies(companies, applications));
      setTotalCount(companies.length);
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause : new Error(String(cause)));
    } finally {
      if (!hasLoaded.current) {
        hasLoaded.current = true;
        setLoading(false);
      }
    }
  }, [companyRepository, applicationRepository]);

  // One fetch mechanism for all triggers: fires on mount (the initial read),
  // then silently on every later focus — returning from add/edit/detail
  // shows mutations without a loading flash (D2).
  useFocusEffect(
    useCallback(() => {
      void read();
    }, [read]),
  );

  const refresh = useCallback(async () => {
    setLoading(true);
    hasLoaded.current = false;
    await read();
  }, [read]);

  // Name-only client filter over the derived summaries — documented above.
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return summaries;
    return summaries.filter(({ company }) => company.name.toLowerCase().includes(query));
  }, [summaries, search]);

  const emptyVariant: CompaniesEmptyVariant = totalCount === 0 ? "no_companies" : "no_results";

  return {
    summaries: filtered,
    totalCount,
    search,
    setSearch,
    loading,
    error,
    refresh,
    emptyVariant,
  };
}
