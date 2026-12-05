/**
 * BottomSheet — Stage 2, Phase 2.5 (specs/roadmap.md Phase 2.5).
 *
 * Bottom-anchored sheet over React Native Modal: drag handle, scrim
 * dismiss, slide-up animation. Used by the select input (Stage 2) and the
 * status/date/company sheets (Stage 7). No gesture/reanimated drag until a
 * concrete need appears (D5).
 *
 * Animation note: Android flashes black/white behind a transparent
 * `animationType="slide"` Modal (the modal window hides the screen behind
 * it while animating). So the Modal itself is non-animated and the slide
 * + scrim fade run on RN's built-in `Animated`; the sheet closes instantly
 * (dismiss animations on a transparent Android Modal hit the same flash).
 *
 * Keyboard note (Stage 9 UI pass, user report 2026-12-05): the Modal is
 * its own window, so Expo's app-level `softwareKeyboardLayoutMode: resize`
 * does not shrink it — focused inputs inside a sheet sat behind the
 * keypad. A `KeyboardAvoidingView` (behavior padding) between the
 * bottom-anchor and the panel lifts every sheet's content above the
 * keyboard, on both platforms.
 */
import { useEffect, useMemo, type ReactNode } from "react";
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Modal as RNModal,
  Pressable,
  StyleSheet,
  View,
  type ViewStyle,
} from "react-native";
import { colors, radii, shadowOverlay, space } from "@/theme";

type BottomSheetProps = {
  visible: boolean;
  onClose: () => void;
  children?: ReactNode;
  /** Style override for the sheet panel. */
  style?: ViewStyle;
};

const SLIDE_IN_MS = 260;

export function BottomSheet({ visible, onClose, children, style }: BottomSheetProps) {
  // Stable Animated.Value for the component's lifetime (0 = hidden).
  const progress = useMemo(() => new Animated.Value(0), []);

  useEffect(() => {
    if (!visible) {
      return;
    }
    // Reset (covers re-opens) then slide up + fade the scrim together.
    progress.setValue(0);
    Animated.timing(progress, {
      toValue: 1,
      duration: SLIDE_IN_MS,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [visible, progress]);

  if (!visible) {
    return null;
  }

  const sheetTranslateY = progress.interpolate({
    inputRange: [0, 1],
    // Slide from fully below the screen edge (measured height, with a
    // first-frame approximation before onLayout reports).
    outputRange: [slideOffset.height, 0],
  });

  return (
    <RNModal
      visible
      transparent
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <Animated.View style={[styles.scrim, { opacity: progress }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close sheet"
          onPress={onClose}
          style={styles.fill}
        />
      </Animated.View>
      <Animated.View
        accessibilityLiveRegion="polite"
        style={[styles.sheetWrap, { transform: [{ translateY: sheetTranslateY }] }]}
      >
        {/* Keyboard avoidance: the panel rides above the keypad so focused
          inputs stay visible (the Modal window does not resize). */}
        <KeyboardAvoidingView behavior="padding" style={styles.avoid}>
          <Pressable
            accessibilityRole="none"
            onPress={() => undefined}
            onLayout={(event) => {
              slideOffset.height = event.nativeEvent.layout.height;
            }}
            style={[styles.sheet, style]}
          >
            <View style={styles.handle} />
            {children}
          </Pressable>
        </KeyboardAvoidingView>
      </Animated.View>
    </RNModal>
  );
}

/**
 * The sheet's own height is measured after mount, but the slide offset is
 * needed on the first frame. A one-off mutable holder (not component
 * state) avoids re-render churn — the approximation is fine for the first
 * frame; the measured height takes over before the animation finishes.
 */
const slideOffset = { height: 480 };

const styles = StyleSheet.create({
  scrim: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.overlay.scrim,
  },
  fill: {
    flex: 1,
  },
  sheetWrap: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "flex-end",
  },
  avoid: {
    flex: 1,
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: colors.surface.default,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    padding: space.xl,
    paddingBottom: space.xxxl,
    ...shadowOverlay,
  },
  handle: {
    alignSelf: "center",
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border.default,
    marginBottom: space.md,
  },
});
