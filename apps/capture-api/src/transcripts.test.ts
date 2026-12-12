/**
 * Transcripts of a recording: submitting one, and listing them.
 *
 * Like pendingTranslation.test.ts, these talk to a running API over HTTP. In one terminal:
 *
 *   pnpm --filter @sagas/capture-api dev
 *
 * and in another:
 *
 *   CAPTURE_API_URL=http://localhost:3001 pnpm --filter @sagas/capture-api test
 *
 * Without CAPTURE_API_URL they're skipped.
 *
 * Nothing in the API stores audio yet, so the tests make a record through the API and
 * then add the `audio_records` row that makes it a recording straight into the database.
 * That needs DATABASE_URL, which db.ts reads from the repo-root .env.
 */
import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const base = process.env.CAPTURE_API_URL ?? "";

const choices = {
  rightToShare: true,
  studentAccess: false,
  public: "later",
  location: "remove",
  mentionsPeople: "not_sure",
};

// A site id of its own per run, so records left by earlier runs don't get in the way.
const siteId = `transcripts-test-${randomUUID()}`;

interface Stored {
  id: string;
  contributorId: string;
  text?: string;
  parent?: { role: string; recordId?: string; window?: { start: number; end: number }; method?: string };
}

function recordBody(overrides: Record<string, unknown> = {}) {
  return {
    siteId,
    contributorId: "guest-owner",
    text: "A story about the freight depot.",
    language: "en",
    submission: "submitted",
    media: [],
    choices,
    termsVersion: "provisional-0.1",
    createdAt: new Date().toISOString(),
    ...overrides,
  };
}

function post(path: string, body: unknown) {
  return fetch(`${base}${path}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

async function submitRecord(overrides: Record<string, unknown> = {}): Promise<string> {
  const response = await post("/records/submit", recordBody(overrides));
  expect(response.status).toBe(201);
  return ((await response.json()) as Stored).id;
}

function transcriptBody(recordId: string, overrides: Record<string, unknown> = {}, parent: Record<string, unknown> = {}) {
  return recordBody({
    contributorId: "guest-transcriber",
    text: "He said the trains ran late.",
    parent: { role: "transcript", recordId, window: { start: 0, end: 30 }, method: "human", ...parent },
    ...overrides,
  });
}

async function transcripts(recordId: string): Promise<Stored[]> {
  const response = await fetch(`${base}/records/${recordId}/transcripts`);
  expect(response.status).toBe(200);
  return (await response.json()) as Stored[];
}

describe.skipIf(!base)("transcripts, against a running API", () => {
  let query: (text: string, values?: unknown[]) => Promise<unknown>;
  let end: () => Promise<void>;
  let recording: string;
  let otherRecording: string;
  let writtenOnly: string;

  async function makeRecording(): Promise<string> {
    // The contract needs a record to carry text, media or a link, and /submit stores no media yet.
    const id = await submitRecord({ note: "An interview." });
    await query(
      `insert into audio_records (record_id, content_type, original_filename) values ($1, 'wav', 'interview.wav')`,
      [id],
    );
    return id;
  }

  beforeAll(async () => {
    const { pool } = await import("./db");
    query = (text, values) => pool.query(text, values);
    end = () => pool.end();
    recording = await makeRecording();
    otherRecording = await makeRecording();
    writtenOnly = await submitRecord();
  });

  afterAll(async () => {
    // Deleting the records cascades to their audio rows.
    await query("delete from records where site_id = $1", [siteId]);
    await end();
  });

  describe("POST /records", () => {
    it("takes a record at /records and at /records/submit", async () => {
      expect((await post("/records", recordBody())).status).toBe(201);
      expect((await post("/records/submit", recordBody())).status).toBe(201);
    });

    it("stores a transcript with a window and echoes its parent", async () => {
      const response = await post("/records", transcriptBody(recording));
      expect(response.status).toBe(201);
      const stored = (await response.json()) as Stored;
      expect(stored.parent).toEqual({
        role: "transcript",
        recordId: recording,
        window: { start: 0, end: 30 },
        method: "human",
      });
      expect(stored.contributorId).toBe("guest-transcriber");
    });

    it("stores a transcript with no window", async () => {
      const response = await post("/records", transcriptBody(recording, {}, { window: undefined }));
      expect(response.status).toBe(201);
    });

    it("answers 400 when the recording does not exist", async () => {
      const response = await post("/records", transcriptBody(randomUUID()));
      expect(response.status).toBe(400);
    });

    it("answers 400 when the recording id is not a UUID", async () => {
      const response = await post("/records", transcriptBody("not-a-uuid"));
      expect(response.status).toBe(400);
    });

    it("answers 400 when the parent is a record but not a recording", async () => {
      const response = await post("/records", transcriptBody(writtenOnly));
      expect(response.status).toBe(400);
    });

    it("answers 400 without text", async () => {
      const blank = await post("/records", transcriptBody(recording, { text: "   " }));
      expect(blank.status).toBe(400);
      const missing = await post("/records", transcriptBody(recording, { text: undefined, note: "Only a note." }));
      expect(missing.status).toBe(400);
    });

    it("answers 400 without a method", async () => {
      const response = await post("/records", transcriptBody(recording, {}, { method: undefined }));
      expect(response.status).toBe(400);
    });

    it("answers 400 when it points at a claim", async () => {
      const response = await post(
        "/records",
        transcriptBody(recording, {}, { recordId: undefined, claimId: "claim-1", window: undefined }),
      );
      expect(response.status).toBe(400);
    });

    it("answers 400 when the window ends before it starts", async () => {
      const response = await post("/records", transcriptBody(recording, {}, { window: { start: 30, end: 10 } }));
      expect(response.status).toBe(400);
    });

    it("answers 400 when a window has a claim and no recording", async () => {
      const response = await post(
        "/records",
        transcriptBody(recording, {}, { recordId: undefined, claimId: "claim-1" }),
      );
      expect(response.status).toBe(400);
    });
  });

  describe("GET /records/:id/transcripts", () => {
    it("is empty when nobody has transcribed the recording", async () => {
      const fresh = await makeRecording();
      expect(await transcripts(fresh)).toEqual([]);
    });

    it("keeps two transcripts of the same window, each credited to its author", async () => {
      const target = await makeRecording();
      const window = { start: 5, end: 25 };
      for (const contributorId of ["guest-ana", "guest-ben"]) {
        const response = await post(
          "/records",
          transcriptBody(target, { contributorId, text: `Version by ${contributorId}` }, { window }),
        );
        expect(response.status).toBe(201);
      }

      const list = await transcripts(target);
      expect(list.map((t) => t.contributorId).sort()).toEqual(["guest-ana", "guest-ben"]);
      expect(list.every((t) => t.parent?.window?.start === 5 && t.parent.window.end === 25)).toBe(true);
    });

    it("lists transcripts of different windows", async () => {
      const target = await makeRecording();
      await post("/records", transcriptBody(target, {}, { window: { start: 0, end: 10 } }));
      await post("/records", transcriptBody(target, {}, { window: { start: 10, end: 20 } }));
      expect(await transcripts(target)).toHaveLength(2);
    });

    it("lists the oldest first, drafts included", async () => {
      const target = await makeRecording();
      await post("/records", transcriptBody(target, { text: "newest", createdAt: "2026-03-01T00:00:00Z" }));
      await post("/records", transcriptBody(target, { text: "oldest", createdAt: "2026-01-01T00:00:00Z" }));
      await post(
        "/records",
        transcriptBody(target, { text: "draft", submission: "draft", createdAt: "2026-02-01T00:00:00Z" }),
      );
      expect((await transcripts(target)).map((t) => t.text)).toEqual(["oldest", "draft", "newest"]);
    });

    it("leaves out translations and transcripts of another recording", async () => {
      const target = await makeRecording();
      const transcript = await post("/records", transcriptBody(target, { text: "mine" }));
      const mine = ((await transcript.json()) as Stored).id;
      await post("/records", transcriptBody(otherRecording, { text: "elsewhere" }));
      const translation = await post(
        "/records",
        recordBody({ text: "Translated.", parent: { role: "translation", recordId: target, method: "human" } }),
      );
      expect(translation.status).toBe(201);

      expect((await transcripts(target)).map((t) => t.id)).toEqual([mine]);
    });

    it("answers 404 for an unknown or malformed id", async () => {
      expect((await fetch(`${base}/records/${randomUUID()}/transcripts`)).status).toBe(404);
      expect((await fetch(`${base}/records/not-a-uuid/transcripts`)).status).toBe(404);
    });
  });
});
