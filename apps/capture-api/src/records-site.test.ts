import { describe, expect, it } from "vitest";
import { newSourceRecord } from "@sagas/contracts";

const base = process.env.CAPTURE_API_URL ?? "";

describe("Records site & count endpoints contract", () => {
  it("validates a record payload targeted at a siteId", () => {
    const parsed = newSourceRecord.safeParse({
      siteId: "00000000-0000-0000-0000-000000000001",
      contributorId: "guest-test",
      text: "Oral history note at the freight depot.",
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
      createdAt: "2026-11-30T12:00:00Z",
    });
    expect(parsed.success).toBe(true);
  });
});

describe.skipIf(!base)("Records site & count endpoints against a running server", () => {
  let createdRecordId: string;
  const testSiteId = "test-site-records-api";

  it("submits a record and retrieves it via GET /records/:id and GET /records?siteId=", async () => {
    const submitRes = await fetch(`${base}/records/submit`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        siteId: testSiteId,
        contributorId: "guest-test",
        text: "Record for site query and count verification.",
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
        createdAt: new Date().toISOString(),
      }),
    });

    expect(submitRes.status).toBe(201);
    const created = (await submitRes.json()) as { id: string; siteId: string };
    createdRecordId = created.id;

    const byIdRes = await fetch(`${base}/records/${createdRecordId}`);
    expect(byIdRes.status).toBe(200);
    const byId = (await byIdRes.json()) as { id: string };
    expect(byId.id).toBe(createdRecordId);

    const bySiteRes = await fetch(`${base}/records?siteId=${encodeURIComponent(testSiteId)}`);
    expect(bySiteRes.status).toBe(200);
    const list = (await bySiteRes.json()) as { id: string }[];
    expect(list.some((r) => r.id === createdRecordId)).toBe(true);

    const countsRes = await fetch(`${base}/records/counts?siteIds=${encodeURIComponent(testSiteId)}`);
    expect(countsRes.status).toBe(200);
    const counts = (await countsRes.json()) as Record<string, number>;
    expect(counts[testSiteId]).toBeGreaterThanOrEqual(1);
  });

  it("returns 404 for non-UUID on GET /records/:id", async () => {
    const res = await fetch(`${base}/records/not-a-uuid`);
    expect(res.status).toBe(404);
  });
});
