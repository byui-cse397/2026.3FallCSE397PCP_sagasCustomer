import { describe, expect, it } from "vitest";

import type { Site } from "@sagas/contracts";
import type {
  Boundary,
  BoundaryGeometry,
  Position,
} from "@sagas/read-model/discovery";
import { loadWorld } from "@sagas/fixtures/acceptance";
import {
  boiseDiscovery,
  neighbourhoodBoundaries,
} from "@sagas/read-model/boise";
import {
  discoverSites,
  displayPositions,
  pointPosition,
  publicSiteIdentities,
} from "@sagas/read-model/discovery";
import { filterSites } from "./siteDiscovery";

it("numbers equal public names by public slug regardless of input order", () => {
  const sites = [
    { id: "c", slug: "third", name: "Hays Bakery" },
    { id: "a", slug: "another", name: "Hays Bakery" },
    { id: "unique", slug: "unique", name: "Unique Place" },
    { id: "site-hays-1116", slug: "hays-1116", name: "1116 Hays Street" },
  ];
  const names = {
    another: "Hays Bakery (1)",
    bakery: "Hays Bakery (2)",
    third: "Hays Bakery (3)",
    unique: "Unique Place",
  };
  for (const order of [sites, [...sites].reverse()]) {
    expect(Object.fromEntries(
      publicSiteIdentities(order).map(({ slug, name }) => [slug, name]),
    )).toEqual(names);
  }
});

const square = [
  [0, 0],
  [10, 0],
  [10, 10],
  [0, 10],
  [0, 0],
];
const hole = [
  [3, 3],
  [7, 3],
  [7, 7],
  [3, 7],
  [3, 3],
];
const geometry: BoundaryGeometry = {
  type: "Polygon",
  coordinates: [square, hole],
};
const boundary: Boundary = {
  type: "Feature",
  id: "park",
  properties: { id: "park", name: "Park" },
  geometry,
};

function site(id: string, coordinates: Position): Site {
  return {
    id,
    slug: id,
    name: id,
    aka: ["Alias"],
    coordinates,
    address: "Private street",
    city: "Private city",
    coordinatePrecision: "surveyed",
  };
}

describe("neighbourhood discovery", () => {
  it("distinguishes interiors, boundaries, holes, and the parts of a multipolygon", () => {
    expect(pointPosition([1, 1], geometry)).toBe("inside");
    expect(pointPosition([0, 5], geometry)).toBe("boundary");
    expect(pointPosition([3, 5], geometry)).toBe("boundary");
    expect(pointPosition([5, 5], geometry)).toBe("outside");
    expect(pointPosition([11, 1], geometry)).toBe("outside");
    expect(
      pointPosition([21, 1], {
        type: "MultiPolygon",
        coordinates: [
          [square, hole],
          [
            [
              [20, 0],
              [22, 0],
              [22, 2],
              [20, 2],
              [20, 0],
            ],
          ],
        ],
      }),
    ).toBe("inside");
  });

  it("keeps uniquely matched edges, and reports missing or ambiguous matches without pins", () => {
    const adjacent: Boundary = {
      ...boundary,
      id: "other",
      properties: { id: "other", name: "Other" },
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [10, 0],
            [11, 0],
            [11, 10],
            [10, 10],
            [10, 0],
          ],
        ],
      },
    };
    const { entries, issues } = discoverSites(
      [
        site("hole", [5, 5]),
        site("shared-edge", [10, 5]),
        site("edge", [0, 5]),
      ],
      [boundary, adjacent],
    );
    expect(issues).toEqual([
      { siteId: "hole", kind: "unmatched" },
      { siteId: "shared-edge", kind: "ambiguous" },
    ]);
    expect(entries.map(({ neighbourhood }) => neighbourhood?.id)).toEqual([
      undefined,
      undefined,
      "park",
    ]);
    expect(
      entries.slice(0, 2).every((entry) => !entry.displayCoordinates),
    ).toBe(true);
  });

  it("places distinct pins with spacing strictly inside concave, holed and narrow geometries", () => {
    const shapes: BoundaryGeometry[] = [
      geometry,
      {
        type: "Polygon",
        coordinates: [
          [
            [0, 0],
            [10, 0],
            [10, 2],
            [2, 2],
            [2, 10],
            [0, 10],
            [0, 0],
          ],
        ],
      },
      {
        type: "MultiPolygon",
        coordinates: [
          [
            [
              [0, 0],
              [1e-5, 1e-5],
              [1e-5, 1.001e-5],
              [0, 0],
            ],
          ],
          [
            [
              [2e-5, 0],
              [3e-5, 1e-5],
              [3e-5, 1.001e-5],
              [2e-5, 0],
            ],
          ],
        ],
      },
    ];
    for (const shape of shapes) {
      const positions = displayPositions(shape, 8);
      expect(positions).toHaveLength(8);
      expect(
        positions.every((point) => pointPosition(point, shape) === "inside"),
      ).toBe(true);
      expect(new Set(positions.map(String)).size).toBe(8);
    }
    const spread = displayPositions(geometry, 5);
    for (const [index, [x, y]] of spread.entries()) {
      for (const [otherX, otherY] of spread.slice(index + 1)) {
        expect(Math.hypot(x - otherX, y - otherY)).toBeGreaterThan(3);
      }
    }
  });

  it("uses stable IDs and geometry independent of order and precise coordinates", () => {
    const original = discoverSites(
      [site("a", [1, 1]), site("b", [2, 2])],
      [boundary],
    );
    const moved = discoverSites(
      [site("b", [9, 9]), site("a", [8, 8])],
      [boundary],
    );
    expect([...moved.entries].reverse()).toEqual(original.entries);
    const json = JSON.stringify(original.entries);
    expect(json).not.toMatch(/Private|coordinatePrecision|"coordinates"/);
  });

  it("keeps sites with missing, non-finite or out-of-range coordinates in the list only", () => {
    const inputs = [
      { ...site("missing", [1, 1]), coordinates: undefined },
      site("non-finite", [NaN, 1]),
      site("out-of-range", [1, 91]),
    ];
    const { entries, issues } = discoverSites(inputs, [boundary]);
    expect(issues).toEqual(inputs.map(({ id }) => ({ siteId: id, kind: "invalid" })));
    expect(entries).toEqual(inputs.map(({ id, slug, name, aka }) => ({ id, slug, name, aka })));
  });

  it("searches published fixture names and aliases without matching the city", () => {
    const { entries } = boiseDiscovery(loadWorld("t3").map(({ site }) => site));
    const rows = entries.map((site) => ({
      site,
      integrityLabel: "Thin record",
      integrityInvitation: "",
    }));
    expect(filterSites("VasiLE'S", rows).map(({ site }) => site.slug)).toEqual(["shoe-repair"]);
    expect(filterSites("1114 Hays", rows)).toEqual([]);
    expect(filterSites("Hays Shoe Repair", rows).map(({ site }) => site.slug)).toEqual(["shoe-repair"]);
    expect(filterSites("1116", rows)).toEqual([]);
    expect(filterSites("Hays Bakery", rows).map(({ site }) => site.slug)).toEqual(["bakery"]);
    expect(filterSites("Boise, Idaho", rows)).toEqual([]);
  });

  it.each(["t0", "t1", "t2", "t3"] as const)(
    "verifies all published fixture sites at %s",
    (state) => {
      const features = neighbourhoodBoundaries.features;
      expect(features).toHaveLength(35);
      expect(new Set(features.map(({ id }) => id)).size).toBe(35);
      const allSites = loadWorld(state).map(({ site }) => site);
      const { entries, issues } = boiseDiscovery(allSites);
      expect(issues).toEqual([]);
      expect(entries).toEqual(
        boiseDiscovery([...allSites].reverse()).entries.reverse(),
      );
      for (const [index, entry] of entries.entries()) {
        const raw = allSites[index];
        const feature = features.find(
          ({ id }) => id === entry.neighbourhood?.id,
        );
        if (!raw || !feature || !entry.displayCoordinates)
          throw new Error("Missing fixture membership or pin");
        expect(pointPosition(raw.coordinates, feature.geometry)).not.toBe(
          "outside",
        );
        expect(pointPosition(entry.displayCoordinates, feature.geometry)).toBe(
          "inside",
        );
        expect(entry.displayCoordinates).not.toEqual(raw.coordinates);
      }
    },
  );
});
