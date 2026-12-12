/**
 * Small pure helpers for the story map.
 *
 * They live outside the components so they can be tested without a browser or
 * a Mapbox canvas.
 */
import type { Bounds, MapNode } from "./types";

/**
 *  Whether a node is inside the bounds or the area that is currently on screen.
 *
 * Coordinates are [longitude, latitude], so index 0 is compared with west/east
 * and index 1 with south/north. Swapping these fails silently; see docs/GIS.md.
 * Bounds that cross the antimeridian are not handled, and nothing in this
 * project is near it.
 *
 * @param node - The place to check; [longitude, latitude].
 * @param bounds - The rectangle to check against (west/east longitudes, south/north latitudes).
 * @returns - true if the place is inside the rectangle or on its edge.
 */
export function isInBounds(node: MapNode, bounds: Bounds): boolean {
  // Only the in-browser dummy client filters this way, the way a server would.
  // The map never pins from these coordinates; see `pinOf`.
  if (!node.coordinates) return false;
  const [lng, lat] = node.coordinates;
  return (
    lng >= bounds.west &&
    lng <= bounds.east &&
    lat >= bounds.south &&
    lat <= bounds.north
  );
}

/**
 * Where a place's pin goes: a point inside its neighbourhood's bounds, never
 * the place's own coordinates. The sponsor decided that the map never pins a
 * place at its real location (18 November, the experience layer's M8).
 *
 * This is a placeholder. The point comes from the place's id, so it stays put
 * between loads and says nothing about where the place is, but it isn't the
 * even spacing inside the neighbourhood's shape that M8 asks for. That spacing
 * depends on every place in the neighbourhood, so it has to come from the
 * server, and this map should draw whatever position the server sends.
 *
 * @param node - The place to pin.
 * @returns [longitude, latitude], or undefined when the node has no bounds.
 */
export function pinOf(node: MapNode): [number, number] | undefined {
  if (!node.bounds) return undefined;
  const [west, south, east, north] = node.bounds;
  const [x, y] = spread(node.siteId);
  // Kept a tenth of the way in from each edge, so a pin never sits on the boundary.
  return [
    west + (east - west) * (0.1 + 0.8 * x),
    south + (north - south) * (0.1 + 0.8 * y),
  ];
}

/** Two numbers from 0 to 1 that depend only on `id` (FNV-1a, split in two). */
function spread(id: string): [number, number] {
  let hash = 0x811c9dc5;
  for (let i = 0; i < id.length; i++) {
    hash ^= id.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return [(hash & 0xffff) / 0xffff, (hash >>> 16) / 0xffff];
}

/** The properties each GeoJSON feature carries, read back on hover and click. */
export interface NodeFeatureProperties {
  // GeoJSON properties are an open key/value bag, so this keeps the type
  // assignable to what Mapbox's setData expects.
  [key: string]: string | number;
  siteId: string;
  name: string;
  recordCount: number;
}

/** A GeoJSON point feature for one node. Structurally what Mapbox accepts. */
export interface NodeFeature {
  type: "Feature";
  id: string;
  geometry: { type: "Point"; coordinates: [number, number] };
  properties: NodeFeatureProperties;
}

export interface NodeFeatureCollection {
  type: "FeatureCollection";
  features: NodeFeature[];
}

/**
 * Nodes as a GeoJSON FeatureCollection, which is what a Mapbox source takes.
 *
 * Each point comes from `pinOf`. GeoJSON is longitude first, the same as the
 * contract, so there is nothing to convert. A node with no bounds is left off
 * the map.
 *
 * @param nodes - The places to draw.
 * @returns A GeoJSON FeatureCollection with one Point feature per place, carrying its siteId, name and recordCount as properties.
 */
export function nodesToGeoJSON(nodes: MapNode[]): NodeFeatureCollection {
  return {
    type: "FeatureCollection",
    features: nodes.flatMap((node) => {
      const pin = pinOf(node);
      if (!pin) return [];
      return [
        {
          type: "Feature" as const,
          id: node.siteId,
          geometry: { type: "Point" as const, coordinates: pin },
          properties: {
            siteId: node.siteId,
            name: node.name,
            recordCount: node.recordCount,
          },
        },
      ];
    }),
  };
}

/**
 * Delay a call until things go quiet for `waitMs`.
 *
 * Used so panning the map fires one request when it stops, rather than one per
 * frame. `cancel` drops a pending call, for when the map is torn down.
 */
export function debounce<Args extends unknown[]>(
  fn: (...args: Args) => void,
  waitMs: number,
) {
  let timer: ReturnType<typeof setTimeout> | undefined;

  const debounced = (...args: Args) => {
    if (timer !== undefined) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = undefined;
      fn(...args);
    }, waitMs);
  };

  debounced.cancel = () => {
    if (timer !== undefined) clearTimeout(timer);
    timer = undefined;
  };

  return debounced;
}
