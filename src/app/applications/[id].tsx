/**
 * Application detail — Stage 7, roadmap Phase 7.3 (+ 7.4 delete flow,
 * plan Group 4).
 *
 * Detail block (initials logo, job title, company, status badge, meta
 * rows, notes card, quick links), the status-update sheet (atomic
 * `updateStatus` → timeline refetch), the chronological timeline, and the
 * confirmed delete (confirmation dialog → back; the list refreshes on
 * focus). Header composes `ScreenHeader` with trailing destructive icon —
 * `ScreenHeader` itself is not extended (plan Group 4).
 */
import { useState } from "react";
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from "react-native";

import { useLocalSearchParams, useRouter } from "expo-router";
import {
  Calendar,
  CircleDollarSign,
  ExternalLink,
  Globe,
  MapPin,
  Trash2,
  type LucideIcon,
} from "lucide-react-native";

import { Screen, ScreenHeader } from "@/components/layout";
import {
  BottomSheet,
  Button,
  Card,
  ConfirmationDialog,
  EmptyState,
  ErrorState,
  Icon,
  Logo,
  RadioSelector,
  SectionHeading,
  Skeleton,
  StatusBadge,
  type RadioOption,
} from "@/components/ui";
import {
  EMPLOYMENT_TYPE_LABELS,
  WORK_TYPE_LABELS,
  formatDate,
  formatSalary,
  initialsOf,
} from "@/domain/application";
import { Timeline } from "@/features/applications/timeline";
import { useApplicationDetail } from "@/features/applications/use-application-detail";
import { useProfile } from "@/features/profile";
import { colors, space, typography } from "@/theme";
import type { ApplicationStatus } from "@/types";

const STATUS_OPTIONS: RadioOption<ApplicationStatus>[] = [
  { value: "applied", label: "Applied" },
  { value: "interview", label: "Interview" },
  { value: "offer", label: "Offer" },
  { value: "rejected", label: "Rejected" },
];

export default function ApplicationDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    application,
    company,
    events,
    loading,
    error,
    refresh,
    updatingStatus,
    updateStatus,
    deleting,
    deleteApplication,
  } = useApplicationDetail(id);
  const { profile } = useProfile();

  const [statusSheetOpen, setStatusSheetOpen] = useState(false);
  // Set when a status update fails — the sheet stays open so the user can
  // retry (the record is unchanged on a failed update).
  const [statusError, setStatusError] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  if (error) {
    return (
      <Screen>
        <ScreenHeader title="Application" />
        <ErrorState
          title="Couldn't load this application"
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
        <ScreenHeader title="Application" />
        <View style={styles.stack}>
          <View style={styles.loadingRow}>
            <ActivityIndicator size="small" color={colors.primary.default} />
          </View>
          <Skeleton height={72} rounded={16} />
          <Skeleton height={180} rounded={16} />
          <Skeleton height={20} rounded={8} style={styles.skeletonHeading} />
          <Skeleton height={120} rounded={16} />
        </View>
      </Screen>
    );
  }

  if (!application) {
    return (
      <Screen>
        <ScreenHeader title="Application" />
        <EmptyState
          icon={ExternalLink}
          title="Application not found"
          body="This application may have been deleted."
          actionLabel="Back to Applications"
          onActionPress={() => router.back()}
        />
      </Screen>
    );
  }

  const companyName = company?.name ?? "Unknown company";
  const currentStatusOption = STATUS_OPTIONS.find((option) => option.value === application.status);

  // Status change — the sheet stays open with a spinner while the atomic
  // update roundtrips; on success it closes (the timeline refetch is part
  // of the hook's update), on failure it stays open with a retry message.
  const handleStatusSelect = async (status: ApplicationStatus) => {
    if (updatingStatus) return;
    setStatusError(false);
    const ok = await updateStatus(status);
    if (ok) {
      setStatusSheetOpen(false);
    } else {
      setStatusError(true);
    }
  };

  // Delete — the dialog stays open with a spinning confirm until the
  // delete resolves; a false result (not found or network failure) keeps
  // it open so the user can retry or cancel.
  const confirmDelete = async () => {
    const ok = await deleteApplication();
    if (ok) {
      setDeleteDialogOpen(false);
      router.back(); // the list refreshes on focus
    }
  };

  return (
    <Screen scrollable>
      {/* Header row: back + title, trailing destructive icon (ScreenHeader is
        not extended — composed here per plan Group 4). */}
      <View style={styles.headerRow}>
        {/* flex: 1 wrapper bounds ScreenHeader's row so its flex title
          truncates instead of pushing the delete icon off-screen. */}
        <View style={styles.headerTitle}>
          <ScreenHeader title={application.jobTitle} />
        </View>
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
        {/* Detail block */}
        <View style={styles.titleBlock}>
          {/* Phase 9.3: real logo when present, letter-mark fallback. */}
          <Logo source={company?.logoUrl} letter={initialsOf(companyName)} size={52} />
          <View style={styles.titleText}>
            <Text style={styles.jobTitle}>{application.jobTitle}</Text>
            <Text style={styles.companyName}>{companyName}</Text>
          </View>
          <StatusBadge status={application.status} />
        </View>

        {/* Status update row — opens the sheet; atomic append visible after. */}
        <Card>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Change status"
            accessibilityState={{ selected: true }}
            onPress={() => {
              setStatusSheetOpen(true);
            }}
            style={styles.statusRow}
          >
            <Text style={styles.metaLabel}>Status</Text>
            <Text style={styles.statusValue}>
              {currentStatusOption?.label ?? application.status}
            </Text>
          </Pressable>
        </Card>

        {/* Meta rows */}
        <Card>
          <View style={styles.metaList}>
            <MetaRow icon={MapPin} label="Location" value={application.location ?? "—"} />
            <MetaRow
              icon={CircleDollarSign}
              label="Salary"
              value={
                formatSalary(
                  application.salaryMin,
                  application.salaryMax,
                  application.salaryCurrency,
                ) ?? "—"
              }
            />
            <MetaRow
              icon={ExternalLink}
              label="Work Type"
              value={WORK_TYPE_LABELS[application.workType]}
            />
            <MetaRow
              icon={ExternalLink}
              label="Employment Type"
              value={EMPLOYMENT_TYPE_LABELS[application.employmentType]}
            />
            <MetaRow
              icon={Calendar}
              label="Applied"
              value={formatDate(application.appliedAt, profile?.dateFormat)}
            />
          </View>
        </Card>

        {/* Quick links */}
        {application.jobUrl || company?.websiteUrl ? (
          <Card>
            <View style={styles.metaList}>
              {application.jobUrl ? (
                <LinkRow icon={ExternalLink} label="View job posting" url={application.jobUrl} />
              ) : null}
              {company?.websiteUrl ? (
                <LinkRow icon={Globe} label="Company website" url={company.websiteUrl} />
              ) : null}
            </View>
          </Card>
        ) : null}

        {/* Notes */}
        {application.notes ? (
          <View style={styles.gap}>
            <SectionHeading title="Notes" />
            <Card>
              <Text style={styles.notes}>{application.notes}</Text>
            </Card>
          </View>
        ) : null}

        {/* Timeline */}
        <View style={styles.gap}>
          <SectionHeading title="Application Timeline" />
          <Timeline events={events} dateFormat={profile?.dateFormat} />
        </View>
      </View>

      {/* Status sheet: selecting updates atomically with a spinner while
        the request roundtrips; the sheet closes only on success. */}
      <BottomSheet
        visible={statusSheetOpen}
        onClose={() => {
          if (!updatingStatus) {
            setStatusSheetOpen(false);
            setStatusError(false);
          }
        }}
      >
        <Text style={styles.sheetTitle}>Update status</Text>
        <RadioSelector
          options={STATUS_OPTIONS}
          value={application.status}
          onChange={(status) => {
            void handleStatusSelect(status);
          }}
        />
        {updatingStatus ? (
          <View style={styles.updatingRow}>
            <ActivityIndicator size="small" color={colors.primary.default} />
            <Text style={styles.updating}>Updating status...</Text>
          </View>
        ) : null}
        {statusError ? (
          <Text style={styles.statusError}>
            Could not update the status. Check your connection and try again.
          </Text>
        ) : null}
      </BottomSheet>

      {/* Delete (7.4): confirmed; message states the timeline goes with it. */}
      <ConfirmationDialog
        visible={deleteDialogOpen}
        title="Delete Application"
        message="This permanently removes the application and its timeline events. This cannot be undone."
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

function MetaRow({ icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <View style={styles.metaRow}>
      <Icon icon={icon} size="sm" color={colors.text.tertiary} />
      <Text style={styles.metaLabel}>{label}</Text>
      <Text style={styles.metaValue} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

function LinkRow({ icon, label, url }: { icon: LucideIcon; label: string; url: string }) {
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={label}
      onPress={() => {
        void Linking.openURL(url);
      }}
      style={styles.metaRow}
    >
      <Icon icon={icon} size="sm" color={colors.primary.default} />
      <Text style={[styles.metaLabel, styles.linkLabel]}>{label}</Text>
      <Text style={[styles.metaValue, styles.linkLabel]} numberOfLines={1}>
        {url}
      </Text>
    </Pressable>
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
    gap: 2,
  },
  jobTitle: {
    ...typography.sectionHeading,
    color: colors.text.primary,
  },
  companyName: {
    ...typography.caption,
    color: colors.text.secondary,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  statusValue: {
    ...typography.body,
    color: colors.primary.default,
  },
  metaList: {
    gap: space.md,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
  },
  metaLabel: {
    ...typography.label,
    color: colors.text.secondary,
  },
  metaValue: {
    ...typography.body,
    color: colors.text.primary,
    flex: 1,
    textAlign: "right",
  },
  linkLabel: {
    color: colors.primary.default,
  },
  notes: {
    ...typography.body,
    color: colors.text.primary,
  },
  sheetTitle: {
    ...typography.sectionHeading,
    color: colors.text.primary,
    marginBottom: space.md,
  },
  updating: {
    ...typography.caption,
    color: colors.text.tertiary,
  },
  updatingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    marginTop: space.md,
  },
  statusError: {
    ...typography.caption,
    color: colors.destructive.text,
    marginTop: space.md,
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
