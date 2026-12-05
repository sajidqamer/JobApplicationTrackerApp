/**
 * Profile — Stage 4, Phase 4.3 (specs/roadmap.md Phase 4.3).
 *
 * Profile card: avatar, name, email, and a sign-out returning to sign-in.
 * Phase 8.3: the card reads the real Better Auth session. Phase 9.3: the
 * avatar is the real profile's, edited through a "3 dots" menu on the
 * card's top-right (user request, 2026-12-05) — the sheet offers
 * Add/Change Photo (upload to the server-authorized `/profile/avatar`
 * endpoint; the rendered `avatarUrl` is a server-minted presigned URL) and
 * Remove Photo (deletes the object and clears the key). The sheet stays
 * open with a spinner until the action resolves and closes on success —
 * the status-sheet idiom from the Phase 9.x UX pass. Name/email still come
 * from the session (the profile endpoint echoes the same identity).
 */
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Camera, LogOut, MoreVertical, Trash2 } from "lucide-react-native";
import { colors, space, typography } from "@/theme";
import { Screen } from "@/components/layout";
import { Avatar, BottomSheet, Button, Card } from "@/components/ui";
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
  const { profile, avatarAction, avatarError, changeAvatar, removeAvatar } = useProfile();

  const [photoMenuOpen, setPhotoMenuOpen] = useState(false);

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

  // Sheet actions stay open (spinner) until the upload resolves — closing
  // on success, showing the failure inside the sheet otherwise.
  const handleChangePhoto = async () => {
    if (await changeAvatar()) {
      setPhotoMenuOpen(false);
    }
  };
  const handleRemovePhoto = async () => {
    if (await removeAvatar()) {
      setPhotoMenuOpen(false);
    }
  };

  return (
    <Screen>
      <View style={styles.container}>
        <Card style={styles.card}>
          {/* 3-dots menu anchor (top-right) — the only avatar edit entry. */}
          <View style={styles.menuAnchor}>
            <Button
              variant="iconGhost"
              icon={MoreVertical}
              onPress={() => {
                setPhotoMenuOpen(true);
              }}
            />
          </View>
          <Avatar source={profile?.avatarUrl} initials={initialsOf(name)} size="lg" />
          <Text style={styles.name}>{name}</Text>
          <Text style={styles.email}>{email}</Text>
        </Card>
        <Button variant="outline" icon={LogOut} label="Sign Out" onPress={handleSignOut} />
      </View>

      <BottomSheet
        visible={photoMenuOpen}
        onClose={() => {
          if (avatarAction === null) {
            setPhotoMenuOpen(false);
          }
        }}
        style={styles.sheet}
      >
        <Text style={styles.sheetTitle}>Edit Profile Picture</Text>
        {avatarError ? <Text style={styles.sheetError}>{avatarError}</Text> : null}
        <View style={styles.sheetActions}>
          <Button
            variant="outline"
            icon={Camera}
            label={hasAvatar ? "Change Photo" : "Add Photo"}
            loading={avatarAction === "change"}
            onPress={() => {
              void handleChangePhoto();
            }}
          />
          {hasAvatar ? (
            <Button
              variant="outline"
              icon={Trash2}
              label="Remove Photo"
              loading={avatarAction === "remove"}
              onPress={() => {
                void handleRemovePhoto();
              }}
            />
          ) : null}
          <Button
            variant="ghost"
            label="Cancel"
            disabled={avatarAction !== null}
            onPress={() => {
              setPhotoMenuOpen(false);
            }}
          />
        </View>
      </BottomSheet>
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
  menuAnchor: {
    position: "absolute",
    top: space.xs,
    right: space.xs,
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
  sheet: {
    gap: space.md,
  },
  sheetTitle: {
    ...typography.sectionHeading,
    color: colors.text.primary,
    textAlign: "center",
  },
  sheetError: {
    ...typography.caption,
    color: colors.destructive.text,
    textAlign: "center",
  },
  sheetActions: {
    gap: space.sm,
  },
});
