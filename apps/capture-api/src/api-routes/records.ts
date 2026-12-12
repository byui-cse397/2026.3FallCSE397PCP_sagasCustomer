import express from "express";

// Part of Browser Audio Record #9.
import type { MediaRef } from "@sagas/contracts";
import { languageCode, newSourceRecord } from "@sagas/contracts";

import { pool } from "../db";
import { recordsAudioRouter } from "./records-audio";
import { recordsPhotoRouter } from "./records-photo";
//Subroutes of Records API
import { recordsVideoRouter } from "./records-video";

const recordsRouter = express.Router();

/**
 * All API routes for this file are prefixed with "/records".
 *   The API calls that associate with record systems should be defined here. This
 *   file will very interconnected with the rest of the API, so keep the code clean and orgainized.
 */

// Subroutes
recordsRouter.use("/video", recordsVideoRouter);
recordsRouter.use("/audio", recordsAudioRouter);
recordsRouter.use("/photo", recordsPhotoRouter);

/** Record ids are UUIDs (012_uuid_ids.sql). Anything else cannot name a record. */
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * What counts as "has content to translate". Written records only for now:
 * the record's own text, or the text of a written file. Audio and photo records
 * get added here later, so the rule lives in one place.
 *
 * A constant SQL fragment, never built from user input.
 */
const WRITTEN_CONTENT = 'coalesce(records."text", written_records.file_data)';

////////////////////////////
//  HTTP GET Requests     //
////////////////////////////

recordsRouter.get("/health", (_req, res) => {
  res.json({ ok: true });
});

/**
 * Records waiting for an English translation, newest first.
 *
 * Derived, not stored. A record is pending when it is a non-English written
 * record, is not itself a transcript or translation, is not a draft, and no
 * record has `parent.role = 'translation'` pointing at it. Any translation
 * clears it from the list.
 *
 * Optional `?language=eu|es|fr` narrows the list. `en` is rejected, because an
 * English record is never pending.
 *
 * Registered before the id handler below so the two never get confused.
 */
recordsRouter.get("/pending-translation", async (req, res) => {
  const { language } = req.query;
  let languageFilter: string | null = null;

  if (language !== undefined) {
    const parsedLanguage = languageCode.safeParse(language);
    if (!parsedLanguage.success || parsedLanguage.data === "en") {
      const allowed = languageCode.options
        .filter((code) => code !== "en")
        .join(", ");
      res.status(400).json({ error: `language must be one of: ${allowed}.` });
      return;
    }
    languageFilter = parsedLanguage.data;
  }

  const { rows } = await pool.query<Record<string, unknown>>(
    `select records.id,
            records.site_id,
            records.contributor_id,
            records.note,
            ${WRITTEN_CONTENT} as "text",
            records.language,
            records.captured_at,
            records.created_at
       from records
       left join written_records on written_records.record_id = records.id
      where records.language is not null
        and records.language <> 'en'
        and records.parent is null
        and records.submission <> 'draft'
        and ${WRITTEN_CONTENT} is not null
        and ($1::text is null or records.language = $1)
        and not exists (
              select 1
                from records as translations
               where translations.parent->>'role' = 'translation'
                 and translations.parent->>'recordId' = records.id::text
            )
      order by records.created_at desc`,
    [languageFilter],
  );

  res.status(200).json(rows.map(toPendingRecord));
});

/**
 * Record counts grouped by site_id (excluding drafts).
 * Optional `?siteIds=id1,id2,...` limits the response to specific sites.
 */
recordsRouter.get("/counts", async (req, res) => {
  const { siteIds } = req.query;

  if (typeof siteIds === "string") {
    const ids = siteIds
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
    if (ids.length === 0) {
      res.status(200).json({});
      return;
    }

    const { rows } = await pool.query<{ site_id: string; count: number }>(
      `select site_id, count(*)::int as count
         from records
        where submission <> 'draft'
          and site_id = any($1::text[])
        group by site_id`,
      [ids],
    );
    const counts: Record<string, number> = {};
    for (const row of rows) {
      counts[row.site_id] = row.count;
    }
    res.status(200).json(counts);
    return;
  }

  const { rows } = await pool.query<{ site_id: string; count: number }>(
    `select site_id, count(*)::int as count
       from records
      where submission <> 'draft'
      group by site_id`,
  );
  const counts: Record<string, number> = {};
  for (const row of rows) {
    counts[row.site_id] = row.count;
  }
  res.status(200).json(counts);
});

const RECORD_SELECT = `select records.id,
            records.site_id,
            records.contributor_id,
            records.note,
            coalesce(records."text", written_records.file_data) as "text",
            records.language,
            records.captured_at,
            records.submission,
            records.choices,
            records.terms_version,
            records.link,
            records.parent,
            records.collection_id,
            records.created_at
       from records
       left join written_records on written_records.record_id = records.id`;

/**
 * Looks up a single source record by UUID.
 */
async function fetchRecordById(id: string) {
  const { rows } = await pool.query<Record<string, unknown>>(
    `${RECORD_SELECT}
      where records.id = $1`, //Note to self (Westley): I probably need to change this '$1'. It's most likely a placeholder
    [id],
  );
  // Part of Browser Audio Record #9.
  return rows[0] ? ((await withMedia([toRecord(rows[0])]))[0] ?? null) : null;
}

/**
 * One record, by `?id=`, or all non-draft records for a site by `?siteId=`.
 * Ids are UUIDs (012_uuid_ids.sql), so a missing id or one that isn't a UUID
 * can't name a record and answers 404.
 *
 * The new "choices" variable must be in the format:
 *  "choices": {
 *       "rightToShare": true -,
 *       "studentAccess": true or false,
 *       "public": 'yes' | 'later' | 'no',
 *       "location" 'keep' | 'distance_only' | 'remove',
 *       "mentionsPeople": 'no' | 'living' | 'died' | 'not_sure',
 *   }
 *
 *   in a json form.
 *
 * The new "termsVerions" field must be in the format:
 * "termsVersion": "#"
 *
 * Where '#' is a digit in a json
 */
recordsRouter.get("/", async (req, res) => {
  const { id, siteId } = req.query;

  if (typeof siteId === "string" && siteId.trim().length > 0) {
    const { rows } = await pool.query<Record<string, unknown>>(
      `${RECORD_SELECT}
      where records.site_id = $1
        and records.submission <> 'draft'
      order by records.created_at desc`,
      [siteId.trim()],
    );
    // Part of Browser Audio Record #9.
    res.status(200).json(await withMedia(rows.map(toRecord)));
    return;
  }

  if (typeof id !== "string" || !UUID_PATTERN.test(id)) {
    res.status(404).json({ error: "Record not found." });
    return;
  }

  const found = await fetchRecordById(id);
  if (!found) {
    res.status(404).json({ error: "Record not found." });
    return;
  }

  res.status(200).json(found);
});

/**
 * Search non-draft records within a geographic region.
 * Supports bounding box (`?west=&south=&east=&north=`) or radius (`?lng=&lat=&radiusMeters=`).
 */
recordsRouter.get("/region", async (req, res) => {
  const { west, south, east, north, lng, lat, radiusMeters } = req.query;

  const hasBbox =
    west !== undefined ||
    south !== undefined ||
    east !== undefined ||
    north !== undefined;
  const hasRadius =
    lng !== undefined || lat !== undefined || radiusMeters !== undefined;

  if (hasBbox) {
    const w = Number(west);
    const s = Number(south);
    const e = Number(east);
    const n = Number(north);
    if (
      !Number.isFinite(w) ||
      !Number.isFinite(s) ||
      !Number.isFinite(e) ||
      !Number.isFinite(n) ||
      w >= e ||
      s >= n
    ) {
      res.status(400).json({
        error:
          "Bounding box requires finite numbers: west < east and south < north.",
      });
      return;
    }

    const { rows } = await pool.query<Record<string, unknown>>(
      `${RECORD_SELECT}
        inner join sites on (sites.id::text = records.site_id or sites.slug = records.site_id)
       where records.submission <> 'draft'
         and sites.location && ST_MakeEnvelope($1, $2, $3, $4, 4326)::geography
       order by records.created_at desc`,
      [w, s, e, n],
    );
    // Part of Browser Audio Record #9.
    res.status(200).json(await withMedia(rows.map(toRecord)));
    return;
  }

  if (hasRadius) {
    const lon = Number(lng);
    const latitude = Number(lat);
    const radius = Number(radiusMeters);
    if (
      !Number.isFinite(lon) ||
      !Number.isFinite(latitude) ||
      !Number.isFinite(radius) ||
      radius <= 0
    ) {
      res.status(400).json({
        error:
          "Radius search requires finite lng, lat, and positive radiusMeters.",
      });
      return;
    }

    const { rows } = await pool.query<Record<string, unknown>>(
      `${RECORD_SELECT}
        inner join sites on (sites.id::text = records.site_id or sites.slug = records.site_id)
       where records.submission <> 'draft'
         and ST_DWithin(sites.location, ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography, $3)
       order by records.created_at desc`,
      [lon, latitude, radius],
    );
    // Part of Browser Audio Record #9.
    res.status(200).json(await withMedia(rows.map(toRecord)));
    return;
  }

  res.status(400).json({
    error:
      "Provide either bounding box (west, south, east, north) or radius (lng, lat, radiusMeters).",
  });
});

/**
 * Search non-draft records by contributor display name (`?displayName=...`).
 */
recordsRouter.get("/by-contributor", async (req, res) => {
  const raw = req.query.displayName;
  const displayName = typeof raw === "string" ? raw.trim() : "";
  if (!displayName) {
    res.status(400).json({ error: "Query parameter displayName is required." });
    return;
  }

  const { rows } = await pool.query<Record<string, unknown>>(
    `${RECORD_SELECT}
      inner join guest_users on guest_users.id::text = records.contributor_id
     where records.submission <> 'draft'
       and guest_users.display_name ilike '%' || $1 || '%'
     order by records.created_at desc`,
    [displayName],
  );
  // Part of Browser Audio Record #9.
  res.status(200).json(await withMedia(rows.map(toRecord)));
});

/**
 * Search non-draft records by creation or capture date.
 * Accepts `?date=YYYY-MM-DD` or `?from=...&to=...` and optional `?field=created|captured|either`.
 */
recordsRouter.get("/by-date", async (req, res) => {
  const { date, from, to, field } = req.query;
  const targetField = typeof field === "string" ? field.trim() : "either";
  if (
    targetField !== "created" &&
    targetField !== "captured" &&
    targetField !== "either"
  ) {
    res
      .status(400)
      .json({ error: "field must be one of: created, captured, either." });
    return;
  }

  let startIso: string;
  let endIso: string;

  if (typeof date === "string" && date.trim().length > 0) {
    const dayMatch = /^(\d{4}-\d{2}-\d{2})$/.exec(date.trim());
    if (!dayMatch) {
      res.status(400).json({ error: "date must be formatted as YYYY-MM-DD." });
      return;
    }
    const startMs = Date.parse(`${dayMatch[1]}T00:00:00.000Z`);
    if (Number.isNaN(startMs)) {
      res.status(400).json({ error: "Invalid date." });
      return;
    }
    startIso = new Date(startMs).toISOString();
    endIso = new Date(startMs + 24 * 60 * 60 * 1000).toISOString();
  } else if (typeof from === "string" && typeof to === "string") {
    const fromMs = Date.parse(from.trim());
    const toMs = Date.parse(to.trim());
    if (Number.isNaN(fromMs) || Number.isNaN(toMs) || fromMs > toMs) {
      res
        .status(400)
        .json({ error: "from and to must be valid dates with from <= to." });
      return;
    }
    startIso = new Date(fromMs).toISOString();
    endIso = new Date(toMs).toISOString();
  } else {
    res.status(400).json({
      error: "Provide either ?date=YYYY-MM-DD or ?from=...&to=...",
    });
    return;
  }

  const dateFilter =
    targetField === "created"
      ? "records.created_at >= $1::timestamptz and records.created_at < $2::timestamptz"
      : targetField === "captured"
        ? "records.captured_at >= $1::timestamptz and records.captured_at < $2::timestamptz"
        : "((records.created_at >= $1::timestamptz and records.created_at < $2::timestamptz) or (records.captured_at >= $1::timestamptz and records.captured_at < $2::timestamptz))";

  const { rows } = await pool.query<Record<string, unknown>>(
    `${RECORD_SELECT}
     where records.submission <> 'draft'
       and ${dateFilter}
     order by records.created_at desc`,
    [startIso, endIso],
  );
  // Part of Browser Audio Record #9.
  res.status(200).json(await withMedia(rows.map(toRecord)));
});

/**
 * Search non-draft records by language (`?language=en|eu|es|fr`).
 */
recordsRouter.get("/by-language", async (req, res) => {
  const parsedLanguage = languageCode.safeParse(req.query.language);
  if (!parsedLanguage.success) {
    const allowed = languageCode.options.join(", ");
    res.status(400).json({ error: `language must be one of: ${allowed}.` });
    return;
  }

  const { rows } = await pool.query<Record<string, unknown>>(
    `${RECORD_SELECT}
     where records.submission <> 'draft'
       and records.language = $1
     order by records.created_at desc`,
    [parsedLanguage.data],
  );
  // Part of Browser Audio Record #9.
  res.status(200).json(await withMedia(rows.map(toRecord)));
});

/**
 * One record by UUID path parameter (`GET /records/:id`).
 */
recordsRouter.get("/:id", async (req, res) => {
  const { id } = req.params;
  if (typeof id !== "string" || !UUID_PATTERN.test(id)) {
    res.status(404).json({ error: "Record not found." });
    return;
  }

  const found = await fetchRecordById(id);
  if (!found) {
    res.status(404).json({ error: "Record not found." });
    return;
  }

  res.status(200).json(found);
});

/**
 * Every transcript of a recording (`GET /records/:id/transcripts`), oldest first.
 * Drafts are included. Two transcripts of the same window both appear, each
 * with its own contributor. A record that exists but has no transcripts
 * answers 200 with an empty list.
 */
recordsRouter.get("/:id/transcripts", async (req, res) => {
  const { id } = req.params;
  if (typeof id !== "string" || !UUID_PATTERN.test(id)) {
    res.status(404).json({ error: "Record not found." });
    return;
  }

  if (!(await fetchRecordById(id))) {
    res.status(404).json({ error: "Record not found." });
    return;
  }

  const { rows } = await pool.query<Record<string, unknown>>(
    `${RECORD_SELECT}
      where records.parent->>'role' = 'transcript'
        and records.parent->>'recordId' = $1
      order by records.created_at asc, records.id asc`,
    [id],
  );
  res.status(200).json(rows.map(toRecord));
});

////////////////////////////
//  HTTP POST Requests    //
////////////////////////////

/**
 * Submit a record.
 *
 * Three steps, and they are the three steps in every endpoint you will write.
 *
 * 1. Validate against the contract. `newSourceRecord` is a record as it
 *    arrives, without an id. `safeParse` returns a result rather than
 *    throwing, so the failure path is ordinary code. Never trust a request body.
 * 2. Write it, using $1 $2 $3 placeholders. The values go to Postgres
 *    separately from the query text, so nothing a person typed is ever read as
 *    SQL. Do not build a query by joining strings, ever, even when it looks
 *    harmless. This is the one rule in this file that is not a preference.
 * 3. Return what was stored, with 201 because something was created.
 *
 * The database makes the id, as a UUID (012_uuid_ids.sql), because whoever
 * stores a record decides its id. So the insert leaves `id` out and reads it
 * back from `returning`. The client still sends `createdAt`; whether the server
 * should set that as well is a design question, and it's yours.
 */
const handleSubmit: express.RequestHandler = async (req, res) => {
  const parsed = newSourceRecord.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }

  const record = parsed.data;

  // A translation needs a language, and a record it translates that exists.
  // A `claimId` is stored as it arrives, because claims live in another
  // layer's database.
  if (record.parent?.role === "translation") {
    if (!record.language) {
      res.status(400).json({ error: "A translation needs a language." });
      return;
    }

    const parentId = record.parent.recordId;
    if (parentId !== undefined) {
      const missingParent = {
        error: "The record being translated does not exist.",
      };
      if (!UUID_PATTERN.test(parentId)) {
        res.status(400).json(missingParent);
        return;
      }
      const existing = await pool.query("select 1 from records where id = $1", [
        parentId,
      ]);
      if (existing.rows.length === 0) {
        res.status(400).json(missingParent);
        return;
      }
    }
  }

    // A transcript is written text that points at one recording, and says how it
    // was made. `window` is optional: leaving it out means the whole recording.
    // The contract's `recordParent` has already checked the shape of `parent`.
    // Two transcripts of the same window are both kept, each with its own contributor.
    if (record.parent?.role === 'transcript') {
        if (!record.text?.trim()) {
            res.status(400).json({ error: 'A transcript needs text.' });
            return;
        }
        if (record.parent.recordId === undefined) {
            res.status(400).json({ error: 'A transcript points at a recording by recordId.' });
            return;
        }
        if (record.parent.method === undefined) {
            res.status(400).json({ error: 'A transcript needs a method.' });
            return;
        }
        if (!UUID_PATTERN.test(record.parent.recordId) || !(await isRecording(record.parent.recordId))) {
            res.status(400).json({ error: 'The recording being transcribed does not exist.' });
            return;
        }
    }

    const { rows } = await pool.query<Record<string, unknown>>(
        `insert into records
         (site_id, contributor_id, note, "text", language, captured_at, submission,
          choices, terms_version, link, parent, collection_id, created_at)
         values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
             returning *`,
    [
      record.siteId,
      record.contributorId,
      record.note ?? null,
      record.text ?? null,
      record.language ?? null,
      record.capturedAt ?? null,
      record.submission,
      record.choices,
      record.termsVersion,
      record.link ?? null,
      record.parent ?? null,
      record.collectionId ?? null,
      record.createdAt,
    ],
  );

  res.status(201).json(rows[0] ? toRecord(rows[0]) : null);
};

recordsRouter.post("/", handleSubmit);
recordsRouter.post("/submit", handleSubmit);

////////////////////////////
//  HTTP PUT Requests     //
////////////////////////////

////////////////////////////
//  HTTP PATCH Requests   //
////////////////////////////

////////////////////////////
//  HTTP DELETE Requests  //
////////////////////////////

/**
 * Deletes a record by its UUID.
 *
 * The type-specific rows (written, image, audio, video) go with it, because
 * their foreign keys are `on delete cascade`.
 *
 * Translations point at their source through the `parent` JSON column, which
 * has no foreign key, so the database would not notice them. Deleting a record
 * that still has translations would leave those pointing at nothing, so that is
 * refused with 409. Delete the translations first.
 *
 * 204 deleted, 400 not a UUID, 404 no such record, 409 has translations.
 *
 * TODO: delete request finished
 */
recordsRouter.delete("/:id", async (req, res) => {
  const { id } = req.params;

  if (!UUID_PATTERN.test(id)) {
    res.status(400).json({ error: "A UUID record id is required." });
    return;
  }

  const translations = await pool.query(
    `select 1
       from records
      where parent->>'role' = 'translation'
        and parent->>'recordId' = $1
      limit 1`,
    [id.toLowerCase()],
  );

  if (translations.rows.length > 0) {
    res
      .status(409)
      .json({ error: "This record has translations. Delete them first." });
    return;
  }

  const { rows } = await pool.query(
    "delete from records where id = $1 returning id",
    [id],
  );

  if (rows.length === 0) {
    res.status(404).json({ error: "Record not found." });
    return;
  }

  res.status(204).end();
});

////////////////////////////
//  Helper Functions      //
////////////////////////////

/**
 * Whether a record is a recording: it has an audio or video file stored.
 * Only call with a UUID, since the column is uuid.
 */
async function isRecording(id: string): Promise<boolean> {
    const { rows } = await pool.query(
        `select 1 from audio_records where record_id = $1
         union all
         select 1 from video_records where record_id = $1
         limit 1`,
        [id],
    );
    return rows.length > 0;
}

/**
 * A database row back into the contract's shape.
 *
 * Postgres hands back `site_id`, nulls and dates as Date objects. The contract
 * is the agreed shape of a record, so the API answers in it and the row is
 * translated on the way out. `media` is empty because this endpoint
 * only takes written records so far; when files arrive, they get read from
 * their own table here.
 */
function toRecord(row: Record<string, unknown>) {
  const date = (v: unknown) =>
    v instanceof Date ? v.toISOString() : ((v as string | null) ?? undefined);
  return {
    id: row.id as string,
    siteId: row.site_id as string,
    contributorId: row.contributor_id as string,
    note: (row.note as string | null) ?? undefined,
    text: (row.text as string | null) ?? undefined,
    language: (row.language as string | null) ?? undefined,
    capturedAt: date(row.captured_at),
    submission: row.submission as string,
    media: [],
    link: (row.link as Record<string, unknown> | null) ?? undefined,
    parent: (row.parent as Record<string, unknown> | null) ?? undefined,
    collectionId: (row.collection_id as string | null) ?? undefined,
    choices: row.choices as Record<string, unknown>,
    termsVersion: row.terms_version as string,
    createdAt: date(row.created_at),
  };
}

// Part of Browser Audio Record #9.
/**
 * Fills in `media` for records that have audio files.
 *
 * `toRecord` leaves `media` empty, so this runs after it with one query for
 * the whole list. A file only counts once its bytes have arrived
 * (`storage_key` is set), so the result matches the contract's `mediaRef`.
 * Records with no audio come back unchanged.
 *
 * @param records - Records as returned by `toRecord`.
 * @returns The same records, with `media` set where they have audio.
 */
async function withMedia<T extends { id: string }>(records: T[]) {
  if (records.length === 0)
    return records.map((record) => ({ ...record, media: [] as MediaRef[] }));

  const { rows } = await pool.query<Record<string, unknown>>(
    `select id, record_id, content_type, original_filename, storage_key, byte_size,
                checksum, processing, processing_error, duration_seconds, created_at
           from audio_records
          where record_id = any($1::uuid[])
            and storage_key is not null
          order by created_at`,
    [records.map((record) => record.id)],
  );

  const byRecord = new Map<string, MediaRef[]>();
  for (const row of rows) {
    const media: MediaRef = {
      id: row.id as string,
      recordId: row.record_id as string,
      kind: "audio",
      storageKey: row.storage_key as string,
      contentType: row.content_type as string,
      byteSize: Number(row.byte_size),
      checksum: (row.checksum as string | null) ?? undefined,
      originalFilename: (row.original_filename as string | null) ?? undefined,
      processing: row.processing as MediaRef["processing"],
      processingError: (row.processing_error as string | null) ?? undefined,
      durationSeconds: (row.duration_seconds as number | null) ?? undefined,
      derivatives: [],
      createdAt: (row.created_at as Date).toISOString(),
    };
    const list = byRecord.get(media.recordId) ?? [];
    list.push(media);
    byRecord.set(media.recordId, list);
  }
  return records.map((record) => ({
    ...record,
    media: byRecord.get(record.id) ?? [],
  }));
}

/**
 * A row from the pending-translation query, in the contract's field names.
 * Only what the list needs, plus `capturedAt` when it is known.
 */
function toPendingRecord(row: Record<string, unknown>) {
  const date = (v: unknown) =>
    v instanceof Date ? v.toISOString() : ((v as string | null) ?? undefined);
  return {
    id: String(row.id),
    siteId: row.site_id as string,
    contributorId: row.contributor_id as string,
    language: row.language as string,
    text: (row.text as string | null) ?? undefined,
    note: (row.note as string | null) ?? undefined,
    capturedAt: date(row.captured_at),
    createdAt: date(row.created_at),
  };
}

/**
 * DO NOT REMOVE THIS EXPORT. It links this page to index.ts for API routing. Removing this will disconnect this file.
 */
export { recordsRouter };
