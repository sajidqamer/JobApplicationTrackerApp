/**
 * Company detail — Stage 7, roadmap Phase 7.7 (+ safe delete, plan Group 7).
 *
 * Header composes `ScreenHeader` with trailing edit and destructive icons
 * (`ScreenHeader` itself is not extended, per plan Group 4). Body: initials
 * logo, website/location rows, derived stat tiles (application + interview
 * counts, plan D7), the About section, and the related applications list.
 *
 * Delete goes through `ConfirmationDialog` → the hook's typed
 * `DeleteCompanyResult`: `{ ok: true }` navigates back; a blocked
 * `has_applications` result renders a non-destructive inline notice with
 * the count and keeps the company — the result is rendered, never caught.
 */
import { useState } from "react";
import { ActivityIndicator, Linking, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  Briefcase,
  Calendar,
  Globe,
  MapPin,
  Pencil,
  Trash2,
  type LucideIcon,
} from "lucide-react-native";

import { Screen, ScreenHeader } from "@/components/layout";
import {
  ApplicationCard,
  Button,
  Card,
  ConfirmationDialog,
  EmptyState,
  ErrorState,
  Icon,
  Logo,
  SectionHeading,
  Skeleton,
} from "@/components/ui";
import {
  EMPLOYMENT_TYPE_LABELS,
  WORK_TYPE_LABELS,
  formatDate,
  formatSalary,
  initialsOf,
} from "@/domain/application";
import { useCompanyDetail } from "@/features/companies/use-company-detail";
import { useProfile } from "@/features/profile";
import { colors, space, typography } from "@/theme";

export default function CompanyDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    company,
    applications,
    applicationCount,
    interviewCount,
    loading,
    error,
    refresh,
    deleting,
    deleteCompany,
  } = useCompanyDetail(id);
  const { profile } = useProfile();

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  // The typed blocked-delete result, rendered inline when a delete is refused.
  const [blockedNotice, setBlockedNotice] = useState<string | null>(null);

  if (error) {
    return (
      <Screen>
        <ScreenHeader title="Company" />
        <ErrorState
          title="Couldn't load this company"
          body="Something went wrong while reading the record. Please try again."
          retryLabel="Retry"
          onRetry={() => {
            void refresh();
          }}
        />
      </Screen>
    );
  }

  if (loading) {
    return (
      <Screen>
        <ScreenHeader title="Company" />
        <View style={styles.stack}>
          <View style={styles.loadingRow}>
            <ActivityIndicator size="small" color={colors.primary.default} />
          </View>
          <Skeleton height={72} rounded={16} />
          <Skeleton height={90} rounded={16} />
          <Skeleton height={20} rounded={8} style={styles.skeletonHeading} />
          <Skeleton height={140} rounded={16} />
        </View>
      </Screen>
    );
  }

  if (!company) {
    return (
      <Screen>
        <ScreenHeader title="Company" />
        <EmptyState
          icon={Globe}
          title="Company not found"
          body="This company may have been deleted."
          actionLabel="Back to Companies"
          onActionPress={() => router.back()}
        />
      </Screen>
    );
  }

  const confirmDelete = async () => {
    // The dialog stays open with a spinning confirm until the delete
    // resolves — it never closes on a maybe-incomplete network action.
    try {
      const result = await deleteCompany();
      setDeleteDialogOpen(false);
      if (result.ok) {
        router.back(); // the list refreshes on focus
        return;
      }
      // Blocked delete (typed result, per the repository contract): keep the
      // company and render the reason inline — never an error treatment.
      setBlockedNotice(
        result.reason === "has_applications"
          ? `This company has ${result.applicationCount} ${
              result.applicationCount === 1 ? "application" : "applications"
            }. Delete or move them first.`
          : "This company can't be deleted right now.",
      );
    } catch {
      // Network-level failure (the typed blocked result is returned, never
      // thrown): keep the company, tell the user, leave the dialog closed.
      setDeleteDialogOpen(false);
      setBlockedNotice("Couldn't delete the company. Check your connection and try again.");
    }
  };

  return (
    <Screen scrollable>
      {/* Header row: back + name, trailing edit + destructive icons. */}
      <View style={styles.headerRow}>
        {/* flex: 1 wrapper bounds ScreenHeader's row so its flex title
          truncates instead of pushing the icons off-screen. */}
        <View style={styles.headerTitle}>
          <ScreenHeader title={company.name} />
        </View>
        <Button
          variant="iconGhost"
          icon={Pencil}
          onPress={() => {
            setBlockedNotice(null);
            router.push(`/companies/edit/${company.id}`);
          }}
        />
        <Button
          variant="iconGhost"
          icon={Trash2}
          iconColor={colors.destructive.default}
          onPress={() => {
            setDeleteDialogOpen(true);
          }}
        />
      </View>

      <View style={styles.stack}>
        {/* Title block — Phase 9.3: real logo when present, letter-mark fallback. */}
        <View style={styles.titleBlock}>
          <Logo source={company.logoUrl} letter={initialsOf(company.name)} size={52} />
          <View style={styles.titleText}>
            <Text style={styles.companyName}>{company.name}</Text>
            {company.location ? (
              <View style={styles.locationRow}>
                <Icon icon={MapPin} size="sm" color={colors.text.tertiary} />
                <Text style={styles.location}>{company.location}</Text>
              </View>
            ) : null}
          </View>
        </View>

        {/* Website link */}
        {company.websiteUrl ? (
          <Card>
            <Text
              accessibilityRole="link"
              accessibilityLabel="Company website"
              onPress={() => {
                void Linking.openURL(company.websiteUrl as string);
              }}
              style={styles.websiteLink}
              numberOfLines={1}
            >
              {company.websiteUrl}
            </Text>
          </Card>
        ) : null}

        {/* Stats row — derived from the related list (plan D7). */}
        <View style={styles.statsRow}>
          <Card style={styles.statCard}>
            <StatTile icon={Briefcase} value={String(applicationCount)} label="Applications" />
          </Card>
          <Card style={styles.statCard}>
            <StatTile icon={Calendar} value={String(interviewCount)} label="Interviews" />
          </Card>
        </View>

        {/* About */}
        {company.notes ? (
          <View style={styles.gap}>
            <SectionHeading title="About" />
            <Card>
              <Text style={styles.notes}>{company.notes}</Text>
            </Card>
          </View>
        ) : null}

        {/* Blocked-delete notice — non-destructive, company remains. */}
        {blockedNotice ? (
          <Card>
            <Text style={styles.blockedNotice}>{blockedNotice}</Text>
          </Card>
        ) : null}

        {/* Related applications */}
        <View style={styles.gap}>
          <SectionHeading title="Applications" />
          {applications.length === 0 ? (
            <EmptyState
              icon={Briefcase}
              title="No applications yet"
              body="Track an application with this company."
              actionLabel="Add Application"
              onActionPress={() => router.push("/applications/add")}
            />
          ) : (
            <View style={styles.gap}>
              {applications.map((application) => (
                <ApplicationCard
                  key={application.id}
                  logo={<Text style={styles.logoText}>{initialsOf(company.name)}</Text>}
                  jobTitle={application.jobTitle}
                  company={company.name}
                  workType={WORK_TYPE_LABELS[application.workType]}
                  employmentType={EMPLOYMENT_TYPE_LABELS[application.employmentType]}
                  appliedAt={formatDate(application.appliedAt, profile?.dateFormat)}
                  salary={formatSalary(
                    application.salaryMin,
                    application.salaryMax,
                    application.salaryCurrency,
                  )}
                  status={application.status}
                  onPress={() => router.push(`/applications/${application.id}`)}
                />
              ))}
            </View>
          )}
        </View>
      </View>

      {/* Delete: confirmed; a blocked result renders the inline notice above. */}
      <ConfirmationDialog
        visible={deleteDialogOpen}
        title="Delete Company"
        message="This permanently removes the company. Companies with applications cannot be deleted."
        confirmLabel="Delete"
        busy={deleting}
        onCancel={() => {
          if (!deleting) {
            setDeleteDialogOpen(false);
          }
        }}
        onConfirm={() => {
          if (!deleting) {
            void confirmDelete();
          }
        }}
      />
    </Screen>
  );
}

function StatTile({ icon, value, label }: { icon: LucideIcon; value: string; label: string }) {
  return (
    <View style={styles.statTile}>
      <Icon icon={icon} size="sm" color={colors.primary.default} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
  },
  headerTitle: {
    flex: 1,
  },
  stack: {
    gap: space.lg,
    marginTop: space.xl,
  },
  titleBlock: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
  },
  titleText: {
    flex: 1,
    gap: space.xs,
  },
  companyName: {
    ...typography.sectionHeading,
    color: colors.text.primary,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.xs,
  },
  location: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  websiteLink: {
    ...typography.body,
    color: colors.primary.default,
  },
  statsRow: {
    flexDirection: "row",
    gap: space.sm,
  },
  statCard: {
    flex: 1,
  },
  statTile: {
    gap: space.xs,
    alignItems: "flex-start",
  },
  statValue: {
    ...typography.pageTitle,
    color: colors.text.primary,
  },
  statLabel: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  notes: {
    ...typography.body,
    color: colors.text.primary,
  },
  blockedNotice: {
    ...typography.body,
    color: colors.text.primary,
  },
  logoText: {
    ...typography.label,
    color: colors.primary.default,
  },
  skeletonHeading: {
    width: "40%",
  },
  loadingRow: {
    alignItems: "center",
    paddingVertical: space.xs,
  },
  gap: {
    gap: space.sm,
  },
});
