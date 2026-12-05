import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Building2, Plus, SearchX } from "lucide-react-native";

import { Screen, ScreenTitleHeader } from "@/components/layout";
import { CompanyCard, EmptyState, ErrorState, Logo, SearchInput, Skeleton } from "@/components/ui";
import { formatDate, initialsOf } from "@/domain/application";
import { useCompaniesList } from "@/features/companies";
import { useProfile } from "@/features/profile";
import { colors, space, typography } from "@/theme";
import type { CompanySummary } from "@/domain/company";

/** "1 application" / "N applications". */
function countLabel(count: number): string {
  return `${count} ${count === 1 ? "application" : "applications"}`;
}

/** "Last: Sep 15" or "No applications" when the company has none. */
function lastApplicationLabel(lastApplicationAt: string | null, dateFormat?: string): string {
  return lastApplicationAt === null
    ? "No applications"
    : `Last: ${formatDate(lastApplicationAt, dateFormat)}`;
}

/**
 * One grid cell: CompanyCard fed from the derived summary. Phase 9.3: a
 * company with a logo renders it (presigned `logoUrl` from the server);
 * the initials letter-mark remains the fallback.
 */
function CompanyCell({
  summary,
  dateFormat,
  onPress,
}: {
  summary: CompanySummary;
  dateFormat?: string;
  onPress: () => void;
}) {
  return (
    <View style={styles.cell}>
      <CompanyCard
        logo={
          summary.company.logoUrl ? (
            <Logo source={summary.company.logoUrl} letter={initialsOf(summary.company.name)} />
          ) : (
            <Text style={styles.logoText}>{initialsOf(summary.company.name)}</Text>
          )
        }
        name={summary.company.name}
        applicationCount={countLabel(summary.applicationCount)}
        lastApplicationDate={lastApplicationLabel(summary.lastApplicationAt, dateFormat)}
        onPress={onPress}
      />
    </View>
  );
}

/** Companies list — Stage 7, roadmap Phase 7.5 (plan Group 5). */
export default function CompaniesScreen() {
  const router = useRouter();
  const { profile } = useProfile();
  const dateFormat = profile?.dateFormat;
  const { summaries, search, setSearch, loading, error, refresh, emptyVariant } =
    useCompaniesList();

  return (
    <Screen scrollable>
      <View style={styles.stack}>
        <ScreenTitleHeader
          title="Companies"
          subtitle="The companies behind your applications."
          actionIcon={Plus}
          onActionPress={() => router.push("/companies/add")}
        />

        <SearchInput value={search} onChangeText={setSearch} placeholder="Search companies..." />

        {error ? (
          <ErrorState
            title="Couldn't load your companies"
            body="Something went wrong while reading your companies. Please try again."
            retryLabel="Retry"
            onRetry={() => {
              void refresh();
            }}
          />
        ) : loading ? (
          // Loading state: a live spinner plus grid-shaped skeletons matching
          // the two-column rhythm.
          <View style={styles.stack}>
            <View style={styles.loadingRow}>
              <ActivityIndicator size="small" color={colors.primary.default} />
            </View>
            <View style={styles.grid}>
              {Array.from({ length: 4 }, (_, index) => (
                <View key={index} style={styles.cell}>
                  <Skeleton height={148} rounded={16} />
                </View>
              ))}
            </View>
          </View>
        ) : summaries.length === 0 ? (
          emptyVariant === "no_companies" ? (
            // Phase 7.4: nothing saved at all — onboarding CTA.
            <EmptyState
              icon={Building2}
              title="No companies yet"
              body="Save a company to start tracking applications with it."
              actionLabel="Add Company"
              onActionPress={() => router.push("/companies/add")}
            />
          ) : (
            // Phase 7.4: search matched nothing — no CTA.
            <EmptyState
              icon={SearchX}
              title="No results found"
              body="No companies match your search. Try different keywords."
            />
          )
        ) : (
          <View style={styles.grid}>
            {summaries.map((summary) => (
              <CompanyCell
                key={summary.company.id}
                summary={summary}
                dateFormat={dateFormat}
                onPress={() => router.push(`/companies/${summary.company.id}`)}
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
  // Two cards per row, each cell exactly half the row: horizontal spacing
  // comes from the cell padding (a `gap` would overflow the 50/50 line and
  // force one card per row, since wrap happens before shrink).
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    rowGap: space.sm,
  },
  cell: {
    flexBasis: "50%",
    paddingHorizontal: space.xs,
  },
  logoText: {
    ...typography.label,
    color: colors.primary.default,
  },
});
