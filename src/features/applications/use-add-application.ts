/**
 * Add-application data hook — Stage 7, roadmap Phase 7.2 (plan Group 3).
 *
 * Loads the company list for the company select sheet, creates
 * applications through the repository, and supports the mid-form company
 * quick-add (create → re-read → return the created company so the form
 * can select it).
 */
import { useCallback, useEffect, useState } from "react";

import type { ApplicationRepository, CompanyRepository } from "@/repositories/interfaces";
import { neonApplicationRepository, neonCompanyRepository } from "@/repositories/neon";
import type { Company, CreateApplicationInput } from "@/types";

export interface UseAddApplication {
  /** All companies, for the select sheet (re-read after each quick-add). */
  companies: Company[];
  companiesLoading: boolean;
  /** True while `createApplication` is in flight. */
  creating: boolean;
  /** Set when a create fails (DoD 5: failures surface via error state). */
  createError: Error | null;
  createApplication: (input: CreateApplicationInput) => Promise<boolean>;
  /** Creates a company mid-form, refreshes the list, returns the record. */
  quickAddCompany: (input: {
    name: string;
    websiteUrl?: string;
    location?: string;
    notes?: string;
  }) => Promise<Company | null>;
}

export function useAddApplication(
  applicationRepository: ApplicationRepository = neonApplicationRepository,
  companyRepository: CompanyRepository = neonCompanyRepository,
): UseAddApplication {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [companiesLoading, setCompaniesLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<Error | null>(null);

  // Initial read — setState only in async callbacks (same pattern as the
  // dashboard hook), never synchronously in the effect body.
  useEffect(() => {
    let active = true;
    companyRepository
      .getAll()
      .then((loaded) => {
        if (!active) return;
        setCompanies(loaded);
        setCompaniesLoading(false);
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setCreateError(cause instanceof Error ? cause : new Error(String(cause)));
        setCompaniesLoading(false);
      });
    return () => {
      active = false;
    };
  }, [companyRepository]);

  const createApplication = useCallback(
    async (input: CreateApplicationInput): Promise<boolean> => {
      setCreating(true);
      setCreateError(null);
      try {
        await applicationRepository.create(input);
        return true;
      } catch (cause) {
        setCreateError(cause instanceof Error ? cause : new Error(String(cause)));
        return false;
      } finally {
        setCreating(false);
      }
    },
    [applicationRepository],
  );

  const quickAddCompany = useCallback(
    async (input: {
      name: string;
      websiteUrl?: string;
      location?: string;
      notes?: string;
    }): Promise<Company | null> => {
      setCreating(true);
      setCreateError(null);
      try {
        const created = await companyRepository.create(input);
        setCompanies(await companyRepository.getAll());
        return created;
      } catch (cause) {
        setCreateError(cause instanceof Error ? cause : new Error(String(cause)));
        return null;
      } finally {
        setCreating(false);
      }
    },
    [companyRepository],
  );

  return { companies, companiesLoading, creating, createError, createApplication, quickAddCompany };
}
