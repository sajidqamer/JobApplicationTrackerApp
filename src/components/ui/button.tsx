/**
 * Button — Stage 2, Phase 2.1 (specs/roadmap.md Phase 2.1).
 *
 * Variants: primary | secondary | outline | ghost | destructive | iconButton.
 * States: default | pressed | disabled | loading (loading keeps height).
 *
 * Styling consumes only `@/theme` tokens; pressed styling is applied
 * through the Pressable style callback. Accessibility is wired for
 * `accessibilityRole="button"` with disabled/busy state exposure.
 */
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type ViewStyle } from "react-native";
import type { LucideIcon } from "lucide-react-native";
import { colors, radii, controlHeight, space, typography } from "@/theme";
import { Icon } from "@/components/ui/icon-wrapper";

export type ButtonVariant =
  "primary" | "secondary" | "outline" | "ghost" | "destructive" | "iconButton" | "iconGhost";

export type ButtonState = {
  /** Disables the button and mutes its appearance. */
  disabled?: boolean;
  /** Replaces content with a spinner; keeps height. */
  loading?: boolean;
};

type ButtonProps = {
  /** Visual variant (roadmap Phase 2.1). */
  variant: ButtonVariant;
  /** Text label. Ignored by `iconButton` (provide `icon` instead). */
  label?: string;
  /** Optional leading icon (primary–ghost) or the icon itself (iconButton). */
  icon?: LucideIcon;
  /**
   * Overrides the icon color (default: the variant's label color). Used for
   * destructive icon buttons (e.g. a danger-red delete icon).
   */
  iconColor?: string;
  /** Stretches to full width (the reference's "Add Application"). */
  fullWidth?: boolean;
  onPress?: () => void;
  /** Style override passthrough (Stage 2 decision D4). */
  style?: ViewStyle;
} & ButtonState;

const variantStyles = StyleSheet.create({
  primary: {
    backgroundColor: colors.primary.default,
  },
  secondary: {
    backgroundColor: colors.primary.light,
  },
  outline: {
    backgroundColor: colors.surface.default,
    borderWidth: 1,
    borderColor: colors.border.default,
  },
  ghost: {
    backgroundColor: "transparent",
  },
  destructive: {
    backgroundColor: colors.destructive.default,
  },
  iconButton: {
    backgroundColor: colors.primary.default,
    borderRadius: radii.full,
    // Square, so `radii.full` renders a circle — the base's button-height
    // minHeight would otherwise win and stretch it into a capsule.
    width: controlHeight.iconButton,
    height: controlHeight.iconButton,
    minHeight: controlHeight.iconButton,
  },
  /** Borderless icon button (no fill): the icon itself carries the color. */
  iconGhost: {
    backgroundColor: "transparent",
    borderRadius: radii.full,
    width: controlHeight.iconButton,
    height: controlHeight.iconButton,
    minHeight: controlHeight.iconButton,
  },
});

const pressedStyles = StyleSheet.create({
  primary: {
    backgroundColor: colors.primary.pressed,
  },
  secondary: {
    opacity: 0.8,
  },
  outline: {
    backgroundColor: colors.primary.light,
  },
  ghost: {
    backgroundColor: colors.primary.light,
  },
  destructive: {
    backgroundColor: colors.destructive.pressed,
  },
  iconButton: {
    backgroundColor: colors.primary.pressed,
  },
  iconGhost: {
    backgroundColor: colors.primary.light,
  },
});

const labelColors: Record<ButtonVariant, string> = {
  primary: colors.text.inverse,
  secondary: colors.primary.default,
  outline: colors.primary.default,
  ghost: colors.primary.default,
  destructive: colors.text.inverse,
  iconButton: colors.text.inverse,
  iconGhost: colors.primary.default,
};

const disabledStyles = {
  backgroundColor: colors.surface.muted,
  borderColor: colors.border.default,
};

export function Button({
  variant,
  label,
  icon: IconSource,
  iconColor,
  fullWidth,
  disabled,
  loading,
  onPress,
  style,
}: ButtonProps) {
  const isDisabled = disabled || loading;
  const resolvedIconColor = iconColor ?? labelColors[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        variantStyles[variant],
        fullWidth && variant !== "iconButton" && variant !== "iconGhost" && styles.fullWidth,
        pressed && !isDisabled && pressedStyles[variant],
        isDisabled && disabledStyles,
        style,
      ]}
    >
      {loading ? (
        // Loading is a disabled state, so the fill flips to the light muted
        // surface — the inverse (white) label color would disappear on it.
        // The purple accent stays legible on that surface for every variant.
        <ActivityIndicator color={colors.primary.default} size="small" />
      ) : variant === "iconButton" || variant === "iconGhost" ? (
        IconSource ? (
          <Icon icon={IconSource} size="md" color={resolvedIconColor} />
        ) : null
      ) : (
        <View style={styles.row}>
          {IconSource ? <Icon icon={IconSource} size="md" color={resolvedIconColor} /> : null}
          {label ? (
            <Text style={[styles.label, { color: labelColors[variant] }]}>{label}</Text>
          ) : null}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: controlHeight.button,
    paddingHorizontal: space.xl,
    borderRadius: radii.md,
    alignItems: "center",
    justifyContent: "center",
  },
  fullWidth: {
    alignSelf: "stretch",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
  },
  label: {
    ...typography.label,
    fontSize: typography.body.fontSize,
    lineHeight: typography.body.lineHeight,
  },
});
