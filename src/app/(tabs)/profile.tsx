/**
 * Profile — Stage 4, Phase 4.3 (specs/roadmap.md Phase 4.3).
 *
 * Profile card: avatar, name, email, and a sign-out returning to sign-in.
 * Phase 8.3: the card reads the real Better Auth session. Phase 9.3: the
 * avatar is the real profile's, edited through the photo menu (tap the
 * avatar or the "3 dots") — the sheet offers Add/Change Photo (upload to
 * the server-authorized `/profile/avatar` endpoint; the rendered
 * `avatarUrl` is a server-minted presigned URL) and Remove Photo. The
 * sheet stays open with a spinner until the action resolves and closes on
 * success — the status-sheet idiom from the Phase 9.x UX pass.
 *
 * Stage 9 UI pass, third take (user request, 2026-12-05): the reference's
 * settings rows, all functional rather than readonly —
 * - Personal Information: edits the profile's display name through
 *   `PATCH /profile` (the email field is shown but disabled — it is the
 *   Better Auth sign-in identity);
 * - Change Password: Better Auth's core `/change_password` via the session
 *   hook (current + new + confirm, RHF + Zod like the auth screens);
 * - Date Format: a RadioSelector sheet persisting to `PATCH /profile`;
 *   `formatDate(iso, dateFormat)` then renders every date in the app in
 *   the chosen format (the profile context makes the value app-wide).
 * Preferences (working, persisted to `PATCH /profile`) sit above Account:
 * - Date Format: every date display in the app re-renders in the choice;
 * - Default Status: the status preselected in the Add Application form;
 * - Default Sort: the Applications list's sort chips' initial value.
 */
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Pressable, StyleSheet, Text, View } from "react-native";
import {
  ArrowUpDown,
  Calendar,
  Camera,
  FileText,
  Lock,
  LogOut,
  Mail,
  MoreVertical,
  Trash2,
  User,
} from "lucide-react-native";
import { colors, space, typography } from "@/theme";
import { Screen, ScreenTitleHeader } from "@/components/layout";
import {
  Avatar,
  BottomSheet,
  Button,
  Card,
  PasswordInput,
  RadioSelector,
  SectionHeading,
  SettingsCard,
  TextField,
} from "@/components/ui";
import { useSession } from "@/features/auth";
import { useProfile } from "@/features/profile";
import {
  formatDate,
  SORT_ORDER_OPTIONS,
  USER_DATE_FORMATS,
  type UserDateFormat,
} from "@/domain/application";
import type { ApplicationSortOrder, ApplicationStatus, UpdateProfileInput } from "@/types";

/** Fixed sample date rendered as each format option's picker label. */
const FORMAT_SAMPLE_DATE = "2025-09-15T12:00:00Z";

/** Default Status options — the four application statuses (mission wording). */
const DEFAULT_STATUS_OPTIONS: { value: ApplicationStatus; label: string }[] = [
  { value: "applied", label: "Applied" },
  { value: "interview", label: "Interview" },
  { value: "offer", label: "Offer" },
  { value: "rejected", label: "Rejected" },
];

/** Personal Information validation (mirrors the server's name rule). */
const personalInfoSchema = z.object({
  fullName: z.string().trim().min(1, "Name is required"),
});

type InfoFormValues = z.infer<typeof personalInfoSchema>;

/** Change Password validation — the same rules the auth screens use. */
const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    newPassword: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(1, "Please confirm your new password"),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type PasswordFormValues = z.infer<typeof changePasswordSchema>;

function initialsOf(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

/**
 * Sheets mount only while open (`{open ? <Sheet/> : null}` in the screen),
 * so each mount starts from the current profile — no reset-on-open
 * effects (the react-hooks set-state-in-effect rule).
 */

/** Personal Information sheet: name editable, email shown as the identity. */
function PersonalInfoSheet({
  name,
  email,
  saving,
  saveError,
  onClose,
  onSave,
}: {
  name: string;
  email: string;
  saving: boolean;
  saveError: string | null;
  onClose: () => void;
  /** Persist the name; true on success (the sheet closes on success only). */
  onSave: (fullName: string) => Promise<boolean>;
}) {
  const { control, handleSubmit } = useForm<InfoFormValues>({
    resolver: zodResolver(personalInfoSchema),
    defaultValues: { fullName: name },
  });

  return (
    <BottomSheet
      visible
      onClose={() => {
        if (!saving) {
          onClose();
        }
      }}
    >
      <Text style={styles.sheetTitle}>Personal Information</Text>
      <Controller
        control={control}
        name="fullName"
        render={({ field, fieldState }) => (
          <TextField
            label="Full Name"
            leadingIcon={User}
            placeholder="Your name"
            autoComplete="name"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
          />
        )}
      />
      <TextField
        label="Email"
        leadingIcon={Mail}
        value={email}
        editable={false}
        // The email is the Better Auth sign-in identity — shown, not edited.
      />
      <Text style={styles.sheetHint}>
        Your email is used to sign in and can&apos;t be changed here.
      </Text>
      {saveError ? <Text style={styles.sheetError}>{saveError}</Text> : null}
      <Button
        variant="primary"
        fullWidth
        label="Save Changes"
        style={styles.sheetSave}
        loading={saving}
        disabled={saving}
        onPress={handleSubmit(async (values) => {
          await onSave(values.fullName.trim());
        })}
      />
    </BottomSheet>
  );
}

/** Change Password sheet: current + new + confirm against Better Auth. */
function PasswordSheet({
  onClose,
  onSave,
}: {
  onClose: () => void;
  /** Runs the auth change; returns a user-presentable message on failure. */
  onSave: (values: { currentPassword: string; newPassword: string }) => Promise<string | null>;
}) {
  const [saving, setSaving] = useState(false);
  const [sheetError, setSheetError] = useState<string | null>(null);
  const { control, handleSubmit } = useForm<PasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  return (
    <BottomSheet
      visible
      onClose={() => {
        if (!saving) {
          onClose();
        }
      }}
    >
      <Text style={styles.sheetTitle}>Change Password</Text>
      <Controller
        control={control}
        name="currentPassword"
        render={({ field, fieldState }) => (
          <PasswordInput
            label="Current Password"
            leadingIcon={Lock}
            placeholder="Enter your current password"
            autoComplete="current-password"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="newPassword"
        render={({ field, fieldState }) => (
          <PasswordInput
            label="New Password"
            leadingIcon={Lock}
            placeholder="At least 8 characters"
            autoComplete="new-password"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="confirmPassword"
        render={({ field, fieldState }) => (
          <PasswordInput
            label="Confirm New Password"
            leadingIcon={Lock}
            placeholder="Repeat the new password"
            autoComplete="new-password"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
          />
        )}
      />
      {sheetError ? <Text style={styles.sheetError}>{sheetError}</Text> : null}
      <Button
        variant="primary"
        fullWidth
        label="Change Password"
        style={styles.sheetSave}
        loading={saving}
        disabled={saving}
        onPress={handleSubmit(async (values) => {
          setSaving(true);
          try {
            const message = await onSave({
              currentPassword: values.currentPassword,
              newPassword: values.newPassword,
            });
            setSheetError(message);
          } finally {
            setSaving(false);
          }
        })}
      />
    </BottomSheet>
  );
}

/**
 * Preference picker sheet — one radio choice persisted through
 * `PATCH /profile` (the Date Format / Default Status / Default Sort rows
 * all render this; the option labels carry each row's preview).
 */
function PreferencePickerSheet({
  title,
  options,
  currentValue,
  saving,
  saveError,
  onClose,
  onSave,
}: {
  title: string;
  options: { value: string; label: string }[];
  currentValue: string | undefined;
  saving: boolean;
  saveError: string | null;
  onClose: () => void;
  /** Persist the choice; true on success (closes the sheet). */
  onSave: (value: string) => Promise<boolean>;
}) {
  const [selected, setSelected] = useState<string>(currentValue ?? options[0].value);

  return (
    <BottomSheet
      visible
      onClose={() => {
        if (!saving) {
          onClose();
        }
      }}
    >
      <Text style={styles.sheetTitle}>{title}</Text>
      {saveError ? <Text style={styles.sheetError}>{saveError}</Text> : null}
      <RadioSelector options={options} value={selected} onChange={setSelected} />
      <Button
        variant="primary"
        fullWidth
        label="Save"
        style={styles.sheetSave}
        loading={saving}
        disabled={saving}
        onPress={() => {
          void onSave(selected);
        }}
      />
    </BottomSheet>
  );
}

export default function ProfileScreen() {
  const { session, signOut, changePassword } = useSession();
  const {
    profile,
    updating,
    updateError,
    updateProfile,
    avatarAction,
    avatarError,
    changeAvatar,
    removeAvatar,
  } = useProfile();

  const [photoMenuOpen, setPhotoMenuOpen] = useState(false);
  const [infoSheetOpen, setInfoSheetOpen] = useState(false);
  const [passwordSheetOpen, setPasswordSheetOpen] = useState(false);
  const [dateFormatSheetOpen, setDateFormatSheetOpen] = useState(false);
  const [statusSheetOpen, setStatusSheetOpen] = useState(false);
  const [sortSheetOpen, setSortSheetOpen] = useState(false);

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

  // Sheet actions stay open (spinner) until the save resolves — closing on
  // success, showing the failure inside the sheet otherwise (the Phase 9.3
  // status-sheet idiom).
  const handleSaveName = async (fullName: string): Promise<boolean> => {
    if (await updateProfile({ fullName })) {
      setInfoSheetOpen(false);
      return true;
    }
    return false;
  };

  const handleSaveDateFormat = async (format: UserDateFormat): Promise<boolean> => {
    if (await updateProfile({ dateFormat: format })) {
      setDateFormatSheetOpen(false);
      return true;
    }
    return false;
  };

  /** Shared by the Default Status and Default Sort pickers. */
  const handleSavePreference = async (patch: UpdateProfileInput): Promise<boolean> => {
    if (await updateProfile(patch)) {
      setStatusSheetOpen(false);
      setSortSheetOpen(false);
      return true;
    }
    return false;
  };

  const handleChangePassword = async ({
    currentPassword,
    newPassword,
  }: {
    currentPassword: string;
    newPassword: string;
  }): Promise<string | null> => {
    const result = await changePassword({ currentPassword, newPassword });
    if (result.ok) {
      setPasswordSheetOpen(false);
      return null;
    }
    return result.message;
  };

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
    <Screen scrollable>
      <View style={styles.container}>
        <ScreenTitleHeader title="Profile" subtitle="Manage your account." />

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
          {/* Tapping the avatar opens the same photo menu. */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Edit profile picture"
            onPress={() => {
              setPhotoMenuOpen(true);
            }}
          >
            <Avatar source={profile?.avatarUrl} initials={initialsOf(name)} size="lg" />
          </Pressable>
          <Text style={styles.name}>{name}</Text>
          <Text style={styles.email}>{email}</Text>
        </Card>

        {/* Preferences — the reference's settings rows, all functional and
          persisted through `PATCH /profile`. Each takes effect where it is
          consumed (dates app-wide, Add Application, Applications sort). */}
        <SectionHeading title="Preferences" />
        <Card style={styles.groupCard}>
          <SettingsCard
            icon={Calendar}
            label="Date Format"
            value={profile?.dateFormat}
            showChevron
            onPress={() => {
              setDateFormatSheetOpen(true);
            }}
            divider
          />
          <SettingsCard
            icon={FileText}
            label="Default Status"
            value={
              profile
                ? DEFAULT_STATUS_OPTIONS.find((option) => option.value === profile.defaultStatus)
                    ?.label
                : undefined
            }
            showChevron
            onPress={() => {
              setStatusSheetOpen(true);
            }}
            divider
          />
          <SettingsCard
            icon={ArrowUpDown}
            label="Default Sort"
            value={
              profile
                ? SORT_ORDER_OPTIONS.find((option) => option.value === profile.defaultSort)?.label
                : undefined
            }
            showChevron
            onPress={() => {
              setSortSheetOpen(true);
            }}
          />
        </Card>

        {/* Account — the identity and security actions. */}
        <SectionHeading title="Account" />
        <Card style={styles.groupCard}>
          <SettingsCard
            icon={User}
            label="Personal Information"
            onPress={() => {
              setInfoSheetOpen(true);
            }}
            divider
          />
          <SettingsCard
            icon={Lock}
            label="Change Password"
            onPress={() => {
              setPasswordSheetOpen(true);
            }}
            divider
          />
          <SettingsCard icon={LogOut} label="Sign Out" danger onPress={handleSignOut} />
        </Card>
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

      {infoSheetOpen ? (
        <PersonalInfoSheet
          name={name}
          email={email}
          saving={updating}
          saveError={updateError}
          onClose={() => {
            setInfoSheetOpen(false);
          }}
          onSave={handleSaveName}
        />
      ) : null}
      {passwordSheetOpen ? (
        <PasswordSheet
          onClose={() => {
            setPasswordSheetOpen(false);
          }}
          onSave={handleChangePassword}
        />
      ) : null}
      {dateFormatSheetOpen ? (
        <PreferencePickerSheet
          title="Date Format"
          // Labels show the format applied to a sample date — the picker
          // previews exactly what every date in the app will look like.
          options={USER_DATE_FORMATS.map((format) => ({
            value: format,
            label: formatDate(FORMAT_SAMPLE_DATE, format),
          }))}
          currentValue={profile?.dateFormat}
          saving={updating}
          saveError={updateError}
          onClose={() => {
            setDateFormatSheetOpen(false);
          }}
          onSave={(value) => handleSaveDateFormat(value as UserDateFormat)}
        />
      ) : null}
      {statusSheetOpen ? (
        <PreferencePickerSheet
          title="Default Status"
          options={DEFAULT_STATUS_OPTIONS}
          currentValue={profile?.defaultStatus}
          saving={updating}
          saveError={updateError}
          onClose={() => {
            setStatusSheetOpen(false);
          }}
          onSave={(value) => handleSavePreference({ defaultStatus: value as ApplicationStatus })}
        />
      ) : null}
      {sortSheetOpen ? (
        <PreferencePickerSheet
          title="Default Sort"
          options={SORT_ORDER_OPTIONS}
          currentValue={profile?.defaultSort}
          saving={updating}
          saveError={updateError}
          onClose={() => {
            setSortSheetOpen(false);
          }}
          onSave={(value) => handleSavePreference({ defaultSort: value as ApplicationSortOrder })}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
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
  // Settings rows carry their own horizontal padding; the group card only
  // clips them into one surface (the dev-catalog grouping idiom).
  groupCard: {
    paddingVertical: 0,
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
  sheetHint: {
    ...typography.caption,
    color: colors.text.tertiary,
  },
  // Breathing space between the sheet's content and its submit button.
  sheetSave: {
    marginTop: space.xl,
  },
  sheetActions: {
    gap: space.sm,
  },
});
