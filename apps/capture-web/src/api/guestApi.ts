import type { Contributor } from "@sagas/contracts";

export const GUEST_TOKEN_KEY = "sagas.guestToken";
export const GUEST_ID_KEY = "sagas.guestId";
export const CURRENT_TERMS_VERSION = "provisional-0.2";

export interface GuestOnboardingInput {
  displayName?: string;
  institution?: string;
  termsAcceptedVersion?: string;
}

export interface GuestSession {
  contributor: Contributor;
  tokenCreatedAt: string;
  completed: boolean;
  completedAt?: string;
  loginToken?: string;
}

type Fetch = typeof fetch;

function hasStorage(): boolean {
  return typeof localStorage !== "undefined";
}

export function getStoredLoginToken(): string | null {
  if (!hasStorage()) return null;
  const token = localStorage.getItem(GUEST_TOKEN_KEY)?.trim();
  if (!token) return null;
  return token;
}

export function getStoredGuestId(): string | null {
  if (!hasStorage()) return null;
  const id = localStorage.getItem(GUEST_ID_KEY)?.trim();
  if (!id) return null;
  return id;
}

export function saveGuestSessionToStorage(session: GuestSession): void {
  if (!hasStorage()) return;
  if (session.loginToken) {
    localStorage.setItem(GUEST_TOKEN_KEY, session.loginToken);
  }
  if (session.contributor.id) {
    localStorage.setItem(GUEST_ID_KEY, session.contributor.id);
  }
}

export function clearGuestSessionStorage(): void {
  if (!hasStorage()) return;
  localStorage.removeItem(GUEST_TOKEN_KEY);
  localStorage.removeItem(GUEST_ID_KEY);
}

async function readErrorMessage(
  response: Response,
  fallback: string,
): Promise<string> {
  try {
    const body = (await response.json()) as { error?: unknown };
    if (typeof body.error === "string" && body.error.trim()) {
      return body.error;
    }
  } catch {
    // Ignore non-JSON error responses.
  }
  return fallback;
}

export interface GuestApi {
  createPendingGuest(
    initial?: Partial<GuestOnboardingInput>,
  ): Promise<GuestSession>;
  loginWithToken(loginToken: string): Promise<GuestSession | null>;
  getCurrentGuest(loginToken: string): Promise<GuestSession | null>;
  completeGuestProfile(
    id: string,
    loginToken: string,
    input: GuestOnboardingInput,
  ): Promise<GuestSession>;
  endSessionBeacon?(id: string, loginToken: string): void;
  deleteGuest(id: string, loginToken: string): Promise<boolean>;
}

/**
 * Builds the client for `/users/guests` endpoints on capture-api.
 */
export function createGuestClient({
  baseUrl = "/api",
  fetchImpl = (...args: Parameters<Fetch>) => fetch(...args),
}: { baseUrl?: string; fetchImpl?: Fetch } = {}): GuestApi {
  return {
    async createPendingGuest(initial = {}) {
      const response = await fetchImpl(`${baseUrl}/users/guests`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          accept: "application/json",
        },
        body: JSON.stringify(initial),
      });
      if (!response.ok) {
        throw new Error(
          await readErrorMessage(
            response,
            `Could not start guest account (${response.status}).`,
          ),
        );
      }
      return (await response.json()) as GuestSession;
    },

    async loginWithToken(loginToken) {
      const response = await fetchImpl(`${baseUrl}/users/guests/login`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          accept: "application/json",
        },
        body: JSON.stringify({ loginToken }),
      });
      if (response.status === 401 || response.status === 404) {
        return null;
      }
      if (!response.ok) {
        throw new Error(
          await readErrorMessage(
            response,
            `Auto-login failed (${response.status}).`,
          ),
        );
      }
      return (await response.json()) as GuestSession;
    },

    async getCurrentGuest(loginToken) {
      const response = await fetchImpl(`${baseUrl}/users/guests/me`, {
        headers: {
          accept: "application/json",
          authorization: `Bearer ${loginToken}`,
        },
      });
      if (response.status === 401 || response.status === 404) {
        return null;
      }
      if (!response.ok) {
        throw new Error(
          await readErrorMessage(
            response,
            `Could not verify guest session (${response.status}).`,
          ),
        );
      }
      return (await response.json()) as GuestSession;
    },

    async completeGuestProfile(id, loginToken, input) {
      const response = await fetchImpl(
        `${baseUrl}/users/guests/${encodeURIComponent(id)}`,
        {
          method: "PATCH",
          headers: {
            "content-type": "application/json",
            accept: "application/json",
            authorization: `Bearer ${loginToken}`,
          },
          body: JSON.stringify({
            ...(input.displayName?.trim()
              ? { displayName: input.displayName.trim() }
              : {}),
            ...(input.institution?.trim()
              ? { institution: input.institution.trim() }
              : {}),
            ...(input.termsAcceptedVersion
              ? { termsAcceptedVersion: input.termsAcceptedVersion }
              : {}),
          }),
        },
      );
      if (!response.ok) {
        throw new Error(
          await readErrorMessage(
            response,
            `Could not complete guest profile (${response.status}).`,
          ),
        );
      }
      return (await response.json()) as GuestSession;
    },

    endSessionBeacon(id, loginToken) {
      const url = `${baseUrl}/users/guests/${encodeURIComponent(id)}/end-session`;
      const payload = JSON.stringify({ loginToken });
      if (
        typeof navigator !== "undefined" &&
        typeof navigator.sendBeacon === "function"
      ) {
        const blob = new Blob([payload], { type: "application/json" });
        if (navigator.sendBeacon(url, blob)) {
          return;
        }
      }
      void fetchImpl(url, {
        method: "POST",
        keepalive: true,
        headers: {
          "content-type": "application/json",
          accept: "application/json",
        },
        body: payload,
      }).catch(() => undefined);
    },

    async deleteGuest(id, loginToken) {
      const response = await fetchImpl(
        `${baseUrl}/users/guests/${encodeURIComponent(id)}`,
        {
          method: "DELETE",
          headers: {
            accept: "application/json",
            authorization: `Bearer ${loginToken}`,
          },
        },
      );
      return response.ok;
    },
  };
}

export const guestApi: GuestApi = createGuestClient();
