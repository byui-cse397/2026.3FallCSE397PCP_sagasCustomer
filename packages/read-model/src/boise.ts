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

export function boiseDiscovery(sites: Site[]) {
  return discoverSites(sites, neighbourhoodBoundaries.features);
}
