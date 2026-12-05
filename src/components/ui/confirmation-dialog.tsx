/**
 * ConfirmationDialog — Stage 2, Phase 2.5 (specs/roadmap.md Phase 2.5).
 *
 * Composes `Modal` for destructive-action confirmations (roadmap
 * rule 8): title, message, destructive confirm + cancel. Consumed by
 * Stage 7–9 delete flows.
 */
import { StyleSheet, Text, View } from "react-native";
import { colors, space, typography } from "@/theme";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";

type ConfirmationDialogProps = {
  visible: boolean;
  /** Dialog heading, e.g. "Delete Application". */
  title: string;
  /** Explains the consequence. */
  message: string;
  /** Destructive action label, e.g. "Delete". */
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm?: () => void;
  onCancel: () => void;
  /**
   * True while the confirmed action is in flight (a network delete, for
   * instance): the confirm button spins and both buttons lock until it
   * resolves — the dialog never closes on a maybe-incomplete action.
   */
  busy?: boolean;
};

export function ConfirmationDialog({
  visible,
  title,
  message,
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  onConfirm,
  onCancel,
  busy = false,
}: ConfirmationDialogProps) {
  return (
    <Modal visible={visible} onClose={onCancel} style={styles.card}>
      <View style={styles.gap}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.message}>{message}</Text>
      </View>
      <View style={[styles.gap, styles.actions]}>
        <Button variant="ghost" label={cancelLabel} onPress={onCancel} disabled={busy} />
        <Button variant="destructive" label={confirmLabel} onPress={onConfirm} loading={busy} />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: space.xl,
  },
  gap: {
    gap: space.md,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: space.lg,
  },
  title: {
    ...typography.sectionHeading,
    color: colors.text.primary,
  },
  message: {
    ...typography.body,
    color: colors.text.secondary,
  },
});
