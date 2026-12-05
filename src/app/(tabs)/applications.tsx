import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Inbox, Plus, SearchX } from "lucide-react-native";

import { Screen, ScreenTitleHeader } from "@/components/layout";
import {
  ApplicationCard,
  EmptyState,
  ErrorState,
  FilterChips,
  Logo,
  SearchInput,
  Skeleton,
} from "@/components/ui";
import {
  EMPLOYMENT_TYPE_LABELS,
  SORT_ORDER_OPTIONS,
  STATUS_FILTER_OPTIONS,
  WORK_TYPE_LABELS,
  formatDate,
  formatSalary,
  initialsOf,
} from "@/domain/application";
import { useApplicationsList } from "@/features/applications";
import { useProfile } from "@/features/profile";
import { colors, space, typography } from "@/theme";
import type { Application, ApplicationSortOrder, ApplicationStatusFilter } from "@/types";

/** One list row: card fed from records + the company lookup. */
function ApplicationRow({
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

/** Applications list — Stage 7, roadmap Phase 7.1 (plan Group 2). */
export default function ApplicationsScreen() {
  const router = useRouter();
  const { profile } = useProfile();
  const dateFormat = profile?.dateFormat;
  const {
    applications,
    totalCount,
    companiesById,
    search,
    setSearch,
    status,
    setStatus,
    sort,
    setSort,
    loading,
    error,
    refresh,
    emptyVariant,
  } = useApplicationsList();

  const navigateToDetail = (application: Application) =>
    router.push(`/applications/${application.id}`);

  return (
    <Screen scrollable>
      <View style={styles.stack}>
        <ScreenTitleHeader
          title="Applications"
          subtitle="Track every application in one place."
          actionIcon={Plus}
          onActionPress={() => router.push("/applications/add")}
        />

        {/* List controls: search, status chips, sort chips. */}
        <SearchInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search jobs or companies..."
        />
        <FilterChips
          options={STATUS_FILTER_OPTIONS}
          value={status}
          onChange={(value) => setStatus(value as ApplicationStatusFilter)}
        />
        <FilterChips
          options={SORT_ORDER_OPTIONS}
          value={sort}
          onChange={(value) => setSort(value as ApplicationSortOrder)}
        />

        {error ? (
          <ErrorState
            title="Couldn't load your applications"
            body="Something went wrong while reading your applications. Please try again."
            retryLabel="Retry"
            onRetry={() => {
              void refresh();
            }}
          />
        ) : loading ? (
          // Loading state: a live spinner plus list-shaped skeletons matching
          // the card rhythm (the skeleton blocks alone read as inert on a
          // slow network).
          <View style={styles.stack}>
            <View style={styles.loadingRow}>
              <ActivityIndicator size="small" color={colors.primary.default} />
            </View>
            <Skeleton height={112} rounded={16} />
            <Skeleton height={112} rounded={16} />
            <Skeleton height={112} rounded={16} />
          </View>
        ) : applications.length === 0 ? (
          emptyVariant === "no_applications" ? (
            // Phase 7.4: nothing tracked at all — onboarding CTA.
            <EmptyState
              icon={Inbox}
              title="No applications yet"
              body="Track your first job application to get started."
              actionLabel="Add Application"
              onActionPress={() => router.push("/applications/add")}
            />
          ) : (
            // Phase 7.4: filters/search matched nothing — no CTA.
            <EmptyState
              icon={SearchX}
              title="No results found"
              body={`No applications match your search${status === "all" ? "" : " and filter"}. Try different keywords or clear the filters.`}
            />
          )
        ) : (
          <View style={styles.stack}>
            <Text style={styles.count}>
              {applications.length} of {totalCount}{" "}
              {totalCount === 1 ? "application" : "applications"}
            </Text>
            {applications.map((application) => (
              <ApplicationRow
                key={application.id}
                application={application}
                // companyId → name/logo via repository-read companies (never
                // mock data imports — D1).
                companyName={companiesById[application.companyId]?.name ?? "Unknown company"}
                companyLogoUrl={companiesById[application.companyId]?.logoUrl}
                dateFormat={dateFormat}
                onPress={() => navigateToDetail(application)}
              />
            ))}
          </View>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: space.md,
  },
  loadingRow: {
    alignItems: "center",
    paddingVertical: space.xs,
  },
  count: {
    ...typography.caption,
    color: colors.text.tertiary,
  },
  logoText: {
    ...typography.label,
    color: colors.primary.default,
  },
});
