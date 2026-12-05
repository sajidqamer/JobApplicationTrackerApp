/**
 * AuthShell — Stage 4 (Phase 4.1 / 4.1b).
 *
 * Shared layout for the (auth) screens: centered hero (app logo, title,
 * subtitle) above a form container, keyboard-aware. Keeps sign-in and
 * sign-up visually identical without duplicating markup.
 *
 * Stage 9 (2026-12-05, user request): the placeholder "JT" text bubble was
 * replaced with the real app logo mark (design/app-logo.svg rasterized to
 * assets/images/logo-mark.png) — the same mark the launcher icon and splash
 * screen use.
 */
import type { ReactNode } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { colors, radii, space, typography } from "@/theme";
import { Screen } from "@/components/layout/screen";

type AuthShellProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
};

export function AuthShell({ title, subtitle, children }: AuthShellProps) {
  return (
    <Screen keyboardAvoiding>
      <View style={styles.screen}>
        <View style={styles.hero}>
          <Image
            source={require("@/assets/images/logo-mark.png")}
            style={styles.logoMark}
            accessibilityLabel="Job App Tracker logo"
          />
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
        </View>
        <View style={styles.form}>{children}</View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: "center",
  },
  hero: {
    alignItems: "center",
    gap: space.sm,
    marginBottom: space.xxl,
  },
  logoMark: {
    width: 72,
    height: 72,
    borderRadius: radii.xl,
    marginBottom: space.sm,
  },
  title: {
    ...typography.pageTitle,
    color: colors.text.primary,
  },
  subtitle: {
    ...typography.body,
    color: colors.text.secondary,
    textAlign: "center",
  },
  form: {
    gap: space.md,
  },
});
