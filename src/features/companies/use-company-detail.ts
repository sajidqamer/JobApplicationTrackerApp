/**
 * Company detail data hook — Stage 7, roadmap Phase 7.7 (plan Group 7).
 *
 * Loads the company and its related applications in one composed read; the
 * counts are derived from the related list (applicationCount = its length,
 * interviewCount = `status === "interview"` count, plan D7 — never
 * hardcoded or stored). `deleteCompany` surfaces the repository's typed
 * `DeleteCompanyResult` verbatim — a blocked delete is returned, never
 * thrown — so the screen can render the reason (e.g. `has_applications`
 * with the count) instead of catching an exception.
 *
 * One `useFocusEffect` does all fetching: it fires on mount (with the
 * loading skeleton) and silently on every later focus, so returning from an
 * application's status change or delete reflects in the related list and
 * counts without a loading flash. `refresh()` is the loading-variant of the
 * same fetch (retry).
 */
import { useCallback, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";

import type {
  ApplicationRepository,
  CompanyRepository,
  DeleteCompanyResult,
} from "@/repositories/interfaces";
import { neonApplicationRepository, neonCompanyRepository } from "@/repositories/neon";
import type { Application, Company } from "@/types";

export interface UseCompanyDetail {
  /** The company, or null once loaded and not found (not-found branch). */
  company: Company | null;
  /** Related applications (newest first per the repository read). */
  applications: Application[];
  /** Derived count of related applications (plan D7). */
  applicationCount: number;
  /** Derived count of related applications in the interview status (plan D7). */
  interviewCount: number;
  /** True while the initial read (or a retry) is in flight. */
  loading: boolean;
  /** Set when a read fails. */
  error: Error | null;
  /** Re-run the detail read with loading state (retry path). */
  refresh: () => Promise<void>;
  /** True while `deleteCompany` is in flight. */
  deleting: boolean;
  /**
   * Deletes the company; returns the repository's typed result —
   * `{ ok: true }` or `{ ok: false, reason, applicationCount }` — never throws.
   */
  deleteCompany: () => Promise<DeleteCompanyResult>;
}

export function useCompanyDetail(
  id: string,
  companyRepository: CompanyRepository = neonCompanyRepository,
  applicationRepository: ApplicationRepository = neonApplicationRepository,
): UseCompanyDetail {
  const [company, setCompany] = useState<Company | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [deleting, setDeleting] = useState(false);

  // True once any read has completed; while false the loading skeleton shows.
  const hasLoaded = useRef(false);

  const read = useCallback(async () => {
    try {
      const [loaded, related] = await Promise.all([
        companyRepository.getById(id),
        applicationRepository.getApplicationsByCompany(id),
      ]);
      setCompany(loaded);
      setApplications(related);
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause : new Error(String(cause)));
    } finally {
      if (!hasLoaded.current) {
        hasLoaded.current = true;
        setLoading(false);
      }
    }
  }, [applicationRepository, companyRepository, id]);

  // Fires on mount (the initial read) and silently on every later focus (D2):
  // status changes and deletes made on an application's screen are visible
  // here on return, keeping the counts honest.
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

  const deleteCompany = useCallback(async (): Promise<DeleteCompanyResult> => {
    setDeleting(true);
    try {
      // Typed result, per the repository contract — a blocked delete
      // (has_applications) is returned, not thrown.
      return await companyRepository.delete(id);
    } finally {
      setDeleting(false);
    }
  }, [companyRepository, id]);

  return {
    company,
    applications,
    applicationCount: applications.length,
    interviewCount: applications.filter((a) => a.status === "interview").length,
    loading,
    error,
    refresh,
    deleting,
    deleteCompany,
  };
}
