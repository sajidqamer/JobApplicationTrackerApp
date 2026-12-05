import { useEffect } from "react";
import { StatusBar } from "expo-status-bar";
import { SplashScreen, Stack } from "expo-router";
import {
  useFonts,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_800ExtraBold,
} from "@expo-google-fonts/inter";
import { SessionProvider } from "@/features/auth";
import { ProfileProvider } from "@/features/profile";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontsError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold,
  });

  useEffect(() => {
    if (fontsLoaded || fontsError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontsError]);

  if (!fontsLoaded && !fontsError) {
    return null;
  }

  return (
    <SessionProvider>
      <ProfileProvider>
        {/* Light theme app-wide (Stage 1 D2) — dark icons so the status bar
          stays legible over the lavender background. */}
        <StatusBar style="dark" />
        <Stack>
          {/* The root entry route redirects immediately (session-gated); its
          default native header would flash the route name "index" during
          that moment (user report, 2026-12-05). */}
          <Stack.Screen name="index" options={{ headerShown: false }} />

          {/* The tab screens are full-bleed `Screen` containers; the tab group
          manages its own chrome (Phase 3.2). */}
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />

          {/* Auth screens manage their own navigation in Stage 4 (Phase 3.1). */}
          <Stack.Screen name="(auth)" options={{ headerShown: false }} />

          {/* Dev-only showcase routes (Stages 2–3 scaffolding). */}
          <Stack.Screen name="(dev)/components" options={{ headerShown: false }} />
          <Stack.Screen name="(dev)/screen" options={{ headerShown: false }} />
          <Stack.Screen name="(dev)/navigation" options={{ headerShown: false }} />

          {/* Phase 3.5 (D5) — every pushed screen hides the native header and
          uses the token-styled `ScreenHeader` (back button + title).
          Detail / edit: standard push with back. (The applications edit
          screen and the settings group were cut by the roadmap scope
          reduction of 2026-12-03.) */}
          <Stack.Screen name="applications/[id]" options={{ headerShown: false }} />
          <Stack.Screen name="companies/[id]" options={{ headerShown: false }} />
          <Stack.Screen name="companies/edit/[id]" options={{ headerShown: false }} />

          {/* Add screens present as modals (D5); confirmations stay in
          Stage 2 dialogs, not routes. On Android react-native-screens
          presents these full-screen (documented fallback). */}
          <Stack.Screen
            name="applications/add"
            options={{ headerShown: false, presentation: "modal" }}
          />
          <Stack.Screen
            name="companies/add"
            options={{ headerShown: false, presentation: "modal" }}
          />
        </Stack>
      </ProfileProvider>
    </SessionProvider>
  );
}
