import type { ReactNode } from "react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import type { Contributor } from "@sagas/contracts";

import type {
  GuestApi,
  GuestOnboardingInput,
  GuestSession,
} from "../api/guestApi";
import {
  clearGuestSessionStorage,
  guestApi as defaultApi,
  getStoredLoginToken,
  saveGuestSessionToStorage,
} from "../api/guestApi";

export type GuestAuthStatus = "checking" | "authenticated" | "error";

export interface GuestAuthContextValue {
  status: GuestAuthStatus;
  guest: Contributor | null;
  loginToken: string | null;
  tokenCreatedAt: string | null;
  /** True once the guest has saved custom profile details (name, affiliation, or terms). */
  profileCompleted: boolean;
  error: string | null;
  updateProfile: (input: GuestOnboardingInput) => Promise<GuestSession>;
}

const GuestAuthContext = createContext<GuestAuthContextValue | null>(null);

interface GuestAuthProviderProps {
  children: ReactNode;
  api?: GuestApi;
}

/**
 * Automatically ensures every visitor has a guest account (named `anonymous`
 * by default) backed by a browser-stored `loginToken`, and cleans up unmodified
 * accounts with no records when the session ends.
 */
export function GuestAuthProvider({
  children,
  api = defaultApi,
}: GuestAuthProviderProps) {
  const [status, setStatus] = useState<GuestAuthStatus>("checking");
  const [guest, setGuest] = useState<Contributor | null>(null);
  const [loginToken, setLoginToken] = useState<string | null>(null);
  const [tokenCreatedAt, setTokenCreatedAt] = useState<string | null>(null);
  const [profileCompleted, setProfileCompleted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const initPromiseRef = useRef<Promise<{
    session: GuestSession;
    token: string | null;
  }> | null>(null);

  useEffect(() => {
    let cancelled = false;

    const ensureGuestSession = async (): Promise<{
      session: GuestSession;
      token: string | null;
    }> => {
      const storedToken = getStoredLoginToken();
      if (storedToken) {
        const existing = await api.loginWithToken(storedToken);
        if (existing) {
          return { session: existing, token: storedToken };
        }
        clearGuestSessionStorage();
      }
      const created = await api.createPendingGuest();
      const issuedToken = created.loginToken ?? getStoredLoginToken();
      return { session: created, token: issuedToken };
    };

    initPromiseRef.current ??= ensureGuestSession();

    initPromiseRef.current
      .then(({ session, token }) => {
        if (cancelled) return;
        saveGuestSessionToStorage({
          ...session,
          ...(token ? { loginToken: token } : {}),
        });
        setGuest(session.contributor);
        setLoginToken(token);
        setTokenCreatedAt(session.tokenCreatedAt);
        setProfileCompleted(session.completed);
        setError(null);
        setStatus("authenticated");
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        initPromiseRef.current = null;
        setError(
          err instanceof Error
            ? err.message
            : "Could not start anonymous guest session.",
        );
        setStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, [api]);

  useEffect(() => {
    if (!guest || !loginToken || profileCompleted) return;

    const handlePageHide = () => {
      api.endSessionBeacon?.(guest.id, loginToken);
    };

    window.addEventListener("pagehide", handlePageHide);
    return () => window.removeEventListener("pagehide", handlePageHide);
  }, [api, guest, loginToken, profileCompleted]);

  const updateProfile = useCallback(
    async (input: GuestOnboardingInput) => {
      if (!guest || !loginToken) {
        throw new Error("No active guest session to update.");
      }
      setError(null);
      const session = await api.completeGuestProfile(
        guest.id,
        loginToken,
        input,
      );
      saveGuestSessionToStorage({ ...session, loginToken });
      setGuest(session.contributor);
      setTokenCreatedAt(session.tokenCreatedAt);
      setProfileCompleted(session.completed);
      setStatus("authenticated");
      return session;
    },
    [api, guest, loginToken],
  );

  const value = useMemo<GuestAuthContextValue>(
    () => ({
      status,
      guest,
      loginToken,
      tokenCreatedAt,
      profileCompleted,
      error,
      updateProfile,
    }),
    [
      status,
      guest,
      loginToken,
      tokenCreatedAt,
      profileCompleted,
      error,
      updateProfile,
    ],
  );

  return (
    <GuestAuthContext.Provider value={value}>
      {children}
    </GuestAuthContext.Provider>
  );
}

export function useGuestAuth(): GuestAuthContextValue {
  const ctx = useContext(GuestAuthContext);
  if (!ctx) {
    throw new Error("useGuestAuth must be used inside GuestAuthProvider.");
  }
  return ctx;
}

export function useOptionalGuestAuth(): GuestAuthContextValue | null {
  return useContext(GuestAuthContext);
}
