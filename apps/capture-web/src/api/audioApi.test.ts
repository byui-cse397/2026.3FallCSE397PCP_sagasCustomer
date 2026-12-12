import { describe, expect, it, vi } from "vitest";

import { AudioApiError, createAudioClient } from "./audioApi";

interface Answer {
  status: number;
  body?: unknown;
}

/**
 * A stand-in for the browser's `fetch`, so the client can be tested without a
 * server. Every call answers with the same response, built from `answer`.
 *
 * @param answer - What the fake server answers with: `status` is the HTTP
 *   status, and `body` is sent as JSON when it is an object, as is when it is
 *   a string, and left empty when it is missing.
 * @returns A Vitest mock of `fetch`. Pass it as `fetchImpl` to
 *   `createAudioClient`, then read `mock.calls` to check what the client sent
 *   (the URL, method, headers and body).
 */
function fakeFetch(answer: Answer) {
  return vi.fn<typeof fetch>(() => {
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

const choices = {
  rightToShare: true,
  studentAccess: true,
  public: "yes",
  location: "keep",
  mentionsPeople: "no",
} as const;

const input = {
  siteId: "site-1",
  contributorId: "guest-1",
  note: "  A note  ",
  language: "eu",
  choices,
  originalFilename: "story.webm",
  contentType: "audio/webm",
  byteSize: 1234,
} as const;

describe("createAudioClient.createAudioRecord", () => {
  it("posts the metadata to /api/records/audio and returns the ids", async () => {
    const fetchImpl = fakeFetch({
      status: 201,
      body: { recordId: "r-1", mediaId: "m-1" },
    });
    const client = createAudioClient({ fetchImpl });

    const created = await client.createAudioRecord(input);

    expect(created).toEqual({ recordId: "r-1", mediaId: "m-1" });
    const [url, init] = fetchImpl.mock.calls[0] ?? [];
    expect(url).toBe("/api/records/audio");
    expect(init?.method).toBe("POST");
    const sent = JSON.parse(init?.body as string) as Record<string, unknown>;
    expect(sent).toMatchObject({
      siteId: "site-1",
      contributorId: "guest-1",
      note: "A note",
      language: "eu",
      originalFilename: "story.webm",
      contentType: "audio/webm",
      byteSize: 1234,
      termsVersion: "provisional-0.2",
    });
    expect(sent).not.toHaveProperty("capturedAt");
  });

  it("reads a plain error message from the API", async () => {
    const client = createAudioClient({
      fetchImpl: fakeFetch({ status: 400, body: { error: "Nope." } }),
    });
    await expect(client.createAudioRecord(input)).rejects.toMatchObject({
      message: "Nope.",
      status: 400,
      retryable: false,
    });
  });

  it("reads the first message out of a flattened validation error", async () => {
    const client = createAudioClient({
      fetchImpl: fakeFetch({
        status: 400,
        body: {
          error: {
            formErrors: [],
            fieldErrors: { contentType: ["Unsupported audio format."] },
          },
        },
      }),
    });
    await expect(client.createAudioRecord(input)).rejects.toThrow(
      "Unsupported audio format.",
    );
  });

  it("treats a server error as retryable", async () => {
    const client = createAudioClient({ fetchImpl: fakeFetch({ status: 500 }) });
    await expect(client.createAudioRecord(input)).rejects.toMatchObject({
      status: 500,
      retryable: true,
    });
  });

  it("reports a network failure as retryable and says the recording is safe", async () => {
    const client = createAudioClient({
      fetchImpl: vi.fn<typeof fetch>(() =>
        Promise.reject(new TypeError("offline")),
      ),
    });
    const error = await client
      .createAudioRecord(input)
      .catch((e: unknown) => e);
    expect(error).toBeInstanceOf(AudioApiError);
    expect(error).toMatchObject({ retryable: true });
    expect((error as Error).message).toContain("saved on this device");
  });
});

describe("createAudioClient.uploadAudioFile", () => {
  it("PUTs the bytes with the content type", async () => {
    const fetchImpl = fakeFetch({ status: 200, body: { processing: "ready" } });
    const client = createAudioClient({ fetchImpl });
    const file = new Blob(["abc"], { type: "audio/webm" });

    await client.uploadAudioFile("m-1", file, "audio/webm");

    const [url, init] = fetchImpl.mock.calls[0] ?? [];
    expect(url).toBe("/api/records/audio/m-1/file");
    expect(init?.method).toBe("PUT");
    expect((init?.headers as Record<string, string>)["content-type"]).toBe(
      "audio/webm",
    );
    expect(init?.body).toBe(file);
  });

  it("explains a 413 without retrying", async () => {
    const client = createAudioClient({ fetchImpl: fakeFetch({ status: 413 }) });
    await expect(
      client.uploadAudioFile("m-1", new Blob(["x"]), "audio/webm"),
    ).rejects.toMatchObject({ status: 413, retryable: false });
  });

  it("passes on the API's message for a 415", async () => {
    const client = createAudioClient({
      fetchImpl: fakeFetch({
        status: 415,
        body: {
          error: "The file's contents do not match its declared format.",
        },
      }),
    });
    await expect(
      client.uploadAudioFile("m-1", new Blob(["x"]), "audio/webm"),
    ).rejects.toMatchObject({
      status: 415,
      retryable: false,
      message: "The file's contents do not match its declared format.",
    });
  });

  it("treats a dropped connection as retryable", async () => {
    const client = createAudioClient({
      fetchImpl: vi.fn<typeof fetch>(() =>
        Promise.reject(new TypeError("dropped")),
      ),
    });
    await expect(
      client.uploadAudioFile("m-1", new Blob(["x"]), "audio/webm"),
    ).rejects.toMatchObject({ retryable: true });
  });
});

describe("createAudioClient.audioFileUrl", () => {
  it("builds the playback URL from the media id", () => {
    expect(createAudioClient().audioFileUrl("m 1")).toBe(
      "/api/records/audio/m%201/file",
    );
    expect(createAudioClient({ baseUrl: "http://x" }).audioFileUrl("m-1")).toBe(
      "http://x/records/audio/m-1/file",
    );
  });
});
