/**
 * ApplicationCard — Stage 2, Phase 2.3 (specs/roadmap.md Phase 2.3).
 *
 * The reference's application list row: company logo slot, job title,
 * company name, metadata row (work type · employment type · date),
 * and a StatusBadge on the right. Composes `StatusBadge` and `Card`.
 */
import { StyleSheet, Text, View } from "react-native";
import type { ReactNode } from "react";
import { colors, space, typography } from "@/theme";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import type { ApplicationStatus } from "@/types";

export type ApplicationCardProps = {
  /** Company logo node (image or initials fallback — assets arrive in Stage 5). */
  logo?: ReactNode;
  jobTitle: string;
  company: string;
  /** Work arrangement, e.g. "Remote". */
  workType: string;
  /** Employment type, e.g. "Full-time". */
  employmentType: string;
  /** Formatted application date, e.g. "Sep 15, 2025". */
  appliedAt: string;
  /** Formatted salary, appended to the meta line when the record has one. */
  salary?: string;
  status: ApplicationStatus;
  onPress?: () => void;
};

export function ApplicationCard({
  logo,
  jobTitle,
  company,
  workType,
  employmentType,
  appliedAt,
  salary,
  status,
  onPress,
}: ApplicationCardProps) {
  return (
    <Card onPress={onPress} style={styles.card}>
      <View style={styles.row}>
        <View style={[styles.logo, styles.logoBg]}>{logo}</View>
        <View style={styles.info}>
          <Text style={styles.title}>{jobTitle}</Text>
          <Text style={styles.company}>{company}</Text>
          <Text style={styles.meta}>
            {workType} · {employmentType}
            {salary ? ` · ${salary}` : ""}
          </Text>
          <Text style={styles.date}>{appliedAt}</Text>
        </View>
        <StatusBadge status={status} size="sm" />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "100%",
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: space.md,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  logo: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.primary.light,
    alignItems: "center",
    justifyContent: "center",
  },
  logoBg: {
    backgroundColor: colors.primary.light,
  },
  title: {
    ...typography.label,
    fontSize: typography.body.fontSize,
    lineHeight: typography.body.lineHeight,
    color: colors.text.primary,
  },
  company: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  meta: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  date: {
    ...typography.caption,
    color: colors.text.tertiary,
  },
});
