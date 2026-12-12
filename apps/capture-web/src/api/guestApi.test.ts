import { beforeEach, describe, expect, it, vi } from "vitest";

import type { GuestSession } from "./guestApi";
import {
  clearGuestSessionStorage,
  createGuestClient,
  CURRENT_TERMS_VERSION,
  getStoredGuestId,
  getStoredLoginToken,
  GUEST_ID_KEY,
  GUEST_TOKEN_KEY,
  saveGuestSessionToStorage,
} from "./guestApi";

interface Answer {
  status: number;
  body?: unknown;
}

function fakeFetch(...answers: Answer[]) {
  let call = 0;
  return vi.fn<typeof fetch>(() => {
    const answer = answers[Math.min(call, answers.length - 1)] ?? {
      status: 500,
    };
    call += 1;
    const body =
      answer.body === undefined
        ? null
        : typeof answer.body === "string"
          ? answer.body
          : JSON.stringify(answer.body);
    return Promise.resolve(
      new Response(body, {
        status: answer.status,
        headers: { "content-type": "application/json" },
      }),
    );
  });
}

beforeEach(() => {
  const store = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, String(value));
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
  });
});

const pendingSession: GuestSession = {
  contributor: {
    id: "11111111-1111-4111-8111-111111111111",
    displayName: "anonymous",
    joinedAt: "2026-11-27T16:00:00.000Z",
    fictional: false,
    verification: "guest",
  },
  tokenCreatedAt: "2026-11-27T16:00:00.000Z",
  completed: false,
  loginToken: "secret-token-123",
};

const completedSession: GuestSession = {
  contributor: {
    id: "11111111-1111-4111-8111-111111111111",
    displayName: "Maite",
    institution: "Boise Basque Center",
    joinedAt: "2026-11-27T16:00:00.000Z",
    fictional: false,
    verification: "guest",
    termsAcceptedVersion: CURRENT_TERMS_VERSION,
  },
  tokenCreatedAt: "2026-11-27T16:00:00.000Z",
  completed: true,
  completedAt: "2026-11-27T16:05:00.000Z",
};

describe("guestApi storage helpers", () => {
  it("saves loginToken and guestId immediately", () => {
    saveGuestSessionToStorage(pendingSession);
    expect(getStoredLoginToken()).toBe("secret-token-123");
    expect(getStoredGuestId()).toBe(pendingSession.contributor.id);

    saveGuestSessionToStorage(completedSession);
    expect(localStorage.getItem(GUEST_TOKEN_KEY)).toBe("secret-token-123");
    expect(localStorage.getItem(GUEST_ID_KEY)).toBe(
      completedSession.contributor.id,
    );
    expect(getStoredGuestId()).toBe(completedSession.contributor.id);

    clearGuestSessionStorage();
    expect(getStoredLoginToken()).toBeNull();
    expect(getStoredGuestId()).toBeNull();
  });
});

describe("createGuestClient", () => {
  it("starts a pending guest account via POST /users/guests", async () => {
    const fetchImpl = fakeFetch({ status: 201, body: pendingSession });
    const api = createGuestClient({ baseUrl: "/api", fetchImpl });

    const session = await api.createPendingGuest();
    expect(fetchImpl.mock.calls[0]?.[0]).toBe("/api/users/guests");
    expect(fetchImpl.mock.calls[0]?.[1]?.method).toBe("POST");
    expect(session.loginToken).toBe("secret-token-123");
    expect(session.completed).toBe(false);
  });

  it("logs in automatically with a stored token via POST /users/guests/login", async () => {
    const fetchImpl = fakeFetch({ status: 200, body: completedSession });
    const api = createGuestClient({ baseUrl: "/api", fetchImpl });

    const session = await api.loginWithToken("secret-token-123");
    expect(fetchImpl.mock.calls[0]?.[0]).toBe("/api/users/guests/login");
    expect(session?.contributor.id).toBe(completedSession.contributor.id);
    expect(session?.contributor.displayName).toBe("Maite");
  });

  it("returns null on 401 when the login token is expired or invalid", async () => {
    const fetchImpl = fakeFetch({
      status: 401,
      body: { error: "Invalid or expired guest login token." },
    });
    const api = createGuestClient({ baseUrl: "/api", fetchImpl });

    const session = await api.loginWithToken("stale-token");
    expect(session).toBeNull();
  });

  it("completes onboarding via PATCH /users/guests/:id with Bearer token", async () => {
    const fetchImpl = fakeFetch({ status: 200, body: completedSession });
    const api = createGuestClient({ baseUrl: "/api", fetchImpl });

    const updated = await api.completeGuestProfile(
      pendingSession.contributor.id,
      "secret-token-123",
      {
        displayName: " Maite ",
        institution: " Boise Basque Center ",
        termsAcceptedVersion: CURRENT_TERMS_VERSION,
      },
    );

    expect(fetchImpl.mock.calls[0]?.[0]).toBe(
      `/api/users/guests/${pendingSession.contributor.id}`,
    );
    const init = fetchImpl.mock.calls[0]?.[1];
    expect(init?.method).toBe("PATCH");
    expect(init?.headers).toMatchObject({
      authorization: "Bearer secret-token-123",
    });
    expect(JSON.parse(init?.body as string)).toEqual({
      displayName: "Maite",
      institution: "Boise Basque Center",
      termsAcceptedVersion: CURRENT_TERMS_VERSION,
    });
    expect(updated.completed).toBe(true);
  });

  it("allows updating institution without changing displayName and sends end-session keepalive", async () => {
    const fetchImpl = fakeFetch({ status: 200, body: completedSession });
    const api = createGuestClient({ baseUrl: "/api", fetchImpl });

    await api.completeGuestProfile(
      pendingSession.contributor.id,
      "secret-token-123",
      { institution: " Boise Basque Center " },
    );
    expect(JSON.parse(fetchImpl.mock.calls[0]?.[1]?.body as string)).toEqual({
      institution: "Boise Basque Center",
    });

    api.endSessionBeacon?.(pendingSession.contributor.id, "secret-token-123");
    expect(fetchImpl.mock.calls[1]?.[0]).toBe(
      `/api/users/guests/${pendingSession.contributor.id}/end-session`,
    );
    expect(fetchImpl.mock.calls[1]?.[1]).toMatchObject({
      method: "POST",
      keepalive: true,
    });
  });

  it("deletes a guest account via DELETE /users/guests/:id", async () => {
    const fetchImpl = fakeFetch({ status: 200, body: { ok: true } });
    const api = createGuestClient({ baseUrl: "/api", fetchImpl });

    const deleted = await api.deleteGuest(
      pendingSession.contributor.id,
      "secret-token-123",
    );
    expect(deleted).toBe(true);
    expect(fetchImpl.mock.calls[0]?.[0]).toBe(
      `/api/users/guests/${pendingSession.contributor.id}`,
    );
    expect(fetchImpl.mock.calls[0]?.[1]?.method).toBe("DELETE");
  });
});
