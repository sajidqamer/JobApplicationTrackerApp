/**
 * SettingsCard — Stage 2, Phase 2.3 (specs/roadmap.md Phase 2.3).
 *
 * The reference's profile settings row: leading icon, label, and a
 * trailing value or chevron. Stacks inside a group with `divider`
 * separators; pressable when `onPress` is provided.
 */
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { LucideIcon } from "lucide-react-native";
import { ChevronRight } from "lucide-react-native";
import { colors, controlHeight, space, typography } from "@/theme";
import { Icon } from "@/components/ui/icon-wrapper";

export type SettingsCardProps = {
  icon: LucideIcon;
  label: string;
  /** Trailing value text (e.g. "Light", "MM/DD, YYYY"). */
  value?: string;
  onPress?: () => void;
  /** Renders a bottom hairline (use on all but the last row of a group). */
  divider?: boolean;
  /** Trailing chevron; defaults to true unless a value is provided. */
  showChevron?: boolean;
  /**
   * Destructive row (e.g. "Sign Out"): icon and label render in the
   * destructive color instead of the purple accent.
   */
  danger?: boolean;
};

export function SettingsCard({
  icon,
  label,
  value,
  onPress,
  divider = false,
  showChevron,
  danger = false,
}: SettingsCardProps) {
  const chevron = showChevron ?? !value;

  return (
    <View style={styles.wrap}>
      <Pressable
        accessibilityRole={onPress ? "button" : "text"}
        accessibilityLabel={label}
        onPress={onPress}
        disabled={!onPress}
        style={({ pressed }) => [styles.row, onPress && pressed && styles.pressed]}
      >
        <Icon
          icon={icon}
          size="md"
          color={danger ? colors.destructive.text : colors.primary.default}
        />
        <Text style={[styles.label, danger && { color: colors.destructive.text }]}>{label}</Text>
        {value ? <Text style={styles.value}>{value}</Text> : null}
        {chevron ? <Icon icon={ChevronRight} size="sm" color={colors.text.tertiary} /> : null}
      </Pressable>
      {divider ? <View style={styles.divider} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.surface.default,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    minHeight: controlHeight.iconButton + 12,
    paddingHorizontal: space.lg,
    backgroundColor: colors.surface.default,
  },
  pressed: {
    opacity: 0.85,
  },
  label: {
    ...typography.body,
    color: colors.text.primary,
    flex: 1,
  },
  value: {
    ...typography.caption,
    color: colors.text.tertiary,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border.default,
    marginLeft: space.lg + controlHeight.iconButton / 2,
  },
});
