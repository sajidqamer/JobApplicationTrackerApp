/**
 * Shared company form — Stage 7, roadmap Phase 7.6 (plan Group 6).
 *
 * One presentational implementation used by both the add and edit routes
 * (7.6 "edit reuses the form"). Validation comes from `companyFormSchema`
 * (D3); the caller supplies prefill values, the busy flag and the submit
 * label, and renders any save error itself.
 *
 * Logo slot (Phase 9.3, plan Group 7): a preview plus a "Choose Logo"
 * button wired to the caller's `onPickLogo` — the picked image uploads on
 * save through the dedicated logo endpoint (the hook handles that; the
 * logo is not a form field). The slot stacks vertically so the button sits
 * flush-left with the other form elements (user request, 2026-12-05).
 */
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { StyleSheet, View } from "react-native";

import { Button, Logo, MultilineInput, TextField } from "@/components/ui";
import { companyFormSchema, type CompanyFormValues } from "@/features/companies/schemas";
import type { CompanyFormInitialValues } from "@/features/companies/use-company-form";
import { space } from "@/theme";

export interface CompanyFormProps {
  defaultValues: CompanyFormInitialValues;
  submitting: boolean;
  onSubmit: (values: CompanyFormValues) => void;
  submitLabel: string;
  /** Logo preview source (picked image, else the loaded company's logo). */
  logoSource?: string;
  /** Called when the user taps "Choose Logo". */
  onPickLogo?: () => void;
  /** Letter-mark fallback (edit mode's loaded company name). */
  logoFallbackLetter?: string;
}

export function CompanyForm({
  defaultValues,
  submitting,
  onSubmit,
  submitLabel,
  logoSource,
  onPickLogo,
  logoFallbackLetter,
}: CompanyFormProps) {
  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<CompanyFormValues>({
    resolver: zodResolver(companyFormSchema),
    defaultValues,
  });

  return (
    <View style={styles.stack}>
      {onPickLogo ? (
        <View style={styles.logoStack}>
          {/* Preview only when there is an image to show — in create mode
            with nothing picked yet, the button sits flush at the top of the
            form instead of under an empty placeholder box (user request). */}
          {logoSource ? <Logo source={logoSource} letter={logoFallbackLetter} size={64} /> : null}
          <Button variant="outline" label="Choose Logo" onPress={onPickLogo} />
        </View>
      ) : null}
      <Controller
        control={control}
        name="name"
        render={({ field, fieldState }) => (
          <TextField
            label="Company Name"
            placeholder="e.g. Acme Corp"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="websiteUrl"
        render={({ field, fieldState }) => (
          <TextField
            label="Website (optional)"
            placeholder="https://..."
            autoCapitalize="none"
            keyboardType="url"
            value={field.value ?? ""}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="location"
        render={({ field }) => (
          <TextField
            label="Location (optional)"
            placeholder="e.g. Berlin or Remote"
            value={field.value ?? ""}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
          />
        )}
      />

      <Controller
        control={control}
        name="notes"
        render={({ field }) => (
          <MultilineInput
            label="Notes (optional)"
            placeholder="Anything worth remembering about this company..."
            value={field.value ?? ""}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
          />
        )}
      />

      <Button
        variant="primary"
        fullWidth
        label={submitLabel}
        onPress={handleSubmit(onSubmit)}
        loading={submitting || isSubmitting}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: space.lg,
  },
  logoStack: {
    gap: space.xs,
  },
});
