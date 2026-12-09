import type {
  LanguageCode,
  NewSourceRecord,
  RecordChoices,
  SourceRecord,
} from "@sagas/contracts";

import { CURRENT_TERMS_VERSION } from "./guestApi";

export interface SubmitWrittenRecordInput {
  siteId: string;
  contributorId: string;
  text: string;
  note?: string;
  language: LanguageCode;
  capturedAt?: string;
  choices: RecordChoices;
  termsVersion?: string;
}

export interface RecordApi {
  submitWrittenRecord(input: SubmitWrittenRecordInput): Promise<SourceRecord>;
  getRecordsByRegion(
    params:
      | { west: number; south: number; east: number; north: number }
      | { lng: number; lat: number; radiusMeters: number },
  ): Promise<SourceRecord[]>;
  getRecordsByContributor(displayName: string): Promise<SourceRecord[]>;
  getRecordsByDate(params: {
    date?: string;
    from?: string;
    to?: string;
    field?: "created" | "captured" | "either";
  }): Promise<SourceRecord[]>;
  getRecordsByLanguage(language: LanguageCode): Promise<SourceRecord[]>;
}

type Fetch = typeof fetch;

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

/**
 * Builds the HTTP client for `/records` endpoints on capture-api.
 */
export function createRecordClient({
  baseUrl = "/api",
  fetchImpl = (...args: Parameters<Fetch>) => fetch(...args),
}: { baseUrl?: string; fetchImpl?: Fetch } = {}): RecordApi {
  async function getList(path: string): Promise<SourceRecord[]> {
    const response = await fetchImpl(`${baseUrl}${path}`, {
      headers: { accept: "application/json" },
    });
    if (!response.ok) {
      throw new Error(
        await readErrorMessage(
          response,
          `Request to ${path} failed (${response.status}).`,
        ),
      );
    }
    return (await response.json()) as SourceRecord[];
  }

  return {
    async submitWrittenRecord(input) {
      const payload: NewSourceRecord = {
        siteId: input.siteId,
        contributorId: input.contributorId,
        text: input.text.trim(),
        ...(input.note?.trim() ? { note: input.note.trim() } : {}),
        language: input.language,
        ...(input.capturedAt?.trim()
          ? { capturedAt: new Date(input.capturedAt.trim()).toISOString() }
          : {}),
        submission: "submitted",
        media: [],
        choices: input.choices,
        termsVersion: input.termsVersion ?? CURRENT_TERMS_VERSION,
        createdAt: new Date().toISOString(),
      };

      const response = await fetchImpl(`${baseUrl}/records/submit`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(
          await readErrorMessage(
            response,
            `Could not submit record (${response.status}).`,
          ),
        );
      }

      return (await response.json()) as SourceRecord;
    },

    async getRecordsByRegion(params) {
      const query = new URLSearchParams();
      if ("west" in params) {
        query.set("west", String(params.west));
        query.set("south", String(params.south));
        query.set("east", String(params.east));
        query.set("north", String(params.north));
      } else {
        query.set("lng", String(params.lng));
        query.set("lat", String(params.lat));
        query.set("radiusMeters", String(params.radiusMeters));
      }
      return getList(`/records/region?${query.toString()}`);
    },

    async getRecordsByContributor(displayName) {
      return getList(
        `/records/by-contributor?displayName=${encodeURIComponent(displayName.trim())}`,
      );
    },

    async getRecordsByDate(params) {
      const query = new URLSearchParams();
      if (params.date) query.set("date", params.date);
      if (params.from) query.set("from", params.from);
      if (params.to) query.set("to", params.to);
      if (params.field) query.set("field", params.field);
      return getList(`/records/by-date?${query.toString()}`);
    },

    async getRecordsByLanguage(language) {
      return getList(
        `/records/by-language?language=${encodeURIComponent(language)}`,
      );
    },
  };
}

export const recordApi: RecordApi = createRecordClient();
