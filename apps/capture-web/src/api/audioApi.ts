/**
 * The audio record endpoints on capture-api, as the page uses them.
 *
 * Making an audio record is two requests (see
 * `apps/capture-api/src/api-routes/records-audio.ts`):
 *
 *   POST /records/audio             describes the file, makes a draft record
 *   PUT  /records/audio/:id/file    sends the bytes; the record is submitted
 *   GET  /records/audio/:id/file    the file again, for playback
 *
 * They are separate so that a failed upload can be tried again without making
 * a second record: the page keeps the `mediaId` and repeats only the PUT.
 */
import type { LanguageCode, RecordChoices } from "@sagas/contracts";

import { CURRENT_TERMS_VERSION } from "./guestApi";

/**
 * What the page passes to `createAudioRecord` (step 1 of an upload): the
 * record's details and a description of the file that will follow.
 *
 * The client tidies it before sending: `note` is trimmed and left out when
 * blank, empty optional fields are dropped, and `termsVersion` defaults to the
 * current terms (`CURRENT_TERMS_VERSION`). The API checks it against
 * `newAudioRecordSchema` in `apps/capture-api/src/api-routes/audioRules.ts`.
 */
export interface CreateAudioRecordInput {
  siteId: string;
  contributorId: string;
  note?: string;
  language?: LanguageCode;
  /** An ISO date or date-time. Left out when the contributor did not say. */
  capturedAt?: string;
  choices: RecordChoices;
  termsVersion?: string;
  originalFilename: string;
  contentType: string;
  byteSize: number;
}

/** The ids the API made for a draft audio record. */
export interface CreatedAudioRecord {
  recordId: string;
  mediaId: string;
}

/**
 * What the audio client can do. Pages use this interface, not `fetch`, so tests
 * can pass a fake and the real client (`createAudioClient`) can change without
 * touching the pages.
 *
 * - `createAudioRecord`: step 1. Describes the file and makes a draft record.
 *   Resolves with its `recordId` and `mediaId`.
 * - `uploadAudioFile`: step 2. Sends the file's bytes for that `mediaId`.
 *   Resolves with nothing once the server has the file; the record is then
 *   submitted. Safe to repeat with the same file.
 * - `audioFileUrl`: the link to play a stored file. Makes no request.
 *
 * The two steps reject with an `AudioApiError`, whose `retryable` says whether
 * trying again could help.
 */
export interface AudioApi {
  createAudioRecord(input: CreateAudioRecordInput): Promise<CreatedAudioRecord>;
  uploadAudioFile(
    mediaId: string,
    file: Blob,
    contentType: string,
  ): Promise<void>;
  audioFileUrl(mediaId: string): string;
}

/**
 * A failed audio request, with a message the page can show as it is.
 *
 * `retryable` says whether trying the same request again could work: true for
 * a network failure or a server error, false when the API refused the file.
 */
export class AudioApiError extends Error {
  readonly status: number | undefined;
  readonly retryable: boolean;

  /**
   * Makes an error for a failed audio request.
   *
   * @param message - What went wrong, written for the contributor so the page
   *   can show it as is (for example "That recording is larger than 100 MB.").
   * @param options - `status` is the HTTP status the server answered with;
   *   leave it out when the request never reached the server (a network
   *   failure). `retryable` says whether sending the same request again could
   *   work: true for network failures and server errors (5xx), false when the
   *   server refused the file (400, 413, 415).
   */
  constructor(
    message: string,
    options: { status?: number; retryable: boolean },
  ) {
    super(message);
    this.name = "AudioApiError";
    this.status = options.status;
    this.retryable = options.retryable;
  }
}

type Fetch = typeof fetch;

/**
 * Finds the best message in an error response. The API answers either
 * `{ error: "text" }` or, for a body that failed validation, the flattened Zod
 * error `{ error: { formErrors, fieldErrors } }`.
 */
async function readErrorMessage(
  response: Response,
): Promise<string | undefined> {
  try {
    const body = (await response.json()) as { error?: unknown };
    if (typeof body.error === "string" && body.error.trim()) return body.error;
    if (body.error && typeof body.error === "object") {
      const flat = body.error as {
        formErrors?: string[];
        fieldErrors?: Record<string, string[] | undefined>;
      };
      const first =
        flat.formErrors?.[0] ?? Object.values(flat.fieldErrors ?? {}).flat()[0];
      if (first) return first;
    }
  } catch {
    // Not JSON. The fallback below is used.
  }
  return undefined;
}

/**
 * Turns a refused response into an error with a message for the contributor.
 *
 * @param response - A response that was not ok.
 * @param action - What was being attempted, for the fallback message.
 */
async function toError(
  response: Response,
  action: string,
): Promise<AudioApiError> {
  const { status } = response;
  const fromServer = await readErrorMessage(response);
  if (status === 413) {
    return new AudioApiError(
      "That recording is larger than 100 MB. Please choose a smaller file.",
      { status, retryable: false },
    );
  }
  if (status === 415) {
    return new AudioApiError(
      fromServer ?? "The server does not accept this audio format.",
      { status, retryable: false },
    );
  }
  const serverProblem = status >= 500;
  return new AudioApiError(
    fromServer ??
      `Could not ${action} (${status}).${serverProblem ? " Please try again." : ""}`,
    { status, retryable: serverProblem },
  );
}

/** What the page tells someone when the request never reached the server. */
const NETWORK_MESSAGE =
  "Could not reach the server. Your recording is still saved on this device, so you can try again.";

/**
 * Builds the client for the audio endpoints.
 *
 * @param options - `baseUrl` is where requests go (default `/api`, which the
 * Vite dev server forwards to capture-api). `fetchImpl` is the function used
 * to make requests; tests pass a fake.
 */
export function createAudioClient({
  baseUrl = "/api",
  fetchImpl = (...args: Parameters<Fetch>) => fetch(...args),
}: { baseUrl?: string; fetchImpl?: Fetch } = {}): AudioApi {
  /** Sends a request, turning a rejected fetch into a retryable error. */
  async function send(path: string, init: RequestInit): Promise<Response> {
    try {
      return await fetchImpl(`${baseUrl}${path}`, init);
    } catch {
      throw new AudioApiError(NETWORK_MESSAGE, { retryable: true });
    }
  }

  return {
    async createAudioRecord(input) {
      const payload = {
        siteId: input.siteId,
        contributorId: input.contributorId,
        ...(input.note?.trim() ? { note: input.note.trim() } : {}),
        ...(input.language ? { language: input.language } : {}),
        ...(input.capturedAt?.trim()
          ? { capturedAt: input.capturedAt.trim() }
          : {}),
        choices: input.choices,
        termsVersion: input.termsVersion ?? CURRENT_TERMS_VERSION,
        originalFilename: input.originalFilename,
        contentType: input.contentType,
        byteSize: input.byteSize,
      };
      const response = await send("/records/audio", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          accept: "application/json",
        },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw await toError(response, "save the record");
      return (await response.json()) as CreatedAudioRecord;
    },

    async uploadAudioFile(mediaId, file, contentType) {
      const response = await send(
        `/records/audio/${encodeURIComponent(mediaId)}/file`,
        {
          method: "PUT",
          headers: { "content-type": contentType, accept: "application/json" },
          body: file,
        },
      );
      if (!response.ok) throw await toError(response, "upload the recording");
    },

    audioFileUrl(mediaId) {
      return `${baseUrl}/records/audio/${encodeURIComponent(mediaId)}/file`;
    },
  };
}

export const audioApi: AudioApi = createAudioClient();
