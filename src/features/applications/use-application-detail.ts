/**
 * Application detail data hook — Stage 7, roadmap Phase 7.3 (plan Group 4).
 *
 * Loads the application, its chronological timeline events, and the company
 * list for the name lookup in one composed read. Status changes go through
 * the repository's atomic `updateStatus` (application status + timeline
 * append in one call — never `update`) and then refetch both records so the
 * sheet's append is visible immediately. `deleteApplication` returns the
 * typed result of the repository delete.
 *
 * One `useFocusEffect` does all fetching: it fires on mount (with the
 * loading skeleton) and silently on every later focus, so revisits reflect
 * status changes and deletes made elsewhere. `refresh()` is the
 * loading-variant of the same fetch (retry).
 */
import { useCallback, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";

import type { ApplicationRepository, CompanyRepository } from "@/repositories/interfaces";
import { neonApplicationRepository, neonCompanyRepository } from "@/repositories/neon";
import type { Application, ApplicationEvent, ApplicationStatus, Company } from "@/types";

export interface UseApplicationDetail {
  /** The application, or null once loaded and not found (not-found branch). */
  application: Application | null;
  /** The application's company, when the application exists and is known. */
  company: Company | null;
  /** Chronological timeline events (ascending `occurredAt`). */
  events: ApplicationEvent[];
  /** True while the initial read (or a retry) is in flight. */
  loading: boolean;
  /** Set when a read fails. */
  error: Error | null;
  /** Re-run the detail read with loading state (retry path). */
  refresh: () => Promise<void>;
  /** True while `updateStatus` is in flight. */
  updatingStatus: boolean;
  /** Atomic status change (repo appends the timeline event); refetches after. */
  updateStatus: (status: ApplicationStatus) => Promise<boolean>;
  /** True while `deleteApplication` is in flight. */
  deleting: boolean;
  /** Deletes the application (timeline events cascade in the mock). */
  deleteApplication: () => Promise<boolean>;
}

export function useApplicationDetail(
  id: string,
  applicationRepository: ApplicationRepository = neonApplicationRepository,
  companyRepository: CompanyRepository = neonCompanyRepository,
): UseApplicationDetail {
  const [application, setApplication] = useState<Application | null>(null);
  const [company, setCompany] = useState<Company | null>(null);
  const [events, setEvents] = useState<ApplicationEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // True once any read has completed; while false the loading skeleton shows.
  const hasLoaded = useRef(false);

  const read = useCallback(async () => {
    try {
      const [loaded, loadedEvents, companies] = await Promise.all([
        applicationRepository.getById(id),
        applicationRepository.getEventsByApplication(id),
        companyRepository.getAll(),
      ]);
      setApplication(loaded);
      setEvents(loadedEvents);
      setCompany(loaded ? (companies.find((c) => c.id === loaded.companyId) ?? null) : null);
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
  // returning to the detail after a status change made elsewhere shows the
  // current records without a loading flash.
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

  const updateStatus = useCallback(
    async (status: ApplicationStatus): Promise<boolean> => {
      setUpdatingStatus(true);
      try {
        // Atomic per the repository contract: status + timeline append in
        // one call — the UI never composes this from `update`.
        const updated = await applicationRepository.updateStatus(id, status);
        if (!updated) return false;
        await read();
        return true;
      } catch {
        return false;
      } finally {
        setUpdatingStatus(false);
      }
    },
    [applicationRepository, id, read],
  );

  const deleteApplication = useCallback(async (): Promise<boolean> => {
    setDeleting(true);
    try {
      return await applicationRepository.delete(id);
    } catch {
      return false;
    } finally {
      setDeleting(false);
    }
  }, [applicationRepository, id]);

  return {
    application,
    company,
    events,
    loading,
    error,
    refresh,
    updatingStatus,
    updateStatus,
    deleting,
    deleteApplication,
  };
}
