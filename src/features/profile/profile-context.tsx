/**
 * Profile data provider — Stage 9 UI pass (user request, 2026-12-05).
 *
 * Replaces the screen-local `useProfile` hook with a context provider
 * mounted at the root: the profile is loaded once per session and shared —
 * the Profile tab edits it, and every screen that renders dates reads the
 * profile's `dateFormat` from here (`formatDate(iso, dateFormat)`).
 *
 * Read/mutation behavior is the use-profile.ts idiom it replaces:
 * - reads through the `ProfileRepository` interface (neon default, mock
 *   injectable), never mock data arrays;
 * - mutations swap the local state from the server's response in one
 *   roundtrip (`PATCH /profile` and both avatar actions return the
 *   updated profile);
 * - failures surface as user-presentable strings (`updateError`,
 *   `avatarError`), never thrown — the form-hook `saveError` idiom (DoD 5).
 *
 * The avatar write path stays the Phase 9.3 one: upload through the
 * dedicated server-authorized `/profile/avatar` endpoint, the storage key
 * derived server-side from the session (D2/D4).
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import * as ImagePicker from "expo-image-picker";

import type { UpdateProfileInput, UserProfile } from "@/types";
import type { ProfileRepository } from "@/repositories/interfaces";
import { neonProfileRepository } from "@/repositories/neon";
import { deleteAvatar, uploadAvatar, type PickedImage } from "@/lib/api/storage";
import { useSession } from "@/features/auth";

/** Mirrors the server's upload cap — fails fast before a roundtrip. */
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

interface ProfileContextValue {
  /** The session user's profile; null while loading or signed out. */
  profile: UserProfile | null;
  /** True while the initial read (or a retry) is in flight. */
  loading: boolean;
  /** Set when a read fails. */
  error: Error | null;
  /** Re-run the read with loading state (retry path). */
  refresh: () => Promise<void>;
  /** True while `updateProfile` is in flight (the sheets' spinner). */
  updating: boolean;
  /** User-presentable failure from the last profile update (DoD 5). */
  updateError: string | null;
  /** Persist a name/date-format change; true on success. */
  updateProfile: (input: UpdateProfileInput) => Promise<boolean>;
  /** Which avatar action is in flight (null when idle) — the sheet's
   * spinner shows only on the tapped option (user QA, 2026-12-05). */
  avatarAction: "change" | "remove" | null;
  /** User-presentable failure from the last avatar action (DoD 5). */
  avatarError: string | null;
  /** Pick an image and upload it as the session user's avatar; true on success. */
  changeAvatar: () => Promise<boolean>;
  /** Remove the avatar (server deletes the object and clears the key); true on success. */
  removeAvatar: () => Promise<boolean>;
}

const ProfileContext = createContext<ProfileContextValue | null>(null);

export function ProfileProvider({
  children,
  profileRepository = neonProfileRepository,
}: {
  children: ReactNode;
  /** Injectable for the dev-catalog / future mock-based exercise. */
  profileRepository?: ProfileRepository;
}) {
  const { session } = useSession();
  const userId = session?.userId ?? null;

  /**
   * The loaded read, tagged with the session it belongs to. The profile,
   * loading, and error values are DERIVED from it against the current
   * session — so a sign-out (or an account switch) invalidates the old
   * read during render, with no reset-state-in-effect anywhere. Mutations
   * swap this state from the server's response in one roundtrip.
   */
  const [loaded, setLoaded] = useState<{
    userId: string;
    profile: UserProfile | null;
    error: Error | null;
  } | null>(null);
  const [updating, setUpdating] = useState(false);
  const [updateError, setUpdateError] = useState<string | null>(null);
  const [avatarAction, setAvatarAction] = useState<"change" | "remove" | null>(null);
  const [avatarError, setAvatarError] = useState<string | null>(null);

  const current = loaded != null && loaded.userId === userId ? loaded : null;
  const profile = current?.profile ?? null;
  const error = current?.error ?? null;
  const loading = userId != null && current == null;

  // One read per session: when the user signs in (persisted session
  // restored or fresh sign-in) the profile loads. All setState calls run
  // in async continuations, never synchronously in the effect body.
  useEffect(() => {
    if (!userId) {
      return;
    }
    let active = true;
    profileRepository
      .getProfile()
      .then((loadedProfile) => {
        if (active) {
          setLoaded({ userId, profile: loadedProfile, error: null });
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          setLoaded({
            userId,
            profile: null,
            error: cause instanceof Error ? cause : new Error(String(cause)),
          });
        }
      });
    return () => {
      active = false;
    };
  }, [userId, profileRepository]);

  const refresh = useCallback(async (): Promise<void> => {
    if (!userId) {
      return;
    }
    setLoaded(null); // Derives back to loading for the retry.
    try {
      const loadedProfile = await profileRepository.getProfile();
      setLoaded({ userId, profile: loadedProfile, error: null });
    } catch (cause) {
      setLoaded({
        userId,
        profile: null,
        error: cause instanceof Error ? cause : new Error(String(cause)),
      });
    }
  }, [userId, profileRepository]);

  const updateProfile = useCallback(
    async (input: UpdateProfileInput): Promise<boolean> => {
      if (!userId) {
        return false;
      }
      setUpdating(true);
      setUpdateError(null);
      try {
        const updated = await profileRepository.update(input);
        setLoaded({ userId, profile: updated, error: null });
        return true;
      } catch (cause) {
        setUpdateError(cause instanceof Error ? cause.message : "Couldn't update your profile.");
        return false;
      } finally {
        setUpdating(false);
      }
    },
    [userId, profileRepository],
  );

  const changeAvatar = useCallback(async () => {
    setAvatarAction("change");
    setAvatarError(null);
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setAvatarError("Photo access was denied. Enable it in Settings to set an avatar.");
        return false;
      }
      const pick = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
        base64: true,
        exif: false,
      });
      if (pick.canceled || pick.assets.length === 0) {
        return false; // User backed out — no error.
      }
      const [asset] = pick.assets;
      if (asset.fileSize != null && asset.fileSize > MAX_IMAGE_BYTES) {
        setAvatarError("Image is too large. Choose one under 5 MB.");
        return false;
      }
      if (!asset.base64) {
        setAvatarError("Couldn't read the selected image. Try another one.");
        return false;
      }
      // The picker re-encodes edited picks as JPEG/PNG; default the mime
      // type when the platform omits it (the server validates the final say).
      const image: PickedImage = {
        base64: asset.base64,
        mimeType: asset.mimeType ?? "image/jpeg",
      };
      const updated = await uploadAvatar(image);
      if (userId) {
        setLoaded({ userId, profile: updated, error: null });
      }
      return true;
    } catch (cause) {
      setAvatarError(cause instanceof Error ? cause.message : "Couldn't update the avatar.");
      return false;
    } finally {
      setAvatarAction(null);
    }
  }, [userId]);

  const removeAvatar = useCallback(async () => {
    setAvatarAction("remove");
    setAvatarError(null);
    try {
      const updated = await deleteAvatar();
      if (userId) {
        setLoaded({ userId, profile: updated, error: null });
      }
      return true;
    } catch (cause) {
      setAvatarError(cause instanceof Error ? cause.message : "Couldn't remove the avatar.");
      return false;
    } finally {
      setAvatarAction(null);
    }
  }, [userId]);

  const value = useMemo(
    () => ({
      profile,
      loading,
      error,
      refresh,
      updating,
      updateError,
      updateProfile,
      avatarAction,
      avatarError,
      changeAvatar,
      removeAvatar,
    }),
    [
      profile,
      loading,
      error,
      refresh,
      updating,
      updateError,
      updateProfile,
      avatarAction,
      avatarError,
      changeAvatar,
      removeAvatar,
    ],
  );

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfile(): ProfileContextValue {
  const ctx = useContext(ProfileContext);
  if (!ctx) {
    throw new Error("useProfile must be used inside <ProfileProvider>");
  }
  return ctx;
}
