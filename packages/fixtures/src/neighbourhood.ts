import { neighbourhoods } from '../geo/neighbourhoods';

/** A neighbourhood as a public route can show it: its name and its bounding box. */
export interface Neighbourhood {
  name: string;
  /** [west, south, east, north], in longitude and latitude. */
  bounds: [number, number, number, number];
}

/** Whether a point falls inside a ring, by counting how many edges a line from it crosses. */
function inRing([x, y]: readonly [number, number], ring: readonly [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i];
    const b = ring[j];
    if (!a || !b) continue;
    const [xi, yi] = a;
    const [xj, yj] = b;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/**
 * The neighbourhood a point falls in, or undefined outside the city's boundaries. The first ring
 * of a boundary is its outline and any others are holes.
 */
export function neighbourhoodAt(point: readonly [number, number]): Neighbourhood | undefined {
  const found = neighbourhoods.find(
    ({ rings: [outline, ...holes] }) =>
      outline !== undefined && inRing(point, outline) && !holes.some((h) => inRing(point, h)),
  );
  return found ? { name: found.name, bounds: found.bounds } : undefined;
}
