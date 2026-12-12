import { describe, expect, it } from "vitest";
import { site } from "@sagas/contracts";

const base = process.env.CAPTURE_API_URL ?? "";

describe("Sites API Schema Validation", () => {
  const newSiteSchema = site.omit({ id: true, slug: true });

  it("validates a complete new site payload", () => {
    const validPayload = {
      name: "Basque Museum & Cultural Center",
      aka: ["Basque Museum", "Cultural Center"],
      coordinates: [-116.20331, 43.61533] as [number, number],
      address: "607 Grove St",
      city: "Boise",
      coordinatePrecision: "approximate" as const,
    };

    const parsed = newSiteSchema.safeParse(validPayload);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.name).toBe("Basque Museum & Cultural Center");
      expect(parsed.data.coordinates).toEqual([-116.20331, 43.61533]);
    }
  });

  it("rejects invalid coordinates format", () => {
    const invalidCoords = {
      name: "Invalid Coordinates Site",
      aka: [],
      coordinates: [-116.20331], // Missing latitude
      address: "Somewhere",
      city: "Boise",
      coordinatePrecision: "approximate",
    };

    const parsed = newSiteSchema.safeParse(invalidCoords);
    expect(parsed.success).toBe(false);
  });

  it("accepts a place's type and refuses one that isn't on the list", () => {
    const place = {
      name: "Corner Market",
      aka: [],
      coordinates: [-116.2016, 43.6149] as [number, number],
      address: "",
      city: "Boise",
      coordinatePrecision: "approximate" as const,
    };
    expect(newSiteSchema.safeParse({ ...place, type: "business" }).success).toBe(true);
    expect(newSiteSchema.safeParse(place).success).toBe(true);
    expect(newSiteSchema.safeParse({ ...place, type: "castle" }).success).toBe(false);
  });

  it("rejects missing name", () => {
    const missingName = {
      aka: [],
      coordinates: [-116.20331, 43.61533],
      address: "Somewhere",
      city: "Boise",
      coordinatePrecision: "approximate",
    };

    const parsed = newSiteSchema.safeParse(missingName);
    expect(parsed.success).toBe(false);
  });
});

describe.skipIf(!base)("Sites API against a running server", () => {
  let createdId: string;
  let createdSlug: string;

  const testSitePayload = {
    name: "Historic Freight Depot",
    aka: ["Old Depot", "Train Station"],
    coordinates: [-116.215, 43.608] as [number, number],
    address: "Eastside Rail Yards",
    city: "Boise",
    coordinatePrecision: "approximate" as const,
    type: "transport" as const,
  };

  it("creates a new site via POST /sites", async () => {
    const res = await fetch(`${base}/sites`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(testSitePayload),
    });

    expect(res.status).toBe(201);
    const data = (await res.json()) as {
      id: string;
      slug: string;
      name: string;
      type?: string;
      neighbourhood: string | null;
      bounds: [number, number, number, number];
    };
    expect(data.id).toBeDefined();
    expect(data.type).toBe("transport");
    expect(data.slug).toContain("historic-freight-depot");
    expect(data.name).toBe("Historic Freight Depot");
    // A public route gives the neighbourhood and its bounds, never the true point or the address.
    expect(data).not.toHaveProperty("coordinates");
    expect(data).not.toHaveProperty("address");
    const [west, south, east, north] = data.bounds;
    expect(west <= -116.215 && -116.215 <= east && south <= 43.608 && 43.608 <= north).toBe(true);

    createdId = data.id;
    createdSlug = data.slug;
  });

  it("bundles duplicate location on POST /sites via address or proximity", async () => {
    // Attempt to create another place at the exact same address
    const duplicatePayload = {
      name: "Depot Platform Annex",
      aka: ["Annex Track"],
      coordinates: [-116.21501, 43.60801] as [number, number], // ~1 meter away
      address: "Eastside Rail Yards",
      city: "Boise",
      coordinatePrecision: "approximate" as const,
    };

    const res = await fetch(`${base}/sites`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(duplicatePayload),
    });

    expect(res.status).toBe(200);
    const data = (await res.json()) as { id: string; bundled?: boolean; aka: string[] };
    expect(data.id).toBe(createdId);
    expect(data.bundled).toBe(true);
    expect(data.aka).toContain("Annex Track");
  });

  it("retrieves site by ID via GET /sites/:id", async () => {
    const res = await fetch(`${base}/sites/${createdId}`);
    expect(res.status).toBe(200);
    const data = (await res.json()) as { id: string; name: string };
    expect(data.id).toBe(createdId);
    expect(data.name).toBe("Historic Freight Depot");
  });

  it("retrieves site by slug via GET /sites/:slug", async () => {
    const res = await fetch(`${base}/sites/${createdSlug}`);
    expect(res.status).toBe(200);
    const data = (await res.json()) as { id: string; slug: string };
    expect(data.slug).toBe(createdSlug);
  });

  it("searches sites by nickname via GET /sites?q=", async () => {
    const res = await fetch(`${base}/sites?q=Train`);
    expect(res.status).toBe(200);
    const list = (await res.json()) as { id: string; name: string }[];
    expect(list.some((s) => s.id === createdId)).toBe(true);
  });

  it("updates site details via PUT /sites/:id", async () => {
    const res = await fetch(`${base}/sites/${createdId}`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Historic Freight Depot & Museum",
        city: "Boise",
      }),
    });

    expect(res.status).toBe(200);
    const data = (await res.json()) as { name: string };
    expect(data.name).toBe("Historic Freight Depot & Museum");
  });

  it("retrieves empty site records via GET /sites/:id/records", async () => {
    const res = await fetch(`${base}/sites/${createdId}/records`);
    expect(res.status).toBe(200);
    const data = (await res.json()) as { siteId: string; records: unknown[] };
    expect(data.siteId).toBe(createdId);
    expect(Array.isArray(data.records)).toBe(true);
  });

  it("deletes a site via DELETE /sites/:id", async () => {
    const res = await fetch(`${base}/sites/${createdId}`, {
      method: "DELETE",
    });
    expect(res.status).toBe(200);

    // Verify 404 on subsequent get
    const verifyRes = await fetch(`${base}/sites/${createdId}`);
    expect(verifyRes.status).toBe(404);
  });
});
