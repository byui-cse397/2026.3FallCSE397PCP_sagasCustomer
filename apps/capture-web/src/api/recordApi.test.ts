import { describe, expect, it, vi } from "vitest";
import { newSourceRecord } from "@sagas/contracts";

import { createRecordClient } from "./recordApi";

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

describe("createRecordClient", () => {
  it("submits a contract-valid written record to POST /api/records/submit", async () => {
    const stored = {
      id: "22222222-2222-4222-8222-222222222222",
      siteId: "site-001",
      contributorId: "11111111-1111-4111-8111-111111111111",
      text: "My grandfather worked at the depot.",
      language: "en",
      submission: "submitted",
      media: [],
      choices: {
        rightToShare: true,
        studentAccess: true,
        public: "yes",
        location: "keep",
        mentionsPeople: "no",
      },
      termsVersion: "provisional-0.2",
      createdAt: "2026-12-02T12:00:00.000Z",
    };

    const fetchImpl = fakeFetch({ status: 201, body: stored });
    const api = createRecordClient({ baseUrl: "/api", fetchImpl });

    const result = await api.submitWrittenRecord({
      siteId: "site-001",
      contributorId: "11111111-1111-4111-8111-111111111111",
      text: " My grandfather worked at the depot. ",
      language: "en",
      choices: {
        rightToShare: true,
        studentAccess: true,
        public: "yes",
        location: "keep",
        mentionsPeople: "no",
      },
    });

    expect(fetchImpl.mock.calls[0]?.[0]).toBe("/api/records/submit");
    const init = fetchImpl.mock.calls[0]?.[1];
    expect(init?.method).toBe("POST");
    const sent = JSON.parse(init?.body as string) as unknown;
    expect(newSourceRecord.safeParse(sent).success).toBe(true);
    expect(result.id).toBe(stored.id);
  });

  it("queries region, contributor, date, and language search endpoints", async () => {
    const fetchImpl = fakeFetch(
      { status: 200, body: [] },
      { status: 200, body: [] },
      { status: 200, body: [] },
      { status: 200, body: [] },
    );
    const api = createRecordClient({ baseUrl: "/api", fetchImpl });

    await api.getRecordsByRegion({
      west: -116.3,
      south: 43.5,
      east: -116.1,
      north: 43.7,
    });
    await api.getRecordsByContributor("Maite");
    await api.getRecordsByDate({ date: "2026-12-02", field: "created" });
    await api.getRecordsByLanguage("eu");

    expect(fetchImpl.mock.calls[0]?.[0]).toBe(
      "/api/records/region?west=-116.3&south=43.5&east=-116.1&north=43.7",
    );
    expect(fetchImpl.mock.calls[1]?.[0]).toBe(
      "/api/records/by-contributor?displayName=Maite",
    );
    expect(fetchImpl.mock.calls[2]?.[0]).toBe(
      "/api/records/by-date?date=2026-12-02&field=created",
    );
    expect(fetchImpl.mock.calls[3]?.[0]).toBe(
      "/api/records/by-language?language=eu",
    );
  });
});
