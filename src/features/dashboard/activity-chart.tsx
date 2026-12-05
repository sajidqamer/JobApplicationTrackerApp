/**
 * Activity chart — Stage 6, roadmap Phase 6.2 (plan Group 4).
 *
 * Feature-local (not `src/components/ui/`): the chart, its period toggle,
 * and its zero state serve the dashboard — and, since the Stage 9 UI pass
 * (user request, 2026-12-05), the Profile tab renders the same section with
 * the same component, so its design stays identical across both screens.
 * Bars are applications-per-day from
 * `useActivitySeries` (which wraps the Group 1 `buildActivitySeries`); the
 * Week/Month toggle is light pill chips (user request, 2026-12-05: chips
 * stay light; bars use the lighter-purple linear gradient).
 * All colors/typography come from `@/theme` — token-only styling.
 */
import { Pressable, View, StyleSheet, Text, type LayoutChangeEvent } from "react-native";
import { useCallback, useState } from "react";
import { BarChart } from "react-native-gifted-charts";
import { CalendarX } from "lucide-react-native";

import { useActivitySeries } from "@/features/dashboard/use-activity-series";
import { DISPLAY_TIME_ZONE, type ActivityBucket } from "@/domain/dashboard";
import { colors, controlHeight, radii, space, typography } from "@/theme";
import type { Application } from "@/types";

const PERIOD_OPTIONS = [
  { key: "7d", label: "Week" },
  { key: "30d", label: "Month" },
] as const;

/**
 * ISO date key (yyyy-mm-dd) → axis label. The 7-day view uses weekday
 * names ("Mon") like the reference — they fit under each bar; the 30-day
 * view uses short dates ("Dec 3") shown every 5th bar.
 */
function toAxisLabel(dateKey: string, period: "7d" | "30d"): string {
  const [year, month, day] = dateKey.split("-").map(Number);
  // dateKey is a pure calendar day (no offset), so read it as UTC midnight
  // and format it in the display timezone — the same zone the buckets and
  // every other date label use.
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("en-US", {
    timeZone: DISPLAY_TIME_ZONE,
    month: period === "30d" ? "short" : undefined,
    day: period === "30d" ? "numeric" : undefined,
    weekday: period === "7d" ? "short" : undefined,
  });
}

/** ISO date key (yyyy-mm-dd) → day-of-month number ("27"). */
function dayNumberOf(dateKey: string): string {
  return String(Number(dateKey.split("-")[2]));
}

/**
 * Bucket → gifted-charts bar (user request, 2026-12-05: purple bars with a
 * lighter-purple linear gradient — `gradientStart` at the top fading into
 * `primary.default`; zero days get the faint lavender stub so the axis
 * reads continuously).
 */
function toBar(
  bucket: ActivityBucket,
  period: "7d" | "30d",
): {
  value: number;
  label: string;
  frontColor: string;
  showGradient?: boolean;
  gradientColor?: string;
} {
  const filled = bucket.count > 0;
  return {
    value: bucket.count,
    label: toAxisLabel(bucket.date, period),
    frontColor: filled ? colors.primary.default : colors.primary.light,
    showGradient: filled,
    gradientColor: colors.primary.gradientStart,
  };
}

/** Designed zero state — a fully empty window never renders a blank chart. */
function EmptyWindow({ period }: { period: "7d" | "30d" }) {
  const windowLabel = period === "7d" ? "the last 7 days" : "the last 30 days";
  return (
    <View style={styles.emptyWindow}>
      <CalendarX size={32} color={colors.text.tertiary} />
      <Text style={styles.emptyTitle}>No activity</Text>
      <Text style={styles.emptyBody}>No applications were added in {windowLabel}.</Text>
    </View>
  );
}

export function ActivityChart({ applications }: { applications: Application[] }) {
  const { series, period, setPeriod } = useActivitySeries(applications);
  const isEmpty = series.every((bucket) => bucket.count === 0);

  // The chart's x-axis line spans the raw chart width, which in the 30-day
  // view is wider than the card; passing the measured container width keeps
  // the chart (and its axis) inside the card — the 30-day view then scrolls
  // horizontally within it.
  const [chartWidth, setChartWidth] = useState(0);
  const onChartLayout = useCallback((event: LayoutChangeEvent) => {
    setChartWidth(event.nativeEvent.layout.width);
  }, []);

  // For 30 days the per-day labels do not fit; label every 3rd day and
  // leave the rest blank so the axis stays readable. The first labeled
  // bar carries the full short date ("Nov 27"), the rest just the day
  // number so consecutive labels stay clear of each other. In the 7-day
  // view every bar keeps its weekday label.
  const bars = series.map((bucket, index) => {
    const bar = toBar(bucket, period);
    if (period === "30d") {
      if (index % 3 === 0) {
        return { ...bar, label: index === 0 ? bar.label : dayNumberOf(bucket.date) };
      }
      return { ...bar, label: "" };
    }
    return bar;
  });

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Application Activity</Text>
        <View style={styles.chipRow}>
          {PERIOD_OPTIONS.map((option) => {
            const active = option.key === period;
            return (
              <Pressable
                key={option.key}
                style={({ pressed }) => [
                  styles.chip,
                  active ? styles.chipActive : styles.chipInactive,
                  pressed && styles.chipPressed,
                ]}
                onPress={() => setPeriod(option.key)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                accessibilityLabel={`${option.label} view`}
              >
                <Text
                  style={[
                    styles.chipLabel,
                    active ? styles.chipLabelActive : styles.chipLabelInactive,
                  ]}
                >
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {isEmpty ? (
        <EmptyWindow period={period} />
      ) : (
        <View style={styles.chartArea} onLayout={onChartLayout}>
          {chartWidth > 0 && (
            <BarChart
              width={chartWidth}
              parentWidth={chartWidth}
              // Auto-fit: bar width/spacing are computed from the measured
              // width so bars, x labels, and the horizontal rules all end
              // inside the card instead of overflowing it.
              adjustToWidth
              data={bars}
              roundedTop
              barBorderRadius={4}
              isAnimated={false}
              // Y axis: labeled counts + light rules, per the reference.
              yAxisThickness={1}
              yAxisColor={colors.border.default}
              yAxisTextStyle={styles.yAxisLabel}
              noOfSections={3}
              rulesColor={colors.border.default}
              // X axis.
              xAxisThickness={1}
              xAxisColor={colors.border.default}
              xAxisLabelTextStyle={styles.xAxisLabel}
              labelsExtraHeight={space.xs}
            />
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface.default,
    borderRadius: radii.lg,
    padding: space.lg,
  },
  // Clip the plot area so rules/axis/bars can never paint outside the card,
  // whatever the chart library computes internally.
  chartArea: {
    overflow: "hidden",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: space.lg,
  },
  title: {
    ...typography.sectionHeading,
    color: colors.text.primary,
    flex: 1,
  },
  chipRow: {
    flexDirection: "row",
    gap: space.xs,
  },
  chip: {
    height: controlHeight.chip,
    paddingHorizontal: space.md,
    borderRadius: radii.full,
    alignItems: "center",
    justifyContent: "center",
  },
  chipActive: {
    backgroundColor: colors.primary.light,
  },
  chipInactive: {
    backgroundColor: colors.surface.muted,
  },
  chipPressed: {
    opacity: 0.8,
  },
  chipLabel: {
    ...typography.label,
  },
  chipLabelActive: {
    color: colors.primary.default,
  },
  chipLabelInactive: {
    color: colors.text.secondary,
  },
  xAxisLabel: {
    ...typography.caption,
    color: colors.text.tertiary,
  },
  yAxisLabel: {
    ...typography.caption,
    color: colors.text.tertiary,
  },
  emptyWindow: {
    alignItems: "center",
    gap: space.xs,
    paddingVertical: space.xxl,
  },
  emptyTitle: {
    ...typography.label,
    color: colors.text.primary,
    marginTop: space.sm,
  },
  emptyBody: {
    ...typography.caption,
    color: colors.text.secondary,
    textAlign: "center",
  },
});
