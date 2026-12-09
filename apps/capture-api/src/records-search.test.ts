/**
 * Records search route tests.
 *
 * Keep `../db` and `./api-routes/records` unimported at module top-level so
 * running tests without `DATABASE_URL` or `CAPTURE_API_URL` skips cleanly
 * without initializing the Postgres Pool before `describe.skipIf`.
 */
import { describe, expect, it } from "vitest";
import { languageCode } from "@sagas/contracts";

const base = process.env.CAPTURE_API_URL ?? "";

describe("Records search contract parameters", () => {
  it("accepts all supported contract language codes including English", () => {
    for (const code of ["en", "eu", "es", "fr"]) {
      expect(languageCode.safeParse(code).success).toBe(true);
    }
    expect(languageCode.safeParse("xx").success).toBe(false);
  });
});

describe.skipIf(!base)("Records search API against a running server", () => {
  it("rejects invalid /records/region parameters with 400", async () => {
    const res = await fetch(`${base}/records/region`);
    expect(res.status).toBe(400);

    const badBbox = await fetch(
      `${base}/records/region?west=10&east=5&south=0&north=10`,
    );
    expect(badBbox.status).toBe(400);
  });

  it("queries /records/region by bounding box and radius", async () => {
    const bboxRes = await fetch(
      `${base}/records/region?west=-116.3&south=43.5&east=-116.1&north=43.7`,
    );
    expect(bboxRes.status).toBe(200);
    expect(Array.isArray(await bboxRes.json())).toBe(true);

    const radiusRes = await fetch(
      `${base}/records/region?lng=-116.20331&lat=43.61533&radiusMeters=2000`,
    );
    expect(radiusRes.status).toBe(200);
    expect(Array.isArray(await radiusRes.json())).toBe(true);
  });

  it("rejects missing displayName on /records/by-contributor and searches when provided", async () => {
    const badRes = await fetch(`${base}/records/by-contributor`);
    expect(badRes.status).toBe(400);

    const okRes = await fetch(
      `${base}/records/by-contributor?displayName=Maite`,
    );
    expect(okRes.status).toBe(200);
    expect(Array.isArray(await okRes.json())).toBe(true);
  });

  it("validates and queries /records/by-date", async () => {
    const badRes = await fetch(`${base}/records/by-date?date=not-a-date`);
    expect(badRes.status).toBe(400);

    const okRes = await fetch(
      `${base}/records/by-date?date=2026-12-01&field=either`,
    );
    expect(okRes.status).toBe(200);
    expect(Array.isArray(await okRes.json())).toBe(true);
  });

  it("validates and queries /records/by-language", async () => {
    const badRes = await fetch(`${base}/records/by-language?language=zz`);
    expect(badRes.status).toBe(400);

    const okRes = await fetch(`${base}/records/by-language?language=en`);
    expect(okRes.status).toBe(200);
    expect(Array.isArray(await okRes.json())).toBe(true);
  });
});
