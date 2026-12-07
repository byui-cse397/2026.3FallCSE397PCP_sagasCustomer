import type { ReactNode } from "react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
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

export type GuestAuthStatus =
  | "checking"
  | "anonymous"
  | "pending"
  | "authenticated";

export interface GuestAuthContextValue {
  status: GuestAuthStatus;
  guest: Contributor | null;
  loginToken: string | null;
  tokenCreatedAt: string | null;
  error: string | null;
  startOnboarding: () => Promise<GuestSession>;
  completeOnboarding: (input: GuestOnboardingInput) => Promise<GuestSession>;
  abandonPendingAccount: () => Promise<void>;
  signOut: () => void;
}

const GuestAuthContext = createContext<GuestAuthContextValue | null>(null);

interface GuestAuthProviderProps {
  children: ReactNode;
  api?: GuestApi;
}

/**
 * Checks for an existing browser login token on mount and auto-logs the guest
 * in on the client side, providing their `contributor` profile and UUID `id`.
 */
export function GuestAuthProvider({
  children,
  api = defaultApi,
}: GuestAuthProviderProps) {
  const [status, setStatus] = useState<GuestAuthStatus>("checking");
  const [guest, setGuest] = useState<Contributor | null>(null);
  const [loginToken, setLoginToken] = useState<string | null>(null);
  const [tokenCreatedAt, setTokenCreatedAt] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const storedToken = getStoredLoginToken();

    if (!storedToken) {
      setStatus("anonymous");
      return;
    }

    api
      .loginWithToken(storedToken)
      .then((session) => {
        if (cancelled) return;
        if (!session) {
          clearGuestSessionStorage();
          setGuest(null);
          setLoginToken(null);
          setTokenCreatedAt(null);
          setStatus("anonymous");
          return;
        }
        saveGuestSessionToStorage(session);
        setGuest(session.contributor);
        setLoginToken(storedToken);
        setTokenCreatedAt(session.tokenCreatedAt);
        setStatus(session.completed ? "authenticated" : "pending");
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(
          err instanceof Error
            ? err.message
            : "Could not verify saved guest session.",
        );
        setStatus("anonymous");
      });

    return () => {
      cancelled = true;
    };
  }, [api]);

  const startOnboarding = useCallback(async () => {
    setError(null);
    const session = await api.createPendingGuest();
    const issuedToken = session.loginToken ?? getStoredLoginToken();
    saveGuestSessionToStorage(session);
    setGuest(session.contributor);
    setLoginToken(issuedToken);
    setTokenCreatedAt(session.tokenCreatedAt);
    setStatus(session.completed ? "authenticated" : "pending");
    return session;
  }, [api]);

  const completeOnboarding = useCallback(
    async (input: GuestOnboardingInput) => {
      if (!guest || !loginToken) {
        throw new Error("No active guest session to complete.");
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
      setStatus("authenticated");
      return session;
    },
    [api, guest, loginToken],
  );

  const abandonPendingAccount = useCallback(async () => {
    if (guest && loginToken) {
      try {
        await api.deleteGuest(guest.id, loginToken);
      } catch {
        // Ignore deletion errors if already expired or server unavailable.
      }
    }
    clearGuestSessionStorage();
    setGuest(null);
    setLoginToken(null);
    setTokenCreatedAt(null);
    setError(null);
    setStatus("anonymous");
  }, [api, guest, loginToken]);

  const signOut = useCallback(() => {
    clearGuestSessionStorage();
    setGuest(null);
    setLoginToken(null);
    setTokenCreatedAt(null);
    setError(null);
    setStatus("anonymous");
  }, []);

  const value = useMemo<GuestAuthContextValue>(
    () => ({
      status,
      guest,
      loginToken,
      tokenCreatedAt,
      error,
      startOnboarding,
      completeOnboarding,
      abandonPendingAccount,
      signOut,
    }),
    [
      status,
      guest,
      loginToken,
      tokenCreatedAt,
      error,
      startOnboarding,
      completeOnboarding,
      abandonPendingAccount,
      signOut,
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
