import { describe, expect, it } from "vitest";

import type { Site } from "@sagas/contracts";

import type { MapNode } from "../api/types";
import { mergeSitesWithCounts } from "./searchFilter";

const NODES: MapNode[] = [
  {
    siteId: "site-1",
    name: "Anduiza Hotel and Fronton",
    coordinates: [-116.203, 43.615],
    recordCount: 3,
  },
];

const SITES: Site[] = [
  {
    id: "site-1",
    slug: "anduiza-hotel-and-fronton",
    name: "Anduiza Hotel and Fronton",
    aka: ["The Fronton"],
    coordinates: [-116.203, 43.615],
    address: "620 W Grove St",
    city: "Boise",
    coordinatePrecision: "approximate",
  },
  {
    id: "site-2",
    slug: "basque-center",
    name: "Basque Center",
    aka: ["Euzkaldunak"],
    coordinates: [-116.202, 43.615],
    address: "601 Grove St",
    city: "Boise",
    coordinatePrecision: "approximate",
  },
];

describe("mergeSitesWithCounts", () => {
  it("keeps the exact API-returned sites order and attaches record counts", () => {
    const merged = mergeSitesWithCounts(SITES, NODES);
    expect(merged).toHaveLength(2);
    expect(merged[0]).toEqual({
      siteId: "site-1",
      name: "Anduiza Hotel and Fronton",
      recordCount: 3,
      aka: ["The Fronton"],
      city: "Boise",
      address: "620 W Grove St",
    });
    expect(merged[1]).toEqual({
      siteId: "site-2",
      name: "Basque Center",
      recordCount: 0,
      aka: ["Euzkaldunak"],
      city: "Boise",
      address: "601 Grove St",
    });
  });

  it("preserves filtered API results without re-adding unmatched nodes", () => {
    const filteredSites = SITES.slice(1);
    const merged = mergeSitesWithCounts(filteredSites, NODES);
    expect(merged).toHaveLength(1);
    expect(merged[0]?.siteId).toBe("site-2");
  });
});
