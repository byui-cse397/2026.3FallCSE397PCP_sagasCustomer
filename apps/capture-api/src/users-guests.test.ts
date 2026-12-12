import { randomUUID } from "node:crypto";
import type { Server } from "node:http";
import express from "express";
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { contributor } from "@sagas/contracts";

import type {
  DbQueryable,
  GuestUserRow,
  QueryResult,
} from "./api-routes/users-guests";
import {
  createGuestsRouter,
  purgeExpiredPendingGuests,
  purgeUnusedGuestAccounts,
} from "./api-routes/users-guests";

// `./api-routes/users-guests` instantiates a default router with `pool` from
// `./db`, which throws at import time when `DATABASE_URL` is unset (e.g. CI).
// Mock `./db` so the `InMemoryGuestDb` suite runs without a Postgres connection.
vi.mock("./db", () => ({
  pool: {
    query: () => {
      throw new Error(
        "Real Postgres pool should not be called in InMemoryGuestDb tests.",
      );
    },
  },
}));

interface GuestSessionPayload {
  contributor: {
    id: string;
    displayName: string;
    institution?: string;
    joinedAt: string;
    fictional: boolean;
    verification: "guest" | "verified";
    termsAcceptedVersion?: string;
  };
  tokenCreatedAt: string;
  completed: boolean;
  completedAt?: string;
  loginToken?: string;
}

/**
 * In-memory stand-in for the `guest_users` Postgres table so every HTTP
 * handler and 24-hour cleanup rule runs end-to-end without requiring Docker.
 */
class InMemoryGuestDb implements DbQueryable {
  rows = new Map<string, GuestUserRow>();
  recordsByContributor = new Set<string>();

  query<T extends Record<string, unknown>>(
    text: string,
    values: unknown[] = [],
  ): Promise<QueryResult<T>> {
    const sql = text.replace(/\s+/g, " ").trim().toLowerCase();
    const cutoff = Date.now() - 24 * 60 * 60 * 1000;
    const isAlive = (row: GuestUserRow) =>
      row.completed_at !== null ||
      new Date(row.joined_at).getTime() >= cutoff ||
      this.recordsByContributor.has(row.id);

    if (sql.startsWith("delete from guest_users where completed_at is null")) {
      const checksCutoff = sql.includes("joined_at <");
      const deleted: { id: string }[] = [];
      for (const [id, row] of this.rows.entries()) {
        const expired =
          !checksCutoff || new Date(row.joined_at).getTime() < cutoff;
        if (
          row.completed_at === null &&
          expired &&
          !this.recordsByContributor.has(id)
        ) {
          this.rows.delete(id);
          deleted.push({ id });
        }
      }
      return Promise.resolve({ rows: deleted as unknown as T[] });
    }

    if (sql.startsWith("insert into guest_users")) {
      const [
        displayName,
        institution,
        termsAcceptedVersion,
        loginToken,
        hasModifiedInfo,
      ] = values as [
        string,
        string | null,
        string | null,
        string,
        boolean | undefined,
      ];
      const now = new Date();
      const row: GuestUserRow = {
        id: randomUUID(),
        display_name: displayName,
        institution,
        joined_at: now,
        fictional: false,
        verification: "guest",
        terms_accepted_version: termsAcceptedVersion,
        login_token: loginToken,
        token_created_at: now,
        completed_at: hasModifiedInfo ? now : null,
      };
      this.rows.set(row.id, row);
      return Promise.resolve({ rows: [{ ...row }] as unknown as T[] });
    }

    if (sql.includes("where login_token = $1")) {
      const token = values[0] as string;
      const found = [...this.rows.values()].find(
        (r) => r.login_token === token && isAlive(r),
      );
      return Promise.resolve({
        rows: (found ? [{ ...found }] : []) as unknown as T[],
      });
    }

    if (sql.startsWith("select") && sql.includes("where id = $1::uuid")) {
      const id = values[0] as string;
      const found = this.rows.get(id);
      if (!found) {
        return Promise.resolve({ rows: [] });
      }
      const enforcesExpiry = sql.includes("joined_at >=");
      if (enforcesExpiry && !isAlive(found)) {
        return Promise.resolve({ rows: [] });
      }
      return Promise.resolve({ rows: [{ ...found }] as unknown as T[] });
    }

    if (sql.startsWith("update guest_users set display_name = $1")) {
      const [displayName, institution, termsVersion, id] = values as [
        string,
        string | null,
        string | null,
        string,
      ];
      const current = this.rows.get(id);
      if (!current) return Promise.resolve({ rows: [] });
      const updated: GuestUserRow = {
        ...current,
        display_name: displayName,
        institution,
        terms_accepted_version: termsVersion,
        completed_at: current.completed_at ?? new Date(),
      };
      this.rows.set(id, updated);
      return Promise.resolve({ rows: [{ ...updated }] as unknown as T[] });
    }

    if (sql.startsWith("update guest_users set login_token = $1")) {
      const [nextToken, id] = values as [string, string];
      const current = this.rows.get(id);
      if (!current) return Promise.resolve({ rows: [] });
      const updated: GuestUserRow = {
        ...current,
        login_token: nextToken,
        token_created_at: new Date(),
      };
      this.rows.set(id, updated);
      return Promise.resolve({ rows: [{ ...updated }] as unknown as T[] });
    }

    if (
      sql.startsWith(
        "delete from guest_users where id = $1::uuid and completed_at is null",
      )
    ) {
      const id = values[0] as string;
      const row = this.rows.get(id);
      if (row?.completed_at === null && !this.recordsByContributor.has(id)) {
        this.rows.delete(id);
        return Promise.resolve({ rows: [{ id }] as unknown as T[] });
      }
      return Promise.resolve({ rows: [] });
    }

    if (sql.startsWith("delete from guest_users where id = $1::uuid")) {
      const id = values[0] as string;
      this.rows.delete(id);
      return Promise.resolve({ rows: [] });
    }

    throw new Error(`Unhandled SQL in InMemoryGuestDb: ${sql}`);
  }
}

describe("Guest Users API (/users/guests)", () => {
  const db = new InMemoryGuestDb();
  let server: Server;
  let apiUrl = "";

  beforeAll(async () => {
    const app = express();
    app.use(express.json());
    app.use("/users/guests", createGuestsRouter(db));
    await new Promise<void>((resolve) => {
      server = app.listen(0, "127.0.0.1", () => {
        const address = server.address();
        if (typeof address === "object" && address !== null) {
          apiUrl = `http://127.0.0.1:${address.port}/users/guests`;
        }
        resolve();
      });
    });
  });

  afterAll(async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  });

  beforeEach(() => {
    db.rows.clear();
    db.recordsByContributor.clear();
  });

  it("creates an anonymous guest profile with UUID, login token, and timestamps", async () => {
    const res = await fetch(apiUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({}),
    });

    expect(res.status).toBe(201);
    const data = (await res.json()) as GuestSessionPayload;
    expect(data.contributor.id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
    );
    expect(data.contributor.displayName).toBe("anonymous");
    expect(data.contributor.verification).toBe("guest");
    expect(data.contributor.fictional).toBe(false);
    expect(contributor.safeParse(data.contributor).success).toBe(true);
    expect(data.loginToken).toBeTruthy();
    expect(data.tokenCreatedAt).toBeTruthy();
    expect(data.completed).toBe(false);
  });

  it("authenticates an existing browser token via POST /login and GET /me without leaking token", async () => {
    const createRes = await fetch(apiUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        displayName: "Maite",
        institution: "Boise Basque Center",
        termsAcceptedVersion: "provisional-0.2",
      }),
    });
    const created = (await createRes.json()) as GuestSessionPayload;
    expect(created.completed).toBe(true);

    const loginRes = await fetch(`${apiUrl}/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ loginToken: created.loginToken }),
    });
    expect(loginRes.status).toBe(200);
    const loggedIn = (await loginRes.json()) as GuestSessionPayload;
    expect(loggedIn.contributor.id).toBe(created.contributor.id);
    expect(loggedIn.contributor.displayName).toBe("Maite");
    expect(loggedIn.loginToken).toBeUndefined();

    const meRes = await fetch(`${apiUrl}/me`, {
      headers: { authorization: `Bearer ${created.loginToken}` },
    });
    expect(meRes.status).toBe(200);
    const me = (await meRes.json()) as GuestSessionPayload;
    expect(me.contributor.id).toBe(created.contributor.id);
  });

  it("updates profile via PATCH /:id without requiring a display name change", async () => {
    const startRes = await fetch(apiUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({}),
    });
    const started = (await startRes.json()) as GuestSessionPayload;
    const id = started.contributor.id;
    const token = started.loginToken ?? "";

    // Updating institution while keeping displayName as "anonymous" succeeds
    const keepAnonRes = await fetch(`${apiUrl}/${id}`, {
      method: "PATCH",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        displayName: "   ",
        institution: "County Historical Society",
      }),
    });
    expect(keepAnonRes.status).toBe(200);
    const keptAnon = (await keepAnonRes.json()) as GuestSessionPayload;
    expect(keptAnon.completed).toBe(true);
    expect(keptAnon.contributor.displayName).toBe("anonymous");
    expect(keptAnon.contributor.institution).toBe("County Historical Society");

    // Wrong token should still be forbidden
    const forbiddenRes = await fetch(`${apiUrl}/${id}`, {
      method: "PATCH",
      headers: {
        "content-type": "application/json",
        authorization: "Bearer wrong-token",
      },
      body: JSON.stringify({ displayName: "Kepa" }),
    });
    expect(forbiddenRes.status).toBe(403);

    // Optional custom displayName update
    const completeRes = await fetch(`${apiUrl}/${id}`, {
      method: "PATCH",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        displayName: "Kepa",
        institution: "County Historical Society",
        termsAcceptedVersion: "provisional-0.2",
      }),
    });
    expect(completeRes.status).toBe(200);
    const completed = (await completeRes.json()) as GuestSessionPayload;
    expect(completed.completed).toBe(true);
    expect(completed.completedAt).toBeTruthy();
    expect(completed.contributor.displayName).toBe("Kepa");
    expect(completed.contributor.institution).toBe("County Historical Society");
    expect(completed.contributor.termsAcceptedVersion).toBe("provisional-0.2");
  });

  it("immediately deletes unmodified accounts with no records on end-session and cleanup run, while preserving accounts with records or profile info", async () => {
    const unusedRes = await fetch(apiUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({}),
    });
    const unused = (await unusedRes.json()) as GuestSessionPayload;

    const withRecordRes = await fetch(apiUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({}),
    });
    const withRecord = (await withRecordRes.json()) as GuestSessionPayload;
    db.recordsByContributor.add(withRecord.contributor.id);

    const modifiedRes = await fetch(apiUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ institution: "Boise Basque Center" }),
    });
    const modified = (await modifiedRes.json()) as GuestSessionPayload;

    // end-session deletes unused anonymous account
    const endUnusedRes = await fetch(
      `${apiUrl}/${unused.contributor.id}/end-session`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ loginToken: unused.loginToken }),
      },
    );
    expect(endUnusedRes.status).toBe(200);
    expect((await endUnusedRes.json()) as { deleted: boolean }).toMatchObject({
      deleted: true,
    });
    expect(db.rows.has(unused.contributor.id)).toBe(false);

    // end-session preserves anonymous account that has records
    const endWithRecordRes = await fetch(
      `${apiUrl}/${withRecord.contributor.id}/end-session`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ loginToken: withRecord.loginToken }),
      },
    );
    expect(endWithRecordRes.status).toBe(200);
    expect(
      (await endWithRecordRes.json()) as { deleted: boolean },
    ).toMatchObject({ deleted: false });
    expect(db.rows.has(withRecord.contributor.id)).toBe(true);

    // Cleanup run removes another unused anonymous account immediately while keeping withRecord and modified
    const anotherUnusedRes = await fetch(apiUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({}),
    });
    const anotherUnused =
      (await anotherUnusedRes.json()) as GuestSessionPayload;

    const purged = await purgeUnusedGuestAccounts(db);
    expect(purged).toEqual([anotherUnused.contributor.id]);
    expect(db.rows.has(anotherUnused.contributor.id)).toBe(false);
    expect(db.rows.has(withRecord.contributor.id)).toBe(true);
    expect(db.rows.has(modified.contributor.id)).toBe(true);
  });

  it("returns public Contributor profile without loginToken via GET /:id", async () => {
    const createRes = await fetch(apiUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ displayName: "Itxaso" }),
    });
    const created = (await createRes.json()) as GuestSessionPayload;

    const getRes = await fetch(`${apiUrl}/${created.contributor.id}`);
    expect(getRes.status).toBe(200);
    const body = (await getRes.json()) as Record<string, unknown>;
    expect(body.displayName).toBe("Itxaso");
    expect(body.loginToken).toBeUndefined();
    expect(contributor.safeParse(body).success).toBe(true);
  });

  it("rotates login tokens and deletes accounts", async () => {
    const createRes = await fetch(apiUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ displayName: "Domingo" }),
    });
    const created = (await createRes.json()) as GuestSessionPayload;
    const id = created.contributor.id;
    const oldToken = created.loginToken ?? "";

    const rotateRes = await fetch(`${apiUrl}/${id}/token`, {
      method: "POST",
      headers: { authorization: `Bearer ${oldToken}` },
    });
    expect(rotateRes.status).toBe(200);
    const rotated = (await rotateRes.json()) as GuestSessionPayload;
    expect(rotated.loginToken).toBeTruthy();
    expect(rotated.loginToken).not.toBe(oldToken);

    // Old token should no longer work
    const staleLogin = await fetch(`${apiUrl}/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ loginToken: oldToken }),
    });
    expect(staleLogin.status).toBe(401);

    // Delete with new token
    const deleteRes = await fetch(`${apiUrl}/${id}`, {
      method: "DELETE",
      headers: { authorization: `Bearer ${rotated.loginToken}` },
    });
    expect(deleteRes.status).toBe(200);

    const afterDelete = await fetch(`${apiUrl}/${id}`);
    expect(afterDelete.status).toBe(404);
  });

  it("auto-deletes unfinished guest profiles older than 24 hours while preserving completed ones", async () => {
    const staleDate = new Date(Date.now() - 25 * 60 * 60 * 1000);
    const recentDate = new Date(Date.now() - 2 * 60 * 60 * 1000);

    const pendingExpiredId = randomUUID();
    const pendingRecentId = randomUUID();
    const completedOldId = randomUUID();

    db.rows.set(pendingExpiredId, {
      id: pendingExpiredId,
      display_name: null,
      institution: null,
      joined_at: staleDate,
      fictional: false,
      verification: "guest",
      terms_accepted_version: null,
      login_token: "expired-pending-token",
      token_created_at: staleDate,
      completed_at: null,
    });

    db.rows.set(pendingRecentId, {
      id: pendingRecentId,
      display_name: null,
      institution: null,
      joined_at: recentDate,
      fictional: false,
      verification: "guest",
      terms_accepted_version: null,
      login_token: "recent-pending-token",
      token_created_at: recentDate,
      completed_at: null,
    });

    db.rows.set(completedOldId, {
      id: completedOldId,
      display_name: "Marisol",
      institution: null,
      joined_at: staleDate,
      fictional: false,
      verification: "guest",
      terms_accepted_version: "provisional-0.2",
      login_token: "completed-old-token",
      token_created_at: staleDate,
      completed_at: staleDate,
    });

    const deletedIds = await purgeExpiredPendingGuests(db);
    expect(deletedIds).toEqual([pendingExpiredId]);
    expect(db.rows.has(pendingExpiredId)).toBe(false);
    expect(db.rows.has(pendingRecentId)).toBe(true);
    expect(db.rows.has(completedOldId)).toBe(true);

    // Attempting login with expired pending token fails with 401
    const expiredLoginRes = await fetch(`${apiUrl}/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ loginToken: "expired-pending-token" }),
    });
    expect(expiredLoginRes.status).toBe(401);
  });
});

const liveBase = process.env.CAPTURE_API_URL ?? "";

describe.skipIf(!liveBase)(
  "Guest Users API against a running capture-api server",
  () => {
    it("creates, completes, logs in, and deletes a guest profile over HTTP", async () => {
      const createRes = await fetch(`${liveBase}/users/guests`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({}),
      });
      expect(createRes.status).toBe(201);
      const created = (await createRes.json()) as GuestSessionPayload;
      const token = created.loginToken ?? "";
      expect(token).toBeTruthy();

      const completeRes = await fetch(
        `${liveBase}/users/guests/${created.contributor.id}`,
        {
          method: "PATCH",
          headers: {
            "content-type": "application/json",
            authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            displayName: "Integration Guest",
            termsAcceptedVersion: "provisional-0.2",
          }),
        },
      );
      expect(completeRes.status).toBe(200);

      const loginRes = await fetch(`${liveBase}/users/guests/login`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ loginToken: token }),
      });
      expect(loginRes.status).toBe(200);

      const deleteRes = await fetch(
        `${liveBase}/users/guests/${created.contributor.id}`,
        {
          method: "DELETE",
          headers: { authorization: `Bearer ${token}` },
        },
      );
      expect(deleteRes.status).toBe(200);
    });
  },
);
