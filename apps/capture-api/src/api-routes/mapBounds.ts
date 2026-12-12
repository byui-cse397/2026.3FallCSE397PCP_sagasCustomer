export interface BoundingBox {
  west: number;
  south: number;
  east: number;
  north: number;
}

export type ParsedBounds =
  | { kind: "none" }
  | { kind: "bbox"; bounds: BoundingBox }
  | { kind: "invalid"; error: string };

/**
 * Parses and validates optional Mapbox bounding-box query parameters
 * (`west`, `south`, `east`, `north`).
 */
export function parseBounds(query: Record<string, unknown>): ParsedBounds {
  const keys = ["west", "south", "east", "north"] as const;
  const raw = keys.map((k) => query[k]);
  const provided = raw.filter((v) => v !== undefined);

  if (provided.length === 0) {
    return { kind: "none" };
  }
  if (provided.length !== keys.length) {
    return {
      kind: "invalid",
      error: "west, south, east, and north must all be provided together.",
    };
  }

  const nums = raw.map((v) =>
    typeof v === "string" && v.trim() !== "" ? Number(v) : Number.NaN,
  );
  if (nums.some((n) => !Number.isFinite(n))) {
    return {
      kind: "invalid",
      error: "Bounding box coordinates must be valid numbers.",
    };
  }

  const [west, south, east, north] = nums as [number, number, number, number];
  if (west < -180 || west > 180 || east < -180 || east > 180) {
    return {
      kind: "invalid",
      error: "Longitude bounds must be between -180 and 180.",
    };
  }
  if (south < -90 || south > 90 || north < -90 || north > 90) {
    return {
      kind: "invalid",
      error: "Latitude bounds must be between -90 and 90.",
    };
  }
  if (west > east || south > north) {
    return {
      kind: "invalid",
      error: "Bounding box requires west <= east and south <= north.",
    };
  }

  return { kind: "bbox", bounds: { west, south, east, north } };
}

/**
 * Chooses how a validated bounding box should be filtered in PostGIS:
 * - `"world"`: full-Earth boxes (`[-180, -90, 180, 90]`) match all sites.
 * - `"geography"`: regional spans (< 180° lon, off poles) use the GiST `geography` index.
 * - `"geometry"`: wide/polar spans avoid spherical `ST_MakeEnvelope::geography` collapse.
 */
export function boundsFilterMode(
  bounds: BoundingBox,
): "world" | "geography" | "geometry" {
  if (
    bounds.west <= -180 &&
    bounds.south <= -90 &&
    bounds.east >= 180 &&
    bounds.north >= 90
  ) {
    return "world";
  }
  if (
    bounds.east - bounds.west < 180 &&
    bounds.south > -90 &&
    bounds.north < 90
  ) {
    return "geography";
  }
  return "geometry";
}
