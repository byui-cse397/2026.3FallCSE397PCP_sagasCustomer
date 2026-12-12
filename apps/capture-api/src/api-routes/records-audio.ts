// Part of Browser Audio Record #9. (every import except express)
import { createHash } from "node:crypto";
import express from "express";

import { pool } from "../db";
import { mockStorage } from "../mock-storage";
import {
  MAX_AUDIO_BYTES,
  newAudioRecordSchema,
  normalizeAudioType,
} from "./audioRules";
import { sniffAudioType } from "./audioSignature";

// Part of Browser Audio Record #9.
/** Media ids are UUIDs (012_uuid_ids.sql). Anything else cannot name a file. */
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Part of Browser Audio Record #9.
/** The extension each accepted type is stored under. The key never holds anything a person typed. */
const EXTENSION_BY_TYPE: Record<string, string> = {
  "audio/webm": "webm",
  "audio/ogg": "ogg",
  "audio/mp4": "m4a",
  "audio/mpeg": "mp3",
};

// Part of Browser Audio Record #9.

/**
 * Middleware that Reads the request body as bytes, for any content type, up to 100 MB. no returns caus it calls `next`
 *
 * Only used on the file upload route: the rest of the API keeps the global `express.json()`. A body over the limit becomes
 * a 413 (HTTP Status Code) here, because the global error handler would turn it into a 500.
 *
 * @param req - The upload request. Afterwards `req.body` holds the file as a `Buffer`.
 * @param res - The response. Used only to answer 413 when the file is over 100 MB.
 * @param next - Continues to the upload handler when the body was read, or passes any other error
 * on to the global error handler.
 */
const rawAudioBody: express.RequestHandler = (req, res, next) => {
  express.raw({ type: () => true, limit: MAX_AUDIO_BYTES })(req, res, (err) => {
    //asks if reading upload fial cause file was too big. answers 413
    if (err && (err as { type?: string }).type === "entity.too.large") {
      res.status(413).json({ error: "Audio files can be at most 100 MB." });
      return;
    }
    next(err);
  });
};

// Exported as recordsAudioRouter.
const router = express.Router();

/**
 * All API routes for this file are prefixed with "/records".
 *   All API routes for this file are prefixed with "/audio".
 *   IMPORTANT: This is a subroute of the recordsRouter, which is prefixed with "/records".
 *     So the full path for this router is "/records/audio".
 *   The API calls that associate with audio records should be defined here.
 *
 * Part of Browser Audio Record #9.
 * How an audio record gets made, in two steps (README: "How an upload works"):
 *   1. POST /records/audio            describes the file; makes a DRAFT record
 *   2. PUT  /records/audio/:mediaId/file   sends the bytes; the record is submitted
 * A draft is left out of every list and count, so an upload that never finishes
 * never shows up. The two steps exist because `newSourceRecord` needs `media`
 * to hold ids that only exist once the record does.
 */

////////////////////////////
//  HTTP GET Requests     //
////////////////////////////

router.get("/health", (_req, res) => {
  res.json({ ok: true });
});

// Part of Browser Audio Record #9.
/**
 * The audio file itself, for playback. Supports byte ranges so a player can
 * seek. Stands in for the presigned GET link the README describes: no URL is
 * ever stored, and the file is found from the media id each time.
 *
 * Answers 404 for an id that is not a UUID, an unknown id, or a file whose
 * bytes have not arrived yet.
 */
router.get("/:mediaId/file", async (req, res) => {
  const { mediaId } = req.params;
  if (typeof mediaId !== "string" || !UUID_PATTERN.test(mediaId)) {
    res.status(404).json({ error: "Audio file not found." });
    return;
  }

  //playback route that looks up where one audio file is stored and what type it is so the
  //route can send that file back to browser.
  const { rows } = await pool.query<{
    storage_key: string | null;
    content_type: string;
  }>(
    `select storage_key, content_type
       from audio_records
      where id = $1 and storage_key is not null and processing = 'ready'`,
    [mediaId],
  );
  const media = rows[0];
  if (!media?.storage_key) {
    res.status(404).json({ error: "Audio file not found." });
    return;
  }

  // Set before sendFile, which would otherwise guess from the extension and
  // call a .webm file video/webm.
  res.setHeader("Content-Type", media.content_type);
  res.setHeader("Cache-Control", "private, max-age=0");
  res.sendFile(mockStorage.resolveStoragePath(media.storage_key), (err) => {
    if (err && !res.headersSent) {
      res.status(404).json({ error: "Audio file not found." });
    }
  });
});

////////////////////////////
//  HTTP POST Requests    //
////////////////////////////

// Part of Browser Audio Record #9.
/**
 * Step 1: describe the file and make a draft record for it.
 *
 * Body: siteId, contributorId, note?, language?, capturedAt?, choices,
 * termsVersion, originalFilename, contentType, byteSize.
 * Answers 201 `{ recordId, mediaId }`, or 400 with the flattened Zod error
 * when the file type is not accepted or the size is 0 or over 100 MB.
 *
 * The record and its media row are written in one transaction, so there is
 * never a record without its audio row.
 */
router.post("/", async (req, res) => {
  const parsed = newAudioRecordSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }
  const audio = parsed.data;
  const contentType = normalizeAudioType(audio.contentType);

  const client = await pool.connect();
  try {
    await client.query("begin");
    const record = await client.query<{ id: string }>(
      `insert into records
         (site_id, contributor_id, note, language, captured_at, submission,
          choices, terms_version, created_at)
       values ($1, $2, $3, $4, $5, 'draft', $6, $7, now())
       returning id`,
      [
        audio.siteId,
        audio.contributorId,
        audio.note?.trim() ? audio.note.trim() : null,
        audio.language ?? null,
        audio.capturedAt ?? null,
        audio.choices,
        audio.termsVersion,
      ],
    );
    const recordId = record.rows[0]?.id;
    const media = await client.query<{ id: string }>(
      `insert into audio_records
         (record_id, content_type, original_filename, byte_size, processing)
       values ($1, $2, $3, $4, 'uploaded')
       returning id`,
      [recordId, contentType, audio.originalFilename, audio.byteSize],
    );
    await client.query("commit");
    res.status(201).json({ recordId, mediaId: media.rows[0]?.id });
  } catch (err) {
    await client.query("rollback");
    throw err;
  } finally {
    client.release();
  }
});

////////////////////////////
//  HTTP PUT Requests     //
////////////////////////////

// Part of Browser Audio Record #9.
/**
 * Step 2: send the bytes. The body is the file, raw.
 *
 * Checks, in order: the id is a UUID and exists (404), the body is the size
 * the client declared (400), and the first bytes say it really is an accepted
 * audio format and the same one the client declared (415). Then the file is
 * stored, the media becomes `ready` and the record `submitted`, in one
 * transaction.
 *
 * Safe to repeat. A retry with the same bytes answers 200 and changes nothing.
 * Different bytes for a file that is already `ready` answer 409, so a
 * published recording cannot be swapped by calling this again.
 */
router.put("/:mediaId/file", rawAudioBody, async (req, res) => {
  const { mediaId } = req.params;
  if (typeof mediaId !== "string" || !UUID_PATTERN.test(mediaId)) {
    res.status(404).json({ error: "Audio file not found." });
    return;
  }

  const { rows } = await pool.query<{
    record_id: string;
    content_type: string;
    byte_size: string | null;
    processing: string;
    checksum: string | null;
  }>(
    `select record_id, content_type, byte_size, processing, checksum
       from audio_records
      where id = $1`,
    [mediaId],
  );
  const media = rows[0];
  if (!media) {
    res.status(404).json({ error: "Audio file not found." });
    return;
  }

  const body: unknown = req.body;
  if (!Buffer.isBuffer(body) || body.length === 0) {
    res.status(400).json({ error: "The request body must be the audio file." });
    return;
  }
  if (body.length !== Number(media.byte_size)) {
    res.status(400).json({
      error: `The file is ${body.length} bytes but ${media.byte_size} were declared. Please upload it again.`,
    });
    return;
  }

  const sniffed = sniffAudioType(body);
  if (!sniffed || sniffed !== media.content_type) {
    res.status(415).json({
      error: `The file's contents do not match its declared format (${media.content_type}). Accepted formats: webm, ogg, mp4, m4a or mp3.`,
    });
    return;
  }

  const checksum = createHash("sha256").update(body).digest("hex");
  if (media.processing === "ready") {
    if (media.checksum === checksum) {
      res.status(200).json({
        recordId: media.record_id,
        mediaId,
        processing: "ready",
        submission: "submitted",
      });
    } else {
      res
        .status(409)
        .json({ error: "This recording has already been uploaded." });
    }
    return;
  }

  const storageKey = `records/${media.record_id}/${mediaId}/original.${EXTENSION_BY_TYPE[media.content_type]}`;
  await mockStorage.storeFile(
    body,
    mockStorage.resolveStoragePath(storageKey),
    {
      mediaType: "audio",
    },
  );

  const client = await pool.connect();
  try {
    await client.query("begin");
    await client.query(
      `update audio_records
          set storage_key = $2, checksum = $3, processing = 'ready'
        where id = $1`,
      [mediaId, storageKey, checksum],
    );
    await client.query(
      `update records set submission = 'submitted' where id = $1`,
      [media.record_id],
    );
    await client.query("commit");
  } catch (err) {
    await client.query("rollback");
    throw err;
  } finally {
    client.release();
  }

  res.status(200).json({
    recordId: media.record_id,
    mediaId,
    processing: "ready",
    submission: "submitted",
  });
});

////////////////////////////
//  HTTP PATCH Requests   //
////////////////////////////

////////////////////////////
//  HTTP DELETE Requests  //
////////////////////////////

/**
 * DO NOT REMOVE THIS EXPORT. It links this page to index.ts for API routing. Removing this will disconnect this file.
 */
export { router as recordsAudioRouter };
