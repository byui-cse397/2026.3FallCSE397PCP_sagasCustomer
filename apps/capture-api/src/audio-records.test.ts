/**
 * Audio records, over HTTP. Needs the API running, like the other integration
 * tests, and is skipped without CAPTURE_API_URL:
 *
 *   CAPTURE_API_URL=http://localhost:3001 pnpm --filter @sagas/capture-api test
 *
 * Each test makes its own site id, so runs do not see each other's records.
 */
import { describe, expect, it } from "vitest";

/**
 * Where the running API is, from CAPTURE_API_URL. Empty when it isn't set,
 * which makes `describe.skipIf(!base)` below skip every test in this file.
 */
const base = process.env.CAPTURE_API_URL ?? "";

/**
 * The first bytes of an mp3 with an ID3 tag, followed by filler.
 *
 * Only the start of the file is real (`ID3`, version 4, then empty header
 * bytes), because that is all `sniffAudioType` reads. The rest is text, so the
 * file is not playable, but the API accepts it as `audio/mpeg`.
 *
 * @param extra - Filler text after the header. Change it to get a file with
 *   different bytes (and a different checksum), or make it shorter to get a
 *   file of a different size.
 * @returns The fake file's bytes.
 */
function fakeMp3(extra = "fake-mp3-bytes-for-testing"): Uint8Array {
  return new Uint8Array([
    0x49,
    0x44,
    0x33,
    0x04,
    0x00,
    0x00,
    0x00,
    0x00,
    0x00,
    0x00,
    ...new TextEncoder().encode(extra),
  ]);
}

/**
 * A valid body for `POST /records/audio`, describing a fake mp3.
 *
 * Every field is filled in with a value the API accepts, so a test only has to
 * pass `overrides` for the one field it wants to break or change.
 *
 * @param siteId - The place the record is attached to. Tests use a fresh one
 *   (`newSite()`) so they do not see each other's records.
 * @param bytes - The file that will be uploaded. Only its length is used, as
 *   `byteSize`, so the later upload matches what was declared.
 * @param overrides - Fields to replace or add, such as
 *   `{ contentType: "audio/wav" }` or `{ byteSize: 0 }`.
 * @returns The request body, ready to pass to `createAudio`.
 */
function metadata(
  siteId: string,
  bytes: Uint8Array,
  overrides: Record<string, unknown> = {},
) {
  return {
    siteId,
    contributorId: "guest-audio-test",
    note: "A recording",
    language: "en",
    choices: {
      rightToShare: true,
      studentAccess: true,
      public: "yes",
      location: "keep",
      mentionsPeople: "no",
    },
    termsVersion: "provisional-0.2",
    originalFilename: "story.mp3",
    contentType: "audio/mpeg",
    byteSize: bytes.byteLength,
    ...overrides,
  };
}

/**
 * Step 1 of an upload: sends `POST /records/audio`, which makes a draft
 * record and answers with its `recordId` and `mediaId`.
 *
 * @param body - The request body, usually from `metadata()`. `unknown` on
 *   purpose, so tests can send bodies that are wrong or missing fields.
 * @returns The raw response, so a test can check its status (201 or 400)
 *   before reading the ids from its JSON.
 */
async function createAudio(body: unknown) {
  return fetch(`${base}/records/audio`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

/**
 * Step 2 of an upload: sends the file's bytes with
 * `PUT /records/audio/:mediaId/file`.
 *
 * @param mediaId - The id `createAudio` answered with.
 * @param bytes - The file to upload. Must be the size declared in step 1, or
 *   the API answers 400.
 * @param type - The `Content-Type` header to send. The API ignores it and
 *   checks the bytes themselves, so it does not change the result.
 * @returns The raw response, so a test can check its status (200, 400, 404,
 *   409 or 415).
 */
function putFile(mediaId: string, bytes: Uint8Array, type = "audio/mpeg") {
  return fetch(`${base}/records/audio/${mediaId}/file`, {
    method: "PUT",
    headers: { "content-type": type },
    body: new Blob([bytes]),
  });
}

/**
 * A site id nobody else uses, so each test sees only its own records.
 *
 * The audio routes do not check that a site exists, so a made-up id is
 * enough. The test that reads the place page makes a real site instead.
 *
 * @returns An id like `audio-test-<random UUID>`.
 */
const newSite = () => `audio-test-${crypto.randomUUID()}`;

describe.skipIf(!base)("audio records against a running server", () => {
  it("creates a draft that no list shows until the file arrives", async () => {
    const siteId = newSite();
    const bytes = fakeMp3();
    const res = await createAudio(metadata(siteId, bytes));
    expect(res.status).toBe(201);
    const { recordId, mediaId } = (await res.json()) as {
      recordId: string;
      mediaId: string;
    };
    expect(recordId).toMatch(/^[0-9a-f-]{36}$/);

    const before = (await (
      await fetch(`${base}/records?siteId=${siteId}`)
    ).json()) as unknown[];
    expect(before).toEqual([]);

    expect((await putFile(mediaId, bytes)).status).toBe(200);

    const after = (await (
      await fetch(`${base}/records?siteId=${siteId}`)
    ).json()) as {
      id: string;
      submission: string;
      media: {
        id: string;
        kind: string;
        processing: string;
        contentType: string;
      }[];
    }[];
    expect(after).toHaveLength(1);
    expect(after[0]?.id).toBe(recordId);
    expect(after[0]?.submission).toBe("submitted");
    expect(after[0]?.media[0]).toMatchObject({
      id: mediaId,
      kind: "audio",
      processing: "ready",
      contentType: "audio/mpeg",
    });
  });

  it("rejects an unsupported format and a bad size", async () => {
    const siteId = newSite();
    const bytes = fakeMp3();
    expect(
      (await createAudio(metadata(siteId, bytes, { contentType: "audio/wav" })))
        .status,
    ).toBe(400);
    expect(
      (await createAudio(metadata(siteId, bytes, { byteSize: 0 }))).status,
    ).toBe(400);
    expect(
      (
        await createAudio(
          metadata(siteId, bytes, { byteSize: 100 * 1024 * 1024 + 1 }),
        )
      ).status,
    ).toBe(400);
    const { choices: _choices, ...withoutChoices } = metadata(siteId, bytes);
    expect((await createAudio(withoutChoices)).status).toBe(400);
  });

  it("answers 400 for a body that is not the declared size", async () => {
    const created = await createAudio(metadata(newSite(), fakeMp3()));
    const { mediaId } = (await created.json()) as { mediaId: string };
    expect((await putFile(mediaId, fakeMp3("short"))).status).toBe(400);
  });

  it("answers 415 for a file that is not audio, even with an audio name", async () => {
    const bytes = fakeMp3();
    const created = await createAudio(metadata(newSite(), bytes));
    const { mediaId } = (await created.json()) as { mediaId: string };
    const text = new TextEncoder().encode("a".repeat(bytes.byteLength));
    expect((await putFile(mediaId, text)).status).toBe(415);
  });

  it("is safe to repeat, and refuses different bytes once ready", async () => {
    const bytes = fakeMp3();
    const created = await createAudio(metadata(newSite(), bytes));
    const { mediaId } = (await created.json()) as { mediaId: string };
    expect((await putFile(mediaId, bytes)).status).toBe(200);
    expect((await putFile(mediaId, bytes)).status).toBe(200);
    expect(
      (await putFile(mediaId, fakeMp3("DIFFERENT-bytes-for-test!!"))).status,
    ).toBe(409);
  });

  it("serves the file back, with ranges", async () => {
    const bytes = fakeMp3();
    const created = await createAudio(metadata(newSite(), bytes));
    const { mediaId } = (await created.json()) as { mediaId: string };
    await putFile(mediaId, bytes);

    const full = await fetch(`${base}/records/audio/${mediaId}/file`);
    expect(full.status).toBe(200);
    expect(full.headers.get("content-type")).toBe("audio/mpeg");
    expect(new Uint8Array(await full.arrayBuffer())).toEqual(bytes);

    const part = await fetch(`${base}/records/audio/${mediaId}/file`, {
      headers: { range: "bytes=0-2" },
    });
    expect(part.status).toBe(206);
    expect(await part.text()).toBe("ID3");
  });

  it("lists finished audio on the place page, and leaves drafts out", async () => {
    // A site of its own, at a random spot so it is never bundled with another.
    const unique = crypto.randomUUID();
    const lng = -116 + Math.random() * 0.5;
    const lat = 43 + Math.random() * 0.5;
    const siteRes = await fetch(`${base}/sites`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: `Audio test place ${unique}`,
        aka: [],
        coordinates: [lng, lat],
        address: `Audio test ${unique}`,
        city: "Boise",
        coordinatePrecision: "approximate",
      }),
    });
    expect([200, 201]).toContain(siteRes.status);
    const site = (await siteRes.json()) as { id: string };

    try {
      const bytes = fakeMp3();
      const created = await createAudio(metadata(site.id, bytes));
      const { recordId, mediaId } = (await created.json()) as {
        recordId: string;
        mediaId: string;
      };

      interface PlacePage {
        records: {
          id: string;
          audio?: { id: string; contentType: string }[];
        }[];
      }
      const read = async () =>
        (await (
          await fetch(`${base}/sites/${site.id}/records`)
        ).json()) as PlacePage;

      // Still a draft: the bytes have not arrived.
      expect((await read()).records).toEqual([]);

      await putFile(mediaId, bytes);
      const page = await read();
      expect(page.records).toHaveLength(1);
      expect(page.records[0]?.id).toBe(recordId);
      expect(page.records[0]?.audio).toEqual([
        expect.objectContaining({ id: mediaId, contentType: "audio/mpeg" }),
      ]);
    } finally {
      await fetch(`${base}/sites/${site.id}`, { method: "DELETE" });
    }
  });

  it("answers 404 for unknown ids and for a file that has not arrived", async () => {
    expect((await fetch(`${base}/records/audio/not-a-uuid/file`)).status).toBe(
      404,
    );
    expect(
      (
        await fetch(
          `${base}/records/audio/00000000-0000-4000-8000-000000000000/file`,
        )
      ).status,
    ).toBe(404);
    expect(
      (await putFile("00000000-0000-4000-8000-000000000000", fakeMp3())).status,
    ).toBe(404);

    const created = await createAudio(metadata(newSite(), fakeMp3()));
    const { mediaId } = (await created.json()) as { mediaId: string };
    expect((await fetch(`${base}/records/audio/${mediaId}/file`)).status).toBe(
      404,
    );
  });
});
