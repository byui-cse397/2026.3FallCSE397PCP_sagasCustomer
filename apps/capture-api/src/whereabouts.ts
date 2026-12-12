import { neighbourhoodAt } from "@sagas/fixtures";

/** [west, south, east, north], in degrees. */
export type Box = [number, number, number, number];

export interface Whereabouts {
  neighbourhood: string | null;
  bounds: Box;
}

/**
 * Where a public route says a place is: the neighbourhood its true point falls
 * in, from the boundaries in `packages/fixtures/geo/`, and that neighbourhood's
 * bounds. Outside the city's neighbourhoods there's no name, and the bounds are
 * the 0.01-degree square around the point, about a kilometre across. The shared
 * mock in `packages/mock-apis` answers the same way.
 *
 * @param point - The place's true point, [longitude, latitude].
 */
export function whereabouts(point: readonly [number, number]): Whereabouts {
  const found = neighbourhoodAt(point);
  if (found) return { neighbourhood: found.name, bounds: found.bounds };
  const west = Math.floor(point[0] * 100) / 100;
  const south = Math.floor(point[1] * 100) / 100;
  const step = (c: number) => Math.round((c + 0.01) * 100) / 100;
  return { neighbourhood: null, bounds: [west, south, step(west), step(south)] };
}

/**
 * A row's stored whereabouts, or, for a row saved before they were stored, the
 * ones worked out from its true point (`lng` and `lat` in the row).
 */
export function whereaboutsOf(row: Record<string, unknown>): Whereabouts {
  const bounds = row.bounds;
  if (
    Array.isArray(bounds) &&
    bounds.length === 4 &&
    bounds.every((b) => Number.isFinite(Number(b)))
  ) {
    return {
      neighbourhood: typeof row.neighbourhood === "string" ? row.neighbourhood : null,
      bounds: bounds.map(Number) as Box,
    };
  }
  return whereabouts([Number(row.lng), Number(row.lat)]);
}

/** Whether two boxes share any ground, edges included. */
export function overlaps(
  [west, south, east, north]: Box,
  box: { west: number; south: number; east: number; north: number },
): boolean {
  return west <= box.east && east >= box.west && south <= box.north && north >= box.south;
}
