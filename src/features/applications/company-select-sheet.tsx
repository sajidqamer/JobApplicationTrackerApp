/**
 * CompanySelectSheet — Stage 7, roadmap Phase 7.2 (plan Group 3, D4).
 *
 * Bottom sheet over the company list: search filter, selectable rows
 * (initials + name; the selected row highlighted), and a "New Company"
 * quick-add section validated by `companyFormSchema` — submit calls
 * `quickAddCompany` and selects the created company.
 */
import { useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Building2, Plus } from "lucide-react-native";

import { companyFormSchema, type CompanyFormValues } from "@/features/companies/schemas";
import { BottomSheet, Button, Logo, SearchInput, TextField } from "@/components/ui";
import { initialsOf } from "@/domain/application";
import { colors, radii, space, typography } from "@/theme";
import type { Company } from "@/types";

type CompanySelectSheetProps = {
  visible: boolean;
  onClose: () => void;
  companies: Company[];
  /** Currently selected company id (row highlight). */
  selectedCompanyId?: string;
  onSelect: (company: Company) => void;
  /** Quick-add; returns the created company (null on failure). */
  onQuickAdd: (input: CompanyFormValues) => Promise<Company | null>;
  quickAddBusy?: boolean;
  /** Quick-add failure message, surfaced by the hook's error state. */
  quickAddError?: string | null;
};

export function CompanySelectSheet({
  visible,
  onClose,
  companies,
  selectedCompanyId,
  onSelect,
  onQuickAdd,
  quickAddBusy = false,
  quickAddError,
}: CompanySelectSheetProps) {
  const [search, setSearch] = useState("");
  const [adding, setAdding] = useState(false);
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CompanyFormValues>({
    resolver: zodResolver(companyFormSchema),
    defaultValues: { name: "", websiteUrl: "", location: "", notes: "" },
  });

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    if (!needle) return companies;
    return companies.filter((company) => company.name.toLowerCase().includes(needle));
  }, [companies, search]);

  const submitQuickAdd = handleSubmit(async (values) => {
    const created = await onQuickAdd(values);
    if (created) {
      reset({ name: "", websiteUrl: "", location: "", notes: "" });
      setAdding(false);
      onSelect(created);
      onClose();
    }
  });

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <Text style={styles.title}>Select company</Text>
      <SearchInput value={search} onChangeText={setSearch} placeholder="Search companies..." />

      {/* Company rows — one press to select and close. */}
      <View style={styles.rows}>
        {filtered.map((company) => {
          const selected = company.id === selectedCompanyId;
          return (
            <Pressable
              key={company.id}
              accessibilityRole="button"
              accessibilityLabel={company.name}
              accessibilityState={{ selected }}
              onPress={() => {
                onSelect(company);
                onClose();
              }}
              style={[styles.row, selected && styles.rowSelected]}
            >
              {/* Phase 9.3: the company's real logo when present. */}
              <View style={styles.logo}>
                {company.logoUrl ? (
                  <Logo source={company.logoUrl} letter={initialsOf(company.name)} size={36} />
                ) : (
                  <Text style={styles.logoText}>{initialsOf(company.name)}</Text>
                )}
              </View>
              <Text style={styles.rowLabel} numberOfLines={1}>
                {company.name}
              </Text>
            </Pressable>
          );
        })}
        {filtered.length === 0 ? (
          <View style={styles.emptyRow}>
            <Building2 size={16} color={colors.text.tertiary} />
            <Text style={styles.emptyText}>
              {search ? "No companies match your search." : "No companies yet — add one below."}
            </Text>
          </View>
        ) : null}
      </View>

      {/* Quick-add section: collapsed behind a button until needed. */}
      {adding ? (
        <View style={styles.quickAdd}>
          <Text style={styles.sectionTitle}>New Company</Text>
          <Controller
            control={control}
            name="name"
            render={({ field, fieldState }) => (
              <TextField
                label="Company name"
                placeholder="e.g. Northwind Analytics"
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                error={errors.name?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="websiteUrl"
            render={({ field, fieldState }) => (
              <TextField
                label="Website (optional)"
                placeholder="https://company.example"
                autoCapitalize="none"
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
          {quickAddError ? <Text style={styles.errorText}>{quickAddError}</Text> : null}
          <View style={styles.quickAddActions}>
            <Button
              variant="secondary"
              label="Cancel"
              onPress={() => {
                reset({ name: "", websiteUrl: "", location: "", notes: "" });
                setAdding(false);
              }}
            />
            <Button
              variant="primary"
              label="Add Company"
              onPress={submitQuickAdd}
              loading={quickAddBusy}
            />
          </View>
        </View>
      ) : (
        <Button
          variant="secondary"
          icon={Plus}
          label="New Company"
          onPress={() => {
            setAdding(true);
          }}
        />
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  title: {
    ...typography.sectionHeading,
    color: colors.text.primary,
    marginBottom: space.md,
  },
  rows: {
    gap: space.xs,
    marginVertical: space.md,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    padding: space.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border.default,
    backgroundColor: colors.surface.default,
  },
  rowSelected: {
    borderColor: colors.primary.default,
    backgroundColor: colors.primary.light,
  },
  logo: {
    width: 36,
    height: 36,
    borderRadius: radii.md,
    backgroundColor: colors.primary.light,
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: {
    ...typography.label,
    color: colors.primary.default,
  },
  rowLabel: {
    ...typography.body,
    color: colors.text.primary,
    flex: 1,
  },
  emptyRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    padding: space.md,
  },
  emptyText: {
    ...typography.caption,
    color: colors.text.tertiary,
    flex: 1,
  },
  quickAdd: {
    gap: space.md,
    marginTop: space.sm,
  },
  sectionTitle: {
    ...typography.label,
    color: colors.text.secondary,
  },
  quickAddActions: {
    flexDirection: "row",
    gap: space.md,
    justifyContent: "flex-end",
  },
  errorText: {
    ...typography.caption,
    color: colors.destructive.text,
  },
});
