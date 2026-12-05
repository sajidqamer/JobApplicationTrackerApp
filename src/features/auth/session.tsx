import { createContext, useCallback, useContext, useMemo, type ReactNode } from "react";
import { authClient } from "@/lib/auth/client";

/**
 * Real session provider — Stage 8 Phase 8.3 (replaces the Stage 4 mock).
 *
 * Wraps the Better Auth Expo client behind the same minimal shape the mock
 * session exposed (Stage 8 D2): `session` is `{ userId, email, name } | null`,
 * so the route guards and the profile card compile and behave unchanged.
 * Session persistence across restarts is handled by the client's
 * `expoClient` plugin (expo-secure-store); expiration surfaces as the
 * session reverting to null, which the tab-group guard turns into a
 * redirect to sign-in.
 *
 * Email/password only (Stage 8 D7) — no forgot-password, no social sign-in.
 * Screens still read mock repositories for data (D1) until Phase 9.2.
 */

/** Minimal session shape carried over from the Stage 4 mock (D2). */
export interface AppSession {
  userId: string;
  email: string;
  name: string;
}

/** Auth call result: ok, or a user-presentable message for the form. */
export type AuthResult = { ok: true } | { ok: false; message: string };

interface SessionContextValue {
  session: AppSession | null;
  /**
   * True while the persisted session is being restored — route guards hold
   * rendering (splash) instead of flashing sign-in on a cold start.
   */
  sessionPending: boolean;
  /** Email/password sign-in against the auth Function. */
  signIn: (input: { email: string; password: string }) => Promise<AuthResult>;
  /** Email/password registration; signs the new user in on success. */
  signUp: (input: { name: string; email: string; password: string }) => Promise<AuthResult>;
  /**
   * Change the signed-in user's password (Stage 9 UI pass, Profile tab).
   * Better Auth core `/change_password`: the current password is verified
   * server-side and a fresh session is issued on success (the client
   * swaps its stored cookie transparently).
   */
  changePassword: (input: { currentPassword: string; newPassword: string }) => Promise<AuthResult>;
  signOut: () => Promise<void>;
}

const SessionContext = createContext<SessionContextValue | null>(null);

/** Better Auth error codes worth a friendlier message than the raw one. */
const AUTH_ERROR_MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "Invalid email or password",
  USER_ALREADY_EXISTS: "An account with this email already exists",
  PASSWORD_TOO_SHORT: "Password must be at least 8 characters",
  USER_NOT_FOUND: "Invalid email or password",
  // Change-password failures (Stage 9 UI pass): the current password is
  // re-verified server-side, so a typo there is a handled case.
  INVALID_PASSWORD: "Your current password is incorrect.",
};

/** Fetch-level failure (network down, DNS, TLS) — no HTTP response arrived. */
const NETWORK_DOWN = "Could not reach the server. Check your internet connection and try again.";

function toAuthResult(
  error: {
    code?: string;
    message?: string;
    statusText?: string;
    status?: number;
  } | null,
): AuthResult {
  if (!error) {
    return { ok: true };
  }
  const known = error.code ? AUTH_ERROR_MESSAGES[error.code] : undefined;
  // No HTTP status means the request never reached the server (fetch-level
  // failure — network down, DNS, TLS). Surface that explicitly instead of
  // leaking better-fetch's raw message ("fetch failed" and friends).
  const networkDown = error.status === undefined || error.status === 0;
  return {
    ok: false,
    message:
      known ??
      (networkDown
        ? NETWORK_DOWN
        : error.message || error.statusText || "Something went wrong. Please try again."),
  };
}

export function SessionProvider({ children }: { children: ReactNode }) {
  // better-auth/react session hook — backed by the auth Function and
  // hydrated from SecureStore by the expoClient plugin.
  const { data, isPending } = authClient.useSession();

  const session = useMemo<AppSession | null>(
    () => (data ? { userId: data.user.id, email: data.user.email, name: data.user.name } : null),
    [data],
  );

  const signIn = useCallback(
    async ({ email, password }: { email: string; password: string }): Promise<AuthResult> => {
      try {
        const { error } = await authClient.signIn.email({ email, password });
        return toAuthResult(error);
      } catch {
        // better-auth's client normally returns { error } even for fetch-level
        // failures; catch the throw path too so the offline case always
        // surfaces as the friendly message instead of an unhandled rejection.
        return { ok: false, message: NETWORK_DOWN };
      }
    },
    [],
  );

  const signUp = useCallback(
    async ({
      name,
      email,
      password,
    }: {
      name: string;
      email: string;
      password: string;
    }): Promise<AuthResult> => {
      try {
        const { error } = await authClient.signUp.email({ name, email, password });
        return toAuthResult(error);
      } catch {
        return { ok: false, message: NETWORK_DOWN };
      }
    },
    [],
  );

  const signOut = useCallback(async (): Promise<void> => {
    await authClient.signOut();
  }, []);

  const changePassword = useCallback(
    async ({
      currentPassword,
      newPassword,
    }: {
      currentPassword: string;
      newPassword: string;
    }): Promise<AuthResult> => {
      try {
        const { error } = await authClient.changePassword({ currentPassword, newPassword });
        return toAuthResult(error);
      } catch {
        return { ok: false, message: NETWORK_DOWN };
      }
    },
    [],
  );

  const value = useMemo(
    () => ({ session, sessionPending: isPending, signIn, signUp, changePassword, signOut }),
    [session, isPending, signIn, signUp, changePassword, signOut],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionContextValue {
  const ctx = useContext(SessionContext);
  if (!ctx) {
    throw new Error("useSession must be used inside <SessionProvider>");
  }
  return ctx;
}
