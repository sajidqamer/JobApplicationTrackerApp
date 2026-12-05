/**
 * Edit company — Stage 7, roadmap Phase 7.6 (plan Group 6).
 *
 * Push route reusing the shared `CompanyForm`; waits for the prefilled
 * `initialValues` before rendering (loading branch) and shows a not-found
 * empty state when the id doesn't resolve. On success the list/detail
 * refresh via their focus refetches.
 *
 * Phase 9.3: the form's logo slot previews the loaded company's logo
 * (presigned `logoUrl`) and a newly picked logo uploads through the
 * dedicated logo endpoint after the save succeeds (hook-managed).
 */
import { StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";

import { Building2 } from "lucide-react-native";

import { EmptyState } from "@/components/ui";
import { Screen, ScreenHeader } from "@/components/layout";
import { initialsOf } from "@/domain/application";
import { CompanyForm } from "@/features/companies/company-form";
import type { CompanyFormValues } from "@/features/companies/schemas";
import { useCompanyForm } from "@/features/companies/use-company-form";
import { colors, space, typography } from "@/theme";

export default function EditCompanyScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    initialValues,
    loading,
    loadError,
    saving,
    saveError,
    saveCompany,
    logoSource,
    pickLogo,
  } = useCompanyForm(id);

  const onSubmit = async (values: CompanyFormValues) => {
    // Map to UpdateCompanyInput via the full CreateCompanyInput shape: trim,
    // drop empty optionals ("" → undefined).
    const ok = await saveCompany({
      name: values.name.trim(),
      websiteUrl: values.websiteUrl?.trim() || undefined,
      location: values.location?.trim() || undefined,
      notes: values.notes?.trim() || undefined,
    });
    if (ok) {
      router.back();
    }
  };

  let content: React.ReactNode;
  if (loading) {
    content = <Text style={styles.mutedText}>Loading company...</Text>;
  } else if (loadError || !initialValues) {
    content = (
      <EmptyState
        icon={Building2}
        title="Company not found"
        body="This company may have been deleted."
        actionLabel="Go Back"
        onActionPress={() => router.back()}
      />
    );
  } else {
    content = (
      <>
        {/* Keyed by id so RHF initializes once with the loaded prefill. */}
        <CompanyForm
          key={id}
          defaultValues={initialValues}
          submitting={saving}
          onSubmit={onSubmit}
          submitLabel="Save Changes"
          logoSource={logoSource}
          logoFallbackLetter={initialsOf(initialValues.name)}
          onPickLogo={() => {
            void pickLogo();
          }}
        />
        {saveError ? <Text style={styles.errorText}>{saveError.message}</Text> : null}
      </>
    );
  }

  return (
    <Screen keyboardAvoiding scrollable>
      <ScreenHeader title="Edit Company" />
      <View style={styles.stack}>{content}</View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: space.md,
    marginTop: space.xl,
  },
  mutedText: {
    ...typography.body,
    color: colors.text.secondary,
  },
  errorText: {
    ...typography.caption,
    color: colors.destructive.text,
  },
});
