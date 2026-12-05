/**
 * Timeline — Stage 7, roadmap Phase 7.3 (plan Group 4, item 18).
 *
 * Presentational vertical timeline for one application's events: leading
 * icon bubble per event (D5 map, neutral `Circle` fallback for unknown
 * event types), title + optional description + formatted `occurredAt`,
 * with a connector line between items. An empty timeline renders a muted
 * "No activity yet" row. Purely presentational — data comes from
 * `useApplicationDetail`.
 */
import { StyleSheet, Text, View } from "react-native";
import { Calendar, Circle, Send, Trophy, XCircle, type LucideIcon } from "lucide-react-native";

import { Icon } from "@/components/ui";
import { formatDate } from "@/domain/application";
import { colors, space, typography } from "@/theme";
import type { ApplicationEvent } from "@/types";

/**
 * Known `eventType` values → Lucide icon (plan D5). `eventType` is
 * free-form by design, so unknown types fall back to `Circle` and need no
 * code change here.
 */
const EVENT_ICONS: Record<string, LucideIcon> = {
  submitted: Send,
  reviewed: Circle,
  interview: Calendar,
  offer: Trophy,
  rejected: XCircle,
};

export function Timeline({
  events,
  dateFormat,
}: {
  events: ApplicationEvent[];
  /** The profile's date format (Stage 9 UI pass) — every date renders in it. */
  dateFormat?: string;
}) {
  if (events.length === 0) {
    return <Text style={styles.empty}>No activity yet</Text>;
  }

  return (
    <View style={styles.list}>
      {events.map((event, index) => {
        const last = index === events.length - 1;
        return (
          <View key={event.id} style={styles.row}>
            {/* Rail: icon bubble + connector line down to the next item. */}
            <View style={styles.rail}>
              <View style={styles.bubble}>
                <Icon
                  icon={EVENT_ICONS[event.eventType] ?? Circle}
                  size="sm"
                  color={colors.primary.default}
                />
              </View>
              {!last ? <View style={styles.connector} /> : null}
            </View>

            <View style={styles.body}>
              <Text style={styles.title}>{event.title}</Text>
              {event.description ? (
                <Text style={styles.description}>{event.description}</Text>
              ) : null}
              <Text style={styles.occurredAt}>{formatDate(event.occurredAt, dateFormat)}</Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 0,
  },
  row: {
    flexDirection: "row",
    gap: space.md,
  },
  rail: {
    alignItems: "center",
  },
  bubble: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary.light,
    alignItems: "center",
    justifyContent: "center",
  },
  connector: {
    flex: 1,
    width: 2,
    backgroundColor: colors.border.default,
    marginVertical: 2,
  },
  body: {
    flex: 1,
    paddingBottom: space.lg,
    gap: 2,
  },
  title: {
    ...typography.body,
    color: colors.text.primary,
  },
  description: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  occurredAt: {
    ...typography.caption,
    color: colors.text.tertiary,
  },
  empty: {
    ...typography.caption,
    color: colors.text.tertiary,
  },
});
