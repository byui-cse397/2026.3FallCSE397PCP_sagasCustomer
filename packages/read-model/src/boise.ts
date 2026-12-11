import type { Site } from "@sagas/contracts";

import type { BoundaryCollection, BoundaryGeometry, Bounds } from "./discovery";
import source from "../../fixtures/geo/boise-neighborhood-associations.geojson?raw";
import { discoverSites, geometryBounds } from "./discovery";

const cityData = JSON.parse(source) as {
  features: {
    properties: { ASSOCIATIONID: number; ASSOCIATIONNAME: string };
    geometry: BoundaryGeometry;
  }[];
};

export const neighbourhoodBoundaries: BoundaryCollection = {
  type: "FeatureCollection",
  features: cityData.features.map(({ geometry, properties }) => ({
    type: "Feature",
    id: String(properties.ASSOCIATIONID),
    properties: {
      id: String(properties.ASSOCIATIONID),
      name: properties.ASSOCIATIONNAME,
    },
    geometry,
  })),
};

const [[west, south], [east, north]] = geometryBounds(
  neighbourhoodBoundaries.features.map(({ geometry }) => geometry),
);
// Allow camera padding at the outer boundaries and space for nearby Boise destinations.
const horizontalPadding = (east - west) * 0.15;
const verticalPadding = (north - south) * 0.15;
export const boiseBounds: Bounds = [
  [west - horizontalPadding, south - verticalPadding],
  [east + horizontalPadding, north + verticalPadding],
];

export function boiseDiscovery(sites: readonly Site[]) {
  return discoverSites(sites, neighbourhoodBoundaries.features);
}

type BoiseDiscovery = ReturnType<typeof boiseDiscovery>;
const discoveryBySnapshot = new WeakMap<
  readonly Site[],
  {
    readonly entries: Readonly<BoiseDiscovery["entries"]>;
    readonly issues: Readonly<BoiseDiscovery["issues"]>;
  }
>();

/** Use the immutable site array from listSites() as the loaded-state key. */
export function cachedBoiseDiscovery(snapshot: readonly Site[]) {
  const existing = discoveryBySnapshot.get(snapshot);
  if (existing) return existing;

  const { entries, issues } = boiseDiscovery(snapshot);
  for (const entry of entries) {
    if (entry.aka) entry.aka = [...entry.aka];
    Object.freeze(entry.aka);
    Object.freeze(entry.neighbourhood);
    Object.freeze(entry.displayCoordinates);
    Object.freeze(entry);
  }
  for (const issue of issues) Object.freeze(issue);
  const result = Object.freeze({
    entries: Object.freeze(entries),
    issues: Object.freeze(issues),
  });
  discoveryBySnapshot.set(snapshot, result);
  return result;
}
