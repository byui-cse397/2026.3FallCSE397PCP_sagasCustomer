import { randomBytes, timingSafeEqual } from "node:crypto";
import express from "express";

import type { Contributor } from "@sagas/contracts";
import { contributor } from "@sagas/contracts";

import { pool } from "../db";

/**
 *  ---------------  *
 *    Guest Users
 *  ---------------  *
 *
 *  Differences from contributor in model.ts:
 *  - ID is set as optional in the safe parse so the database can manage the id colunn as the a primary key
 *  - DisplayName is set as optional but this is so if a user goes away but comes back during creating the guest user account the can resume as long as it's been less then a day.
 *      Unfinished accounts are removed from the database after 24 hours of existing.
 *  - There is the "completed" column in the database that is purely used on this backend for keeping track of pending guest accounts.
 *
 *  Important to note that guest accounts can lose persistence through them clearing cookies. The tokens will refresh currently with every login. With a large user base this may
 *    need to change to a periodic update every so often.
 */

////////////////////////////
//  HTTP Routers          //
////////////////////////////

const guestsRouter = createGuestsRouter(pool);

////////////////////////////
//  File Constants        //
////////////////////////////

/** Record and user ids are UUIDs (012_uuid_ids.sql, 014_guest_users.sql). */
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Partial input schema derived from the shared `contributor` contract. */
const guestProfileInputSchema = contributor
  .pick({
    displayName: true,
    institution: true,
    termsAcceptedVersion: true,
  })
  .partial();

/** Default display name automatically assigned to every new guest account. */
export const DEFAULT_GUEST_DISPLAY_NAME = "anonymous";

/** Unfinished guest accounts are deleted 24 hours after creation during inline checks. */
export const PENDING_GUEST_TTL_HOURS = 24;
const CLEANUP_INTERVAL_MS = 15 * 60 * 1000;

////////////////////////////
//  Interfaces            //
////////////////////////////

export interface GuestUserRow {
  [key: string]: unknown;
  id: string;
  display_name: string | null;
  institution: string | null;
  joined_at: Date | string;
  fictional: boolean;
  verification: "guest" | "verified";
  terms_accepted_version: string | null;
  login_token?: string;
  token_created_at: Date | string;
  completed_at: Date | string | null;
}

export interface QueryResult<T> {
  rows: T[];
}

export interface DbQueryable {
  query<T extends Record<string, unknown> = Record<string, unknown>>(
    text: string,
    values?: unknown[],
  ): Promise<QueryResult<T>>;
}

////////////////////////////
//  Helper Functions      //
////////////////////////////

function toIsoDate(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : value;
}

function toContributor(row: GuestUserRow): Contributor {
  return {
    id: row.id,
    displayName: row.display_name ?? DEFAULT_GUEST_DISPLAY_NAME,
    institution: row.institution ?? undefined,
    joinedAt: toIsoDate(row.joined_at),
    fictional: row.fictional,
    verification: row.verification,
    termsAcceptedVersion: row.terms_accepted_version ?? undefined,
  };
}

function toGuestSession(row: GuestUserRow, includeToken: boolean) {
  return {
    contributor: toContributor(row),
    tokenCreatedAt: toIsoDate(row.token_created_at),
    completed: row.completed_at !== null,
    completedAt: row.completed_at ? toIsoDate(row.completed_at) : undefined,
    ...(includeToken && row.login_token ? { loginToken: row.login_token } : {}),
  };
}

function generateLoginToken(): string {
  return randomBytes(32).toString("hex");
}

/**
 * Checks token equality safely
 */
function tokensMatch(expected: string, actual: string): boolean {
  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(actual, "utf8");
  if (expectedBuf.length !== actualBuf.length) {
    return false;
  }
  return timingSafeEqual(expectedBuf, actualBuf);
}

/**
 * Aquires a login token from the JSON body of a parsed request
 * @param req - A request body for a guest Login using a token
 * @returns - An extracted login token from a JSON body
 */
function extractLoginToken(req: express.Request): string | null {
  const authHeader = req.get("authorization");
  if (authHeader) {
    const match = /^Bearer\s+(.+)$/i.exec(authHeader.trim());
    const bearer = match?.[1]?.trim();
    if (bearer) {
      return bearer;
    }
  }

  const headerToken = req.get("x-guest-token")?.trim();
  if (headerToken) {
    return headerToken;
  }

  const body: unknown = req.body;
  if (
    typeof body === "object" &&
    body !== null &&
    "loginToken" in body &&
    typeof (body as { loginToken?: unknown }).loginToken === "string"
  ) {
    const bodyToken = (body as { loginToken: string }).loginToken.trim();
    if (bodyToken) {
      return bodyToken;
    }
  }

  return null;
}

/**
 * Removes trailing and leading spaces from input string value
 * @param value - String to remove excess whitespace from
 * @returns The value string without leading and trailing whitespace.
 */
function normalizeOptionalText(value: string | undefined): string | null {
  if (value === undefined) return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/**
 * Deletes unmodified guest accounts (`completed_at is null`) with no records
 * that were created more than 24 hours ago. Safe to call inline on requests.
 */
export async function purgeExpiredPendingGuests(
  db: DbQueryable = pool,
): Promise<string[]> {
  const { rows } = await db.query<{ id: string }>(
    `delete from guest_users
      where completed_at is null
        and joined_at < now() - interval '24 hours'
        and not exists (
          select 1 from records r where r.contributor_id = guest_users.id::text
        )
     returning id`,
  );
  return rows.map((row) => row.id);
}

/**
 * Deletes all unmodified guest accounts (`completed_at is null`) that do not
 * have any records, immediately on cleanup run.
 */
export async function purgeUnusedGuestAccounts(
  db: DbQueryable = pool,
): Promise<string[]> {
  const { rows } = await db.query<{ id: string }>(
    `delete from guest_users
      where completed_at is null
        and not exists (
          select 1 from records r where r.contributor_id = guest_users.id::text
        )
     returning id`,
  );
  return rows.map((row) => row.id);
}

/**
 * Starts the periodic background cleanup job for unmodified guest accounts
 * without records.
 */
export function startGuestCleanupJob(
  db: DbQueryable = pool,
  intervalMs: number = CLEANUP_INTERVAL_MS,
): ReturnType<typeof setInterval> {
  const runCleanup = () => {
    void purgeUnusedGuestAccounts(db).catch((err: unknown) => {
      console.error("Failed to purge unused guest accounts:", err);
    });
  };

  runCleanup();
  const timer = setInterval(runCleanup, intervalMs);
  timer.unref();
  return timer;
}

////////////////////////////////////
//  Router And Nested Helpers     //
////////////////////////////////////

/**
 * Creates the `/users/guests` Express router.
 * Accepts an optional database queryable for isolated unit/integration tests.
 */
export function createGuestsRouter(db: DbQueryable = pool): express.Router {
  const router = express.Router();

  /**
   * Completes onboarding or updates profile metadata for a guest user.
   * Requires the matching `loginToken`.
   */
  const handleUpdate = async (req: express.Request, res: express.Response) => {
    const { id } = req.params;
    if (typeof id !== "string" || !UUID_PATTERN.test(id)) {
      res.status(404).json({ error: "Guest user not found." });
      return;
    }

    const loginToken = extractLoginToken(req);
    if (!loginToken) {
      res.status(401).json({ error: "Login token is required." });
      return;
    }

    await purgeExpiredPendingGuests(db);

    const parsed = guestProfileInputSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.flatten() });
      return;
    }

    const existingResult = await db.query<GuestUserRow>(
      `select id, display_name, institution, joined_at, fictional, verification,
              terms_accepted_version, login_token, token_created_at, completed_at
         from guest_users
        where id = $1::uuid
          and (completed_at is not null or joined_at >= now() - interval '24 hours' or exists (select 1 from records r where r.contributor_id = guest_users.id::text))`,
      [id],
    );

    const existing = existingResult.rows[0];
    if (!existing) {
      res.status(404).json({ error: "Guest user not found." });
      return;
    }

    if (
      !existing.login_token ||
      !tokensMatch(existing.login_token, loginToken)
    ) {
      res
        .status(403)
        .json({ error: "Invalid login token for this guest profile." });
      return;
    }

    const nextDisplayName =
      parsed.data.displayName !== undefined
        ? (normalizeOptionalText(parsed.data.displayName) ??
          existing.display_name ??
          DEFAULT_GUEST_DISPLAY_NAME)
        : (existing.display_name ?? DEFAULT_GUEST_DISPLAY_NAME);

    const nextInstitution =
      parsed.data.institution !== undefined
        ? normalizeOptionalText(parsed.data.institution)
        : existing.institution;

    const nextTermsVersion =
      parsed.data.termsAcceptedVersion !== undefined
        ? normalizeOptionalText(parsed.data.termsAcceptedVersion)
        : existing.terms_accepted_version;

    const { rows } = await db.query<GuestUserRow>(
      `update guest_users
          set display_name = $1,
              institution = $2,
              terms_accepted_version = $3,
              completed_at = coalesce(completed_at, now())
        where id = $4::uuid
        returning id, display_name, institution, joined_at, fictional, verification,
                  terms_accepted_version, token_created_at, completed_at`,
      [nextDisplayName, nextInstitution, nextTermsVersion, id],
    );

    const updated = rows[0];
    if (!updated) {
      res.status(500).json({ error: "Failed to update guest profile." });
      return;
    }

    res.status(200).json(toGuestSession(updated, false));
  };

  ////////////////////////////
  //  HTTP GET Requests     //
  ////////////////////////////

  router.get("/health", (_req, res) => {
    res.json({ ok: true });
  });

  /**
   * Returns the authenticated guest profile for the supplied Bearer / x-guest-token.
   */
  router.get("/me", async (req, res) => {
    await purgeExpiredPendingGuests(db);

    const loginToken = extractLoginToken(req);
    if (!loginToken) {
      res.status(401).json({ error: "Authentication token is required." });
      return;
    }

    const { rows } = await db.query<GuestUserRow>(
      `select id, display_name, institution, joined_at, fictional, verification,
              terms_accepted_version, token_created_at, completed_at
         from guest_users
        where login_token = $1
          and (completed_at is not null or joined_at >= now() - interval '24 hours' or exists (select 1 from records r where r.contributor_id = guest_users.id::text))`,
      [loginToken],
    );

    const user = rows[0];
    if (!user) {
      res.status(401).json({ error: "Invalid or expired guest login token." });
      return;
    }

    res.status(200).json(toGuestSession(user, false));
  });

  /**
   * Public contributor lookup by UUID. Never exposes `loginToken`.
   */
  router.get("/:id", async (req, res) => {
    const { id } = req.params;
    if (typeof id !== "string" || !UUID_PATTERN.test(id)) {
      res.status(404).json({ error: "Guest user not found." });
      return;
    }

    await purgeExpiredPendingGuests(db);

    const { rows } = await db.query<GuestUserRow>(
      `select id, display_name, institution, joined_at, fictional, verification,
              terms_accepted_version, token_created_at, completed_at
         from guest_users
        where id = $1::uuid
          and (completed_at is not null or joined_at >= now() - interval '24 hours' or exists (select 1 from records r where r.contributor_id = guest_users.id::text))`,
      [id],
    );

    const found = rows[0];
    if (!found) {
      res.status(404).json({ error: "Guest user not found." });
      return;
    }

    res.status(200).json(toContributor(found));
  });

  ////////////////////////////
  //  HTTP POST Requests    //
  ////////////////////////////

  /**
   * Auto-login endpoint using a browser-stored `loginToken` (or Bearer header).
   * Purges expired unfinished accounts before validating.
   */
  router.post("/login", async (req, res) => {
    await purgeExpiredPendingGuests(db);

    const loginToken = extractLoginToken(req);
    if (!loginToken) {
      res.status(401).json({ error: "Login token is required." });
      return;
    }

    const { rows } = await db.query<GuestUserRow>(
      `select id, display_name, institution, joined_at, fictional, verification,
              terms_accepted_version, token_created_at, completed_at
         from guest_users
        where login_token = $1
          and (completed_at is not null or joined_at >= now() - interval '24 hours' or exists (select 1 from records r where r.contributor_id = guest_users.id::text))`,
      [loginToken],
    );

    const user = rows[0];
    if (!user) {
      res.status(401).json({ error: "Invalid or expired guest login token." });
      return;
    }

    res.status(200).json(toGuestSession(user, false));
  });

  /**
   * Creates a new guest profile (pending by default until `displayName` is completed).
   * Issues a UUID `id`, `loginToken`, `tokenCreatedAt`, and `joinedAt`.
   */
  router.post("/", async (req, res) => {
    await purgeExpiredPendingGuests(db);

    const body: unknown = req.body ?? {};
    const parsed = guestProfileInputSchema.safeParse(body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.flatten() });
      return;
    }

    const normalizedDisplayName = normalizeOptionalText(
      parsed.data.displayName,
    );
    const institution = normalizeOptionalText(parsed.data.institution);
    const termsAcceptedVersion = normalizeOptionalText(
      parsed.data.termsAcceptedVersion,
    );
    const hasModifiedInfo =
      (normalizedDisplayName !== null &&
        normalizedDisplayName !== DEFAULT_GUEST_DISPLAY_NAME) ||
      institution !== null ||
      termsAcceptedVersion !== null;
    const displayName = normalizedDisplayName ?? DEFAULT_GUEST_DISPLAY_NAME;
    const loginToken = generateLoginToken();

    const { rows } = await db.query<GuestUserRow>(
      `insert into guest_users
         (display_name, institution, fictional, verification, terms_accepted_version,
          login_token, completed_at)
       values
         ($1, $2, false, 'guest', $3, $4, case when $5::boolean then now() else null end)
       returning id, display_name, institution, joined_at, fictional, verification,
                 terms_accepted_version, login_token, token_created_at, completed_at`,
      [
        displayName,
        institution,
        termsAcceptedVersion,
        loginToken,
        hasModifiedInfo,
      ],
    );

    const created = rows[0];
    if (!created) {
      res.status(500).json({ error: "Failed to create guest profile." });
      return;
    }

    res.status(201).json(toGuestSession(created, true));
  });

  /**
   * Rotates a guest user's `loginToken` and resets `tokenCreatedAt`.
   */
  router.post("/:id/token", async (req, res) => {
    const { id } = req.params;
    if (typeof id !== "string" || !UUID_PATTERN.test(id)) {
      res.status(404).json({ error: "Guest user not found." });
      return;
    }

    const loginToken = extractLoginToken(req);
    if (!loginToken) {
      res.status(401).json({ error: "Login token is required." });
      return;
    }

    await purgeExpiredPendingGuests(db);

    const existingResult = await db.query<GuestUserRow>(
      `select id, login_token
         from guest_users
        where id = $1::uuid
          and (completed_at is not null or joined_at >= now() - interval '24 hours' or exists (select 1 from records r where r.contributor_id = guest_users.id::text))`,
      [id],
    );

    const existing = existingResult.rows[0];
    if (!existing) {
      res.status(404).json({ error: "Guest user not found." });
      return;
    }

    if (
      !existing.login_token ||
      !tokensMatch(existing.login_token, loginToken)
    ) {
      res
        .status(403)
        .json({ error: "Invalid login token for this guest profile." });
      return;
    }

    const nextToken = generateLoginToken();
    const { rows } = await db.query<GuestUserRow>(
      `update guest_users
          set login_token = $1,
              token_created_at = now()
        where id = $2::uuid
        returning id, display_name, institution, joined_at, fictional, verification,
                  terms_accepted_version, login_token, token_created_at, completed_at`,
      [nextToken, id],
    );

    const rotated = rows[0];
    if (!rotated) {
      res.status(500).json({ error: "Failed to rotate login token." });
      return;
    }

    res.status(200).json(toGuestSession(rotated, true));
  });

  /**
   * Ends an anonymous session: immediately deletes the guest account only if
   * it has not been modified (`completed_at is null`) and has no records.
   */
  router.post("/:id/end-session", async (req, res) => {
    const { id } = req.params;
    if (typeof id !== "string" || !UUID_PATTERN.test(id)) {
      res.status(404).json({ error: "Guest user not found." });
      return;
    }

    const loginToken = extractLoginToken(req);
    if (!loginToken) {
      res.status(401).json({ error: "Login token is required." });
      return;
    }

    const existingResult = await db.query<GuestUserRow>(
      `select id, login_token
         from guest_users
        where id = $1::uuid`,
      [id],
    );

    const existing = existingResult.rows[0];
    if (!existing) {
      res.status(404).json({ error: "Guest user not found." });
      return;
    }

    if (
      !existing.login_token ||
      !tokensMatch(existing.login_token, loginToken)
    ) {
      res
        .status(403)
        .json({ error: "Invalid login token for this guest profile." });
      return;
    }

    const { rows } = await db.query<{ id: string }>(
      `delete from guest_users
        where id = $1::uuid
          and completed_at is null
          and not exists (
            select 1 from records r where r.contributor_id = guest_users.id::text
          )
       returning id`,
      [id],
    );

    res.status(200).json({ ok: true, deleted: rows.length > 0 });
  });

  ////////////////////////////////////
  //  HTTP PUT / PATCH Requests     //
  ////////////////////////////////////

  router.patch("/:id", handleUpdate);
  router.put("/:id", handleUpdate);

  ////////////////////////////
  //  HTTP DELETE Requests  //
  ////////////////////////////

  /**
   * Deletes a guest profile. Requires the matching `loginToken`.
   */
  router.delete("/:id", async (req, res) => {
    const { id } = req.params;
    if (typeof id !== "string" || !UUID_PATTERN.test(id)) {
      res.status(404).json({ error: "Guest user not found." });
      return;
    }

    const loginToken = extractLoginToken(req);
    if (!loginToken) {
      res.status(401).json({ error: "Login token is required." });
      return;
    }

    const existingResult = await db.query<GuestUserRow>(
      `select id, login_token
         from guest_users
        where id = $1::uuid`,
      [id],
    );

    const existing = existingResult.rows[0];
    if (!existing) {
      res.status(404).json({ error: "Guest user not found." });
      return;
    }

    if (
      !existing.login_token ||
      !tokensMatch(existing.login_token, loginToken)
    ) {
      res
        .status(403)
        .json({ error: "Invalid login token for this guest profile." });
      return;
    }

    await db.query(`delete from guest_users where id = $1::uuid`, [id]);
    res.status(200).json({ ok: true, deletedId: id });
  });

  return router;
}

/**
 * DO NOT REMOVE THIS EXPORT. It links this page to index.ts for API routing. Removing this will disconnect this file.
 */
export { guestsRouter };
