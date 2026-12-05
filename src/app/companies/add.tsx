/**
 * Add company — Stage 7, roadmap Phase 7.6 (plan Group 6).
 *
 * Modal form reusing the shared `CompanyForm`; the BackButton in
 * `ScreenHeader` dismisses the modal. On success the list refreshes via
 * its focus refetch.
 *
 * Phase 9.3: the logo picked in the form uploads through the dedicated
 * logo endpoint after the create succeeds (hook-managed; a failed logo
 * upload keeps the screen open for a duplicate-free retry).
 */
import { StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";

import { Screen, ScreenHeader } from "@/components/layout";
import { CompanyForm } from "@/features/companies/company-form";
import type { CompanyFormValues } from "@/features/companies/schemas";
import { useCompanyForm } from "@/features/companies/use-company-form";
import { colors, space, typography } from "@/theme";

export default function AddCompanyScreen() {
  const router = useRouter();
  const { saving, saveError, saveCompany, logoSource, pickLogo } = useCompanyForm();

  const onSubmit = async (values: CompanyFormValues) => {
    // Map to CreateCompanyInput: trim, drop empty optionals ("" → undefined).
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

  return (
    <Screen keyboardAvoiding scrollable>
      <ScreenHeader title="Add Company" />
      <View style={styles.stack}>
        <CompanyForm
          defaultValues={{ name: "", websiteUrl: "", location: "", notes: "", logoUrl: "" }}
          submitting={saving}
          onSubmit={onSubmit}
          submitLabel="Add Company"
          logoSource={logoSource}
          onPickLogo={() => {
            void pickLogo();
          }}
        />
        {saveError ? <Text style={styles.errorText}>{saveError.message}</Text> : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: space.md,
    marginTop: space.xl,
  },
  errorText: {
    ...typography.caption,
    color: colors.destructive.text,
  },
});
