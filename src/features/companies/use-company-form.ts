/**
 * Company add/edit form data hook — Stage 7, roadmap Phase 7.6 (plan Group 6).
 *
 * One hook backs both routes: edit mode when `id` is present (loads the
 * company for prefilled `initialValues`), create mode otherwise. Saves go
 * through the same repository (`create` vs `update`); `saving`/`saveError`
 * surface in the form UI (DoD 5).
 */
import { useCallback, useEffect, useState } from "react";

import type { CompanyRepository } from "@/repositories/interfaces";
import { neonCompanyRepository } from "@/repositories/neon";
import type { Company, CreateCompanyInput } from "@/types";

export interface CompanyFormInitialValues {
  name: string;
  websiteUrl: string;
  location: string;
  notes: string;
}

export interface UseCompanyForm {
  /** "create" when no id was passed, "edit" otherwise. */
  mode: "create" | "edit";
  /** Prefill values; null until the edit-mode load completes. */
  initialValues: CompanyFormInitialValues | null;
  /** True while the edit-mode company load is in flight. */
  loading: boolean;
  /** Set when the edit-mode company load fails. */
  loadError: Error | null;
  /** True while `saveCompany` is in flight. */
  saving: boolean;
  /** Set when a save fails (DoD 5). */
  saveError: Error | null;
  /** Create or update per mode; returns true on success. */
  saveCompany: (input: CreateCompanyInput) => Promise<boolean>;
}

/** Normalize an optional record field into a form-string ("" when absent). */
const asFormString = (value: string | undefined): string => value ?? "";

export function useCompanyForm(
  id?: string,
  companyRepository: CompanyRepository = neonCompanyRepository,
): UseCompanyForm {
  const mode: "create" | "edit" = id ? "edit" : "create";

  const [initialValues, setInitialValues] = useState<CompanyFormInitialValues | null>(
    mode === "create" ? { name: "", websiteUrl: "", location: "", notes: "" } : null,
  );
  const [loading, setLoading] = useState(mode === "edit");
  const [loadError, setLoadError] = useState<Error | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<Error | null>(null);

  // Edit-mode prefill read — mount only; setState stays in async callbacks.
  useEffect(() => {
    if (!id) return;
    let active = true;
    companyRepository
      .getById(id)
      .then((company: Company | null) => {
        if (!active) return;
        if (!company) {
          setLoadError(new Error("Company not found"));
        } else {
          setInitialValues({
            name: company.name,
            websiteUrl: asFormString(company.websiteUrl),
            location: asFormString(company.location),
            notes: asFormString(company.notes),
          });
        }
        setLoading(false);
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setLoadError(cause instanceof Error ? cause : new Error(String(cause)));
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, companyRepository]);

  const saveCompany = useCallback(
    async (input: CreateCompanyInput): Promise<boolean> => {
      setSaving(true);
      setSaveError(null);
      try {
        if (mode === "edit" && id) {
          await companyRepository.update(id, input);
        } else {
          await companyRepository.create(input);
        }
        return true;
      } catch (cause) {
        setSaveError(cause instanceof Error ? cause : new Error(String(cause)));
        return false;
      } finally {
        setSaving(false);
      }
    },
    [mode, id, companyRepository],
  );

  return { mode, initialValues, loading, loadError, saving, saveError, saveCompany };
}
