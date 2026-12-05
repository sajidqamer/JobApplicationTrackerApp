/**
 * Company add/edit form data hook — Stage 7, roadmap Phase 7.6 (plan Group 6;
 * Phase 9.3 logo integration, plan Group 7).
 *
 * One hook backs both routes: edit mode when `id` is present (loads the
 * company for prefilled `initialValues`), create mode otherwise. Saves go
 * through the same repository (`create` vs `update`); `saving`/`saveError`
 * surface in the form UI (DoD 5).
 *
 * Logo (Phase 9.3, D2): the company interfaces gain no upload methods —
 * `pickLogo` stages the picked image client-side and `saveCompany` uploads
 * it through the dedicated `/companies/:id/logo` endpoint after the
 * create/update succeeds (the server derives the key from the session,
 * never the client). Create is retry-safe: if the logo upload fails after
 * the company row was created, the retry path updates that row instead of
 * inserting a duplicate.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import * as ImagePicker from "expo-image-picker";

import type { CompanyRepository } from "@/repositories/interfaces";
import { neonCompanyRepository } from "@/repositories/neon";
import type { Company, CreateCompanyInput } from "@/types";
import { uploadCompanyLogo, type PickedImage } from "@/lib/api/storage";

export interface CompanyFormInitialValues {
  name: string;
  websiteUrl: string;
  location: string;
  notes: string;
  /** The loaded company's presigned logo (edit mode); "" when it has none. */
  logoUrl: string;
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
  /** URI to display in the form's logo slot (pick, else the loaded logo). */
  logoSource: string;
  /** Launch the image picker and stage the picked logo. */
  pickLogo: () => Promise<void>;
}

/** Normalize an optional record field into a form-string ("" when absent). */
const asFormString = (value: string | undefined): string => value ?? "";

export function useCompanyForm(
  id?: string,
  companyRepository: CompanyRepository = neonCompanyRepository,
): UseCompanyForm {
  const mode: "create" | "edit" = id ? "edit" : "create";

  const [initialValues, setInitialValues] = useState<CompanyFormInitialValues | null>(
    mode === "create" ? { name: "", websiteUrl: "", location: "", notes: "", logoUrl: "" } : null,
  );
  const [loading, setLoading] = useState(mode === "edit");
  const [loadError, setLoadError] = useState<Error | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<Error | null>(null);
  const [pickedLogo, setPickedLogo] = useState<PickedImage | null>(null);
  // The loaded company's presigned logo (edit mode display prefill).
  const [loadedLogoUrl, setLoadedLogoUrl] = useState("");
  // Set when create succeeded but the logo upload failed: the retry path
  // must update that row rather than insert a duplicate.
  const createdCompany = useRef<Company | null>(null);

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
          setLoadedLogoUrl(company.logoUrl ?? "");
          setInitialValues({
            name: company.name,
            websiteUrl: asFormString(company.websiteUrl),
            location: asFormString(company.location),
            notes: asFormString(company.notes),
            logoUrl: company.logoUrl ?? "",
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

  const pickLogo = useCallback(async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return;
    const pick = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
      base64: true,
      exif: false,
    });
    if (pick.canceled || pick.assets.length === 0) return;
    const [asset] = pick.assets;
    if (!asset.base64) return;
    // The picker re-encodes edited picks as JPEG/PNG; default the mime type
    // when the platform omits it (the server validates the final say).
    setPickedLogo({ base64: asset.base64, mimeType: asset.mimeType ?? "image/jpeg" });
  }, []);

  const saveCompany = useCallback(
    async (input: CreateCompanyInput): Promise<boolean> => {
      setSaving(true);
      setSaveError(null);
      try {
        let saved: Company | null;
        if (createdCompany.current) {
          // Retry after a successful create whose logo upload failed.
          saved = await companyRepository.update(createdCompany.current.id, input);
        } else if (mode === "edit" && id) {
          saved = await companyRepository.update(id, input);
        } else {
          saved = await companyRepository.create(input);
        }
        if (!saved) {
          setSaveError(new Error("Company not found"));
          return false;
        }
        if (pickedLogo) {
          try {
            await uploadCompanyLogo(saved.id, pickedLogo);
          } catch (cause) {
            // The company itself is saved; surface the logo failure and keep
            // the created row for the retry path (no duplicate on re-tap).
            createdCompany.current = saved;
            setPickedLogo(null);
            setSaveError(
              cause instanceof Error
                ? cause
                : new Error("The company was saved, but the logo upload failed."),
            );
            return false;
          }
        }
        createdCompany.current = null;
        return true;
      } catch (cause) {
        setSaveError(cause instanceof Error ? cause : new Error(String(cause)));
        return false;
      } finally {
        setSaving(false);
      }
    },
    [mode, id, companyRepository, pickedLogo],
  );

  return {
    mode,
    initialValues,
    loading,
    loadError,
    saving,
    saveError,
    saveCompany,
    // Preview: the picked image as a data URI (RN Image renders it), else
    // the loaded company's presigned logo.
    logoSource: pickedLogo
      ? `data:${pickedLogo.mimeType};base64,${pickedLogo.base64}`
      : loadedLogoUrl,
    pickLogo,
  };
}
