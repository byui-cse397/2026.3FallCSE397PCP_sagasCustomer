import { describe, expect, it, vi } from "vitest";

import type { Site } from "@sagas/contracts";

import { createSiteClient } from "./siteApi";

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

function calledUrl(fetchImpl: ReturnType<typeof fakeFetch>, n = 0): string {
  const input = fetchImpl.mock.calls[n]?.[0];
  if (typeof input !== "string")
    throw new Error("fetch was not called with a string URL.");
  return input;
}

describe("Site API Client", () => {
  const mockSite: Site = {
    id: "a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d",
    slug: "basque-center",
    name: "Basque Center",
    aka: ["The Center"],
    coordinates: [-116.20331, 43.61533],
    address: "601 Grove St",
    city: "Boise",
    coordinatePrecision: "approximate",
  };

  it("submits a new site via POST /sites and returns the created site", async () => {
    const fetchImpl = fakeFetch({ status: 201, body: mockSite });
    const client = createSiteClient({ baseUrl: "/api", fetchImpl });

    const result = await client.createSite({
      name: "Basque Center",
      aka: ["The Center"],
      coordinates: [-116.20331, 43.61533],
      address: "601 Grove St",
      city: "Boise",
    });

    expect(calledUrl(fetchImpl, 0)).toBe("/api/sites");
    const options = fetchImpl.mock.calls[0]?.[1];
    expect(options?.method).toBe("POST");
    expect(result.id).toBe(mockSite.id);
    expect(result.name).toBe("Basque Center");
  });

  it("handles location deduplication response with bundled flag", async () => {
    const bundledSite = { ...mockSite, bundled: true };
    const fetchImpl = fakeFetch({ status: 200, body: bundledSite });
    const client = createSiteClient({ baseUrl: "/api", fetchImpl });

    const result = await client.createSite({
      name: "Basque Center Annex",
      coordinates: [-116.20331, 43.61533],
    });

    expect(result.bundled).toBe(true);
    expect(result.id).toBe(mockSite.id);
  });

  it("lists sites or queries sites by search term", async () => {
    const fetchImpl = fakeFetch({ status: 200, body: [mockSite] });
    const client = createSiteClient({ baseUrl: "/api", fetchImpl });

    const results = await client.getSites("Basque");
    expect(calledUrl(fetchImpl, 0)).toBe("/api/sites?q=Basque");
    expect(results).toHaveLength(1);
    expect(results[0]?.slug).toBe("basque-center");
  });

  it("fetches a single site by id or slug", async () => {
    const fetchImpl = fakeFetch({ status: 200, body: mockSite });
    const client = createSiteClient({ baseUrl: "/api", fetchImpl });

    const result = await client.getSite("basque-center");
    expect(calledUrl(fetchImpl, 0)).toBe("/api/sites/basque-center");
    expect(result?.name).toBe("Basque Center");
  });

  it("returns null when a site is not found (404)", async () => {
    const fetchImpl = fakeFetch({ status: 404 });
    const client = createSiteClient({ baseUrl: "/api", fetchImpl });

    const result = await client.getSite("non-existent");
    expect(result).toBeNull();
  });

  it("deletes a site via DELETE /sites/:id", async () => {
    const fetchImpl = fakeFetch({ status: 200, body: { ok: true } });
    const client = createSiteClient({ baseUrl: "/api", fetchImpl });

    const ok = await client.deleteSite(mockSite.id);
    expect(calledUrl(fetchImpl, 0)).toBe(`/api/sites/${mockSite.id}`);
    expect(fetchImpl.mock.calls[0]?.[1]?.method).toBe("DELETE");
    expect(ok).toBe(true);
  });

  function sentJsonBody(
    fetchImpl: { mock: { calls: unknown[][] } },
    callIndex = 0,
  ): Record<string, unknown> {
    const init = fetchImpl.mock.calls[callIndex]?.[1];
    const raw =
      typeof init === "object" &&
      init !== null &&
      "body" in init &&
      typeof init.body === "string"
        ? init.body
        : "";
    expect(raw.length).toBeGreaterThan(0);
    return JSON.parse(raw) as Record<string, unknown>;
  }

  it("includes optional type in POST /sites when creating a site", async () => {
    const fetchImpl = fakeFetch({
      status: 201,
      body: { ...mockSite, type: "civic" },
    });
    const client = createSiteClient({ baseUrl: "/api", fetchImpl });

    const created = await client.createSite({
      name: "  Boise City Hall ",
      type: "civic",
      aka: ["City Hall"],
      coordinates: [-116.2023, 43.615],
      address: " 150 N Capitol Blvd ",
      city: " Boise ",
      coordinatePrecision: "surveyed",
    });

    expect(calledUrl(fetchImpl, 0)).toBe("/api/sites");
    expect(fetchImpl.mock.calls[0]?.[1]?.method).toBe("POST");
    expect(sentJsonBody(fetchImpl)).toEqual({
      name: "Boise City Hall",
      type: "civic",
      aka: ["City Hall"],
      coordinates: [-116.2023, 43.615],
      address: "150 N Capitol Blvd",
      city: "Boise",
      coordinatePrecision: "surveyed",
    });
    expect(created.type).toBe("civic");
  });

  it("updates a site via PATCH /sites/:id including type", async () => {
    const updatedSite = {
      ...mockSite,
      name: "Updated Place",
      type: "worship" as const,
      aka: ["Old Hall"],
      address: "200 Main St",
      city: "Boise",
      coordinatePrecision: "approximate" as const,
    };
    const fetchImpl = fakeFetch({ status: 200, body: updatedSite });
    const client = createSiteClient({ baseUrl: "/api", fetchImpl });

    const result = await client.updateSite(mockSite.id, {
      name: " Updated Place ",
      type: "worship",
      aka: ["Old Hall"],
      address: " 200 Main St ",
      city: " Boise ",
      coordinatePrecision: "approximate",
    });

    expect(calledUrl(fetchImpl, 0)).toBe(`/api/sites/${mockSite.id}`);
    expect(fetchImpl.mock.calls[0]?.[1]?.method).toBe("PATCH");
    expect(sentJsonBody(fetchImpl)).toEqual({
      name: "Updated Place",
      type: "worship",
      aka: ["Old Hall"],
      address: "200 Main St",
      city: "Boise",
      coordinatePrecision: "approximate",
    });
    expect(result).toEqual(updatedSite);
  });

  it("omits undefined fields on partial PATCH /sites/:id updates", async () => {
    const fetchImpl = fakeFetch({
      status: 200,
      body: { ...mockSite, type: "outdoors" },
    });
    const client = createSiteClient({ baseUrl: "/api", fetchImpl });

    await client.updateSite(mockSite.id, { type: "outdoors" });

    expect(sentJsonBody(fetchImpl)).toEqual({ type: "outdoors" });
  });

  it("throws when PATCH /sites/:id returns an error response", async () => {
    const fetchImpl = fakeFetch({
      status: 400,
      body: { error: "Invalid site type" },
    });
    const client = createSiteClient({ baseUrl: "/api", fetchImpl });

    await expect(
      client.updateSite(mockSite.id, { name: "Test" }),
    ).rejects.toThrow("Invalid site type");
  });
});
