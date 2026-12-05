/**
 * Add application — Stage 7, roadmap Phase 7.2 (plan Group 3).
 *
 * Modal form (RHF + Zod): job title, company select (with mid-form
 * quick-add), location, work/employment type radios, job URL, application
 * date via the native date dialog, status, notes. Submit maps form values
 * → `CreateApplicationInput` → `createApplication` → back; the list picks
 * the record up via its focus refetch.
 */
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";

import { Screen, ScreenHeader } from "@/components/layout";
import {
  BottomSheet,
  Button,
  DateInput,
  MultilineInput,
  RadioSelector,
  SelectInput,
  TextField,
  type RadioOption,
} from "@/components/ui";
import { EMPLOYMENT_TYPE_LABELS, WORK_TYPE_LABELS, formatDate } from "@/domain/application";
import {
  addApplicationSchema,
  type AddApplicationFormValues,
} from "@/features/applications/schemas";
import { useAddApplication } from "@/features/applications/use-add-application";
import { DatePickerSheet } from "@/features/applications/date-picker-sheet";
import { CompanySelectSheet } from "@/features/applications/company-select-sheet";
import { useProfile } from "@/features/profile";
import { colors, space, typography } from "@/theme";
import type { ApplicationStatus, Company } from "@/types";

const WORK_TYPE_OPTIONS: RadioOption<string>[] = Object.entries(WORK_TYPE_LABELS).map(
  ([value, label]) => ({ value, label }),
);

const EMPLOYMENT_TYPE_OPTIONS: RadioOption<string>[] = Object.entries(EMPLOYMENT_TYPE_LABELS).map(
  ([value, label]) => ({ value, label }),
);

const STATUS_OPTIONS: RadioOption<string>[] = [
  { value: "applied", label: "Applied" },
  { value: "interview", label: "Interview" },
  { value: "offer", label: "Offer" },
  { value: "rejected", label: "Rejected" },
];

/** Today's ISO date, for the `appliedAt` default (plan D7). */
const todayIso = () => new Date().toISOString();

export default function AddApplicationScreen() {
  const router = useRouter();
  const { profile } = useProfile();
  const { companies, companiesLoading, creating, createError, createApplication, quickAddCompany } =
    useAddApplication();

  const [companySheetOpen, setCompanySheetOpen] = useState(false);
  const [dateSheetOpen, setDateSheetOpen] = useState(false);
  const [statusSheetOpen, setStatusSheetOpen] = useState(false);

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<AddApplicationFormValues>({
    resolver: zodResolver(addApplicationSchema),
    defaultValues: {
      jobTitle: "",
      companyId: "",
      location: "",
      workType: "remote",
      employmentType: "full_time",
      jobUrl: "",
      appliedAt: todayIso(),
      // The Profile tab's Default Status preference preselects this
      // (Stage 9 UI pass); "applied" while the profile read is in flight.
      status: profile?.defaultStatus ?? "applied",
      salaryMin: "",
      salaryMax: "",
      salaryCurrency: "",
      notes: "",
    },
  });

  const companyId = useWatch({ control, name: "companyId" });
  const appliedAt = useWatch({ control, name: "appliedAt" });
  const status = useWatch({ control, name: "status" });
  const selectedCompanyId = companyId;
  const selectedCompany = companies.find((company) => company.id === selectedCompanyId);

  const onSubmit = handleSubmit(async (values) => {
    // Map to CreateApplicationInput: trim, drop empty optionals (the
    // domain model's optional fields are `undefined`, not "").
    const ok = await createApplication({
      jobTitle: values.jobTitle.trim(),
      companyId: values.companyId,
      location: values.location?.trim() || undefined,
      workType: values.workType,
      employmentType: values.employmentType,
      jobUrl: values.jobUrl?.trim() || undefined,
      appliedAt: new Date(values.appliedAt).toISOString(),
      status: values.status,
      salaryMin: values.salaryMin ? Number(values.salaryMin) : undefined,
      salaryMax: values.salaryMax ? Number(values.salaryMax) : undefined,
      salaryCurrency: values.salaryCurrency?.trim() || undefined,
      notes: values.notes?.trim() || undefined,
    });
    if (ok) {
      router.back();
    }
  });

  return (
    <Screen keyboardAvoiding scrollable>
      <ScreenHeader title="Add Application" />
      <View style={styles.stack}>
        <Controller
          control={control}
          name="jobTitle"
          render={({ field, fieldState }) => (
            <TextField
              label="Job Title"
              placeholder="e.g. Senior React Native Engineer"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
            />
          )}
        />

        {/* Company select — display-only row; error text rendered manually
          (SelectInput has no error prop, plan Group 3 note). */}
        <View style={styles.gap}>
          <SelectInput
            label="Company"
            value={selectedCompany?.name}
            placeholder={companiesLoading ? "Loading companies..." : "Select"}
            onPress={() => {
              setCompanySheetOpen(true);
            }}
          />
          {errors.companyId ? (
            <Text style={styles.errorText}>{errors.companyId.message}</Text>
          ) : null}
        </View>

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
          name="workType"
          render={({ field }) => (
            <View style={styles.gap}>
              <Text style={styles.fieldLabel}>Work Type</Text>
              <RadioSelector
                options={WORK_TYPE_OPTIONS}
                value={field.value}
                onChange={(value) => {
                  setValue("workType", value as AddApplicationFormValues["workType"], {
                    shouldValidate: true,
                  });
                }}
              />
            </View>
          )}
        />

        <Controller
          control={control}
          name="employmentType"
          render={({ field }) => (
            <View style={styles.gap}>
              <Text style={styles.fieldLabel}>Employment Type</Text>
              <RadioSelector
                options={EMPLOYMENT_TYPE_OPTIONS}
                value={field.value}
                onChange={(value) => {
                  setValue("employmentType", value as AddApplicationFormValues["employmentType"], {
                    shouldValidate: true,
                  });
                }}
              />
            </View>
          )}
        />

        <Controller
          control={control}
          name="jobUrl"
          render={({ field, fieldState }) => (
            <TextField
              label="Job Posting URL (optional)"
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

        {/* Salary capture (user request, 2026-12-05): optional min/max +
          currency, mirrored against the table's CHECK by the schema. */}
        <Controller
          control={control}
          name="salaryMin"
          render={({ field, fieldState }) => (
            <TextField
              label="Salary Min (optional)"
              placeholder="e.g. 85000"
              keyboardType="numeric"
              value={field.value ?? ""}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="salaryMax"
          render={({ field, fieldState }) => (
            <TextField
              label="Salary Max (optional)"
              placeholder="e.g. 110000"
              keyboardType="numeric"
              value={field.value ?? ""}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="salaryCurrency"
          render={({ field }) => (
            <TextField
              label="Currency (optional)"
              placeholder="e.g. PKR"
              autoCapitalize="characters"
              value={field.value ?? ""}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
            />
          )}
        />

        {/* Application date — opens the native date dialog (probe-verified). */}
        <View style={styles.gap}>
          <DateInput
            label="Application Date"
            value={appliedAt ? formatDate(appliedAt, profile?.dateFormat) : undefined}
            onPress={() => {
              setDateSheetOpen(true);
            }}
          />
          {errors.appliedAt ? (
            <Text style={styles.errorText}>{errors.appliedAt.message}</Text>
          ) : null}
        </View>

        {/* Status — display-only row opening a small sheet with radios. */}
        <View style={styles.gap}>
          <SelectInput
            label="Status"
            value={STATUS_OPTIONS.find((option) => option.value === status)?.label}
            onPress={() => {
              setStatusSheetOpen(true);
            }}
          />
          {errors.status ? <Text style={styles.errorText}>{errors.status.message}</Text> : null}
        </View>

        <Controller
          control={control}
          name="notes"
          render={({ field }) => (
            <MultilineInput
              label="Notes (optional)"
              placeholder="Anything worth remembering about this application..."
              value={field.value ?? ""}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
            />
          )}
        />

        {createError ? <Text style={styles.errorText}>{createError.message}</Text> : null}

        <Button
          variant="primary"
          fullWidth
          label="Add Application"
          onPress={onSubmit}
          loading={isSubmitting || creating}
        />
      </View>

      <CompanySelectSheet
        visible={companySheetOpen}
        onClose={() => {
          setCompanySheetOpen(false);
        }}
        companies={companies}
        selectedCompanyId={selectedCompanyId}
        onSelect={(company: Company) => {
          setValue("companyId", company.id, { shouldValidate: true });
        }}
        onQuickAdd={quickAddCompany}
        quickAddBusy={creating}
        quickAddError={createError?.message ?? null}
      />

      <DatePickerSheet
        visible={dateSheetOpen}
        onClose={() => {
          setDateSheetOpen(false);
        }}
        value={appliedAt ? new Date(appliedAt) : new Date()}
        onChange={(iso) => {
          setValue("appliedAt", iso, { shouldValidate: true });
        }}
      />

      {/* Status sheet: radios — selecting closes the sheet. */}
      <BottomSheet
        visible={statusSheetOpen}
        onClose={() => {
          setStatusSheetOpen(false);
        }}
      >
        <Text style={styles.sheetTitle}>Status</Text>
        <RadioSelector
          options={STATUS_OPTIONS}
          value={status}
          onChange={(value) => {
            setValue("status", value as ApplicationStatus, { shouldValidate: true });
            setStatusSheetOpen(false);
          }}
        />
      </BottomSheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: space.lg,
    marginTop: space.xl,
  },
  gap: {
    gap: space.xs,
  },
  fieldLabel: {
    ...typography.label,
    color: colors.text.secondary,
  },
  sheetTitle: {
    ...typography.sectionHeading,
    color: colors.text.primary,
    marginBottom: space.md,
  },
  errorText: {
    ...typography.caption,
    color: colors.destructive.text,
  },
});
