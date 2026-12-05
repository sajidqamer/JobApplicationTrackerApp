import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Briefcase, Calendar, Inbox, Plus, Send, Trophy } from "lucide-react-native";

import { Screen } from "@/components/layout";
import {
  ApplicationCard,
  Avatar,
  Button,
  EmptyState,
  ErrorState,
  Logo,
  MetricCard,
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
import { firstNameOf, getGreeting } from "@/domain/dashboard";
import { useSession } from "@/features/auth";
import { useProfile } from "@/features/profile";
import { ActivityChart, useDashboardData } from "@/features/dashboard";
import { colors, space, typography } from "@/theme";
import type { Application } from "@/types";

/** Today, for the greeting bucket. */
const NOW = new Date();

/** One application-list row from real records only. */
function RecentApplicationRow({
  application,
  companyName,
  companyLogoUrl,
  dateFormat,
  onPress,
}: {
  application: Application;
  companyName: string;
  companyLogoUrl?: string;
  dateFormat?: string;
  onPress: () => void;
}) {
  return (
    <ApplicationCard
      logo={
        companyLogoUrl ? (
          <Logo source={companyLogoUrl} letter={initialsOf(companyName)} />
        ) : (
          <Text style={styles.logoText}>{initialsOf(companyName)}</Text>
        )
      }
      jobTitle={application.jobTitle}
      company={companyName}
      workType={WORK_TYPE_LABELS[application.workType]}
      employmentType={EMPLOYMENT_TYPE_LABELS[application.employmentType]}
      appliedAt={formatDate(application.appliedAt, dateFormat)}
      salary={formatSalary(
        application.salaryMin,
        application.salaryMax,
        application.salaryCurrency,
      )}
      status={application.status}
      onPress={onPress}
    />
  );
}

/** Home dashboard — Stage 6, roadmap Phase 6.1. */
export default function HomeScreen() {
  const router = useRouter();
  const { session } = useSession();
  // The date format comes from the profile context (the Profile tab's
  // working Date Format setting); the dashboard's own profile read still
  // serves the avatar.
  const { profile: profileForDates } = useProfile();
  const dateFormat = profileForDates?.dateFormat;
  const {
    applications,
    metrics,
    recentApplications,
    profile,
    companiesById,
    loading,
    error,
    refresh,
  } = useDashboardData();

  // D7: greeting bucket from the clock; the first name comes from the
  // real session (Phase 8.3), with the profile fixture as backup while
  // screens still read mock repositories (D1).
  const greeting = getGreeting(NOW);
  // The profile's display name is the source of truth (the Profile tab can
  // edit it); the session name is the fallback while the read resolves.
  const sessionName = profile?.fullName ?? session?.name ?? "";
  const avatarInitials =
    firstNameOf(profile?.fullName ?? sessionName).slice(0, 1) ||
    firstNameOf(sessionName).slice(0, 1);

  const navigateToDetail = (application: Application) =>
    router.push(`/applications/${application.id}`);

  return (
    <Screen scrollable>
      <View style={styles.stack}>
        {/* Header row: greeting + avatar. The decorative bell was removed
          (user request, 2026-12-05): notifications are not part of the
          current scope, so the slot shows only the avatar. */}
        <View style={styles.headerRow}>
          <View style={styles.headerText}>
            <Text style={styles.greeting}>
              {greeting}, {firstNameOf(sessionName) || "there"} 👋
            </Text>
          </View>
          <View style={styles.headerActions}>
            {/* Phase 9.3: the real avatar (presigned URL from the profile
              read the dashboard hook already performs); initials fallback. */}
            <Avatar source={profile?.avatarUrl} initials={avatarInitials} />
          </View>
        </View>

        {error ? (
          <ErrorState
            title="Couldn't load your dashboard"
            body="Something went wrong while reading your applications. Please try again."
            retryLabel="Retry"
            onRetry={() => {
              void refresh();
            }}
          />
        ) : loading ? (
          // Loading state: a live spinner plus skeleton placeholders for the
          // metric grid, the activity chart card, and the recent list while
          // the initial read resolves.
          <View style={styles.stack}>
            <View style={styles.loadingRow}>
              <ActivityIndicator size="small" color={colors.primary.default} />
            </View>
            <View style={styles.metricRow}>
              <Skeleton height={96} rounded={16} style={styles.metricCell} />
              <Skeleton height={96} rounded={16} style={styles.metricCell} />
              <Skeleton height={96} rounded={16} style={styles.metricCell} />
              <Skeleton height={96} rounded={16} style={styles.metricCell} />
            </View>
            <Skeleton height={180} rounded={16} />
            <Skeleton height={20} rounded={8} style={styles.skeletonHeading} />
            <Skeleton height={72} rounded={16} />
            <Skeleton height={72} rounded={16} />
          </View>
        ) : (
          <>
            {/* Metric cards — 2×2 grid per the reference; values always from
              computeDashboardMetrics (never literals). */}
            <View style={styles.metricRow}>
              <MetricCard
                icon={Briefcase}
                value={String(metrics.total)}
                label="Total"
                tint="lavender"
                style={styles.metricCell}
              />
              <MetricCard
                icon={Send}
                value={String(metrics.applied)}
                label="Applied"
                tint="green"
                style={styles.metricCell}
              />
              <MetricCard
                icon={Calendar}
                value={String(metrics.interview)}
                label="Interviews"
                tint="orange"
                style={styles.metricCell}
              />
              <MetricCard
                icon={Trophy}
                value={String(metrics.offer)}
                label="Offers"
                tint="red"
                style={styles.metricCell}
              />
            </View>

            {/* Application activity — per-day bar chart with a 7/30-day toggle. */}
            <ActivityChart applications={applications} />

            {metrics.total === 0 ? (
              <EmptyState
                icon={Inbox}
                title="No applications yet"
                body="Track your first job application to see your dashboard come to life."
                actionLabel="Add Application"
                onActionPress={() => router.push("/applications/add")}
              />
            ) : (
              <>
                {/* Recent applications — most recent N by appliedAt (D4). */}
                <SectionHeading
                  title="Recent Applications"
                  actionLabel="View All"
                  onActionPress={() => router.push("/(tabs)/applications")}
                />
                <View style={styles.stack}>
                  {recentApplications.map((application) => (
                    <RecentApplicationRow
                      key={application.id}
                      application={application}
                      companyName={companiesById[application.companyId]?.name ?? "Unknown company"}
                      companyLogoUrl={companiesById[application.companyId]?.logoUrl}
                      dateFormat={dateFormat}
                      onPress={() => navigateToDetail(application)}
                    />
                  ))}
                </View>
              </>
            )}
          </>
        )}

        {/* Add-application action — the reference's bottom primary bar. */}
        <Button
          variant="primary"
          icon={Plus}
          label="Add Application"
          fullWidth
          onPress={() => router.push("/applications/add")}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: space.xl,
  },
  loadingRow: {
    alignItems: "center",
    paddingVertical: space.xs,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerText: {
    flex: 1,
  },
  greeting: {
    ...typography.displayHeading,
    color: colors.text.primary,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
  },
  metricRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: space.sm,
  },
  // Two cards per row (reference layout): each cell grows to fill half the
  // row minus its share of the gap.
  metricCell: {
    flexGrow: 1,
    flexBasis: "45%",
  },
  logoText: {
    ...typography.label,
    color: colors.primary.default,
  },
  skeletonHeading: {
    width: "40%",
  },
});
