/**
 * Profile — Stage 4, Phase 4.3 (specs/roadmap.md Phase 4.3).
 *
 * Profile card: avatar, name, email, and a sign-out returning to sign-in.
 * Phase 8.3: the card reads the real Better Auth session. Phase 9.3: the
 * avatar is now the real profile's — "Change Photo" picks an image and
 * uploads it to the server-authorized `/profile/avatar` endpoint (the
 * rendered `avatarUrl` is a server-minted presigned URL), "Remove Photo"
 * deletes the object and clears the key. Name/email still come from the
 * session (the profile endpoint echoes the same Better Auth identity).
 * Markup and visuals are otherwise unchanged from the Stage 4 mock.
 */
import { StyleSheet, Text, View } from "react-native";
import { Camera, LogOut, Trash2 } from "lucide-react-native";
import { colors, space, typography } from "@/theme";
import { Screen } from "@/components/layout";
import { Avatar, Button, Card } from "@/components/ui";
import { useSession } from "@/features/auth";
import { useProfile } from "@/features/profile";

function initialsOf(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function ProfileScreen() {
  const { session, signOut } = useSession();
  const { profile, avatarBusy, avatarError, changeAvatar, removeAvatar } = useProfile();

  // The sign-out navigation is owned by the tab-group guard: once the
  // session clears, the guard redirects to sign-in (the same path that
  // covers deep links and session expiration). Navigating here as well
  // raced the guard and remounted sign-in twice — a visible flash.
  const handleSignOut = async () => {
    await signOut();
  };

  // Display name/email: the profile echo when read, the session otherwise —
  // the same Better Auth identity either way.
  const name = profile?.fullName || session?.name || "";
  const email = profile?.email || session?.email || "";
  const hasAvatar = profile?.avatarUrl != null;

  return (
    <Screen>
      <View style={styles.container}>
        <Card style={styles.card}>
          <Avatar source={profile?.avatarUrl} initials={initialsOf(name)} size="lg" />
          <Text style={styles.name}>{name}</Text>
          <Text style={styles.email}>{email}</Text>
        </Card>
        {avatarError ? <Text style={styles.avatarError}>{avatarError}</Text> : null}
        <Button
          variant="outline"
          icon={Camera}
          label={hasAvatar ? "Change Photo" : "Add Photo"}
          onPress={() => {
            void changeAvatar();
          }}
          loading={avatarBusy}
        />
        {hasAvatar ? (
          <Button
            variant="outline"
            icon={Trash2}
            label="Remove Photo"
            onPress={() => {
              void removeAvatar();
            }}
            loading={avatarBusy}
          />
        ) : null}
        <Button variant="outline" icon={LogOut} label="Sign Out" onPress={handleSignOut} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    gap: space.lg,
  },
  card: {
    alignItems: "center",
    gap: space.xs,
    paddingVertical: space.xl,
  },
  name: {
    ...typography.sectionHeading,
    color: colors.text.primary,
    marginTop: space.md,
  },
  email: {
    ...typography.body,
    color: colors.text.secondary,
  },
  avatarError: {
    ...typography.caption,
    color: colors.destructive.text,
    textAlign: "center",
  },
});
