/**
 * Profile data hook — Stage 9 Phase 9.3 (plan Group 7).
 *
 * Reads the session user's profile through the read-only `ProfileRepository`
 * (one `useFocusEffect` read, the companies-list idiom) and drives the two
 * sanctioned avatar actions: `changeAvatar` (pick image → upload to the
 * dedicated `/profile/avatar` endpoint, whose server-side authorization
 * derives the storage key from the session — D2/D4) and `removeAvatar`
 * (server clears `avatar_key` and deletes the obsolete object).
 *
 * The avatar error surfaces as a user-presentable string (the ApiError
 * message), never as a thrown error — mirrors the form-hook `saveError`
 * idiom (DoD 5). Uploads return the updated profile, so no extra read is
 * needed after a change.
 */
import { useCallback, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";
import * as ImagePicker from "expo-image-picker";

import type { UserProfile } from "@/types";
import type { ProfileRepository } from "@/repositories/interfaces";
import { neonProfileRepository } from "@/repositories/neon";
import { deleteAvatar, uploadAvatar, type PickedImage } from "@/lib/api/storage";

/** Mirrors the server's upload cap — fails fast before a roundtrip. */
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export interface UseProfile {
  /** The session user's profile; null until the first read completes. */
  profile: UserProfile | null;
  /** True while the initial read (or a retry) is in flight. */
  loading: boolean;
  /** Set when a read fails. */
  error: Error | null;
  /** Re-run the read with loading state (retry path). */
  refresh: () => Promise<void>;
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

export function useProfile(
  profileRepository: ProfileRepository = neonProfileRepository,
): UseProfile {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [avatarAction, setAvatarAction] = useState<"change" | "remove" | null>(null);
  const [avatarError, setAvatarError] = useState<string | null>(null);

  // True once any read has completed; while false the loading state shows.
  const hasLoaded = useRef(false);

  const read = useCallback(async () => {
    try {
      setProfile(await profileRepository.getProfile());
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause : new Error(String(cause)));
    } finally {
      if (!hasLoaded.current) {
        hasLoaded.current = true;
        setLoading(false);
      }
    }
  }, [profileRepository]);

  useFocusEffect(
    useCallback(() => {
      void read();
    }, [read]),
  );

  const refresh = useCallback(async () => {
    setLoading(true);
    hasLoaded.current = false;
    await read();
  }, [read]);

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
      setProfile(await uploadAvatar(image));
      return true;
    } catch (cause) {
      setAvatarError(cause instanceof Error ? cause.message : "Couldn't update the avatar.");
      return false;
    } finally {
      setAvatarAction(null);
    }
  }, []);

  const removeAvatar = useCallback(async () => {
    setAvatarAction("remove");
    setAvatarError(null);
    try {
      setProfile(await deleteAvatar());
      return true;
    } catch (cause) {
      setAvatarError(cause instanceof Error ? cause.message : "Couldn't remove the avatar.");
      return false;
    } finally {
      setAvatarAction(null);
    }
  }, []);

  return {
    profile,
    loading,
    error,
    refresh,
    avatarAction,
    avatarError,
    changeAvatar,
    removeAvatar,
  };
}
