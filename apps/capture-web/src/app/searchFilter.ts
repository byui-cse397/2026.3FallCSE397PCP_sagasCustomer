import type { Site } from "@sagas/contracts";

import type { MapNode } from "../api/types";

export interface SearchablePlace {
  siteId: string;
  name: string;
  recordCount: number;
  aka: string[];
  city?: string;
  address?: string;
}

/**
 * Combines API-returned sites (either all sites or filtered via `GET /sites?q=...`)
 * with record counts from `GET /map/nodes`.
 */
export function mergeSitesWithCounts(
  sites: Site[],
  nodes: MapNode[],
): SearchablePlace[] {
  const countsBySiteId = new Map<string, number>();
  for (const node of nodes) {
    countsBySiteId.set(node.siteId, node.recordCount);
  }

  return sites.map((site) => ({
    siteId: site.id,
    name: site.name,
    recordCount: countsBySiteId.get(site.id) ?? 0,
    aka: site.aka,
    ...(site.city ? { city: site.city } : {}),
    ...(site.address ? { address: site.address } : {}),
  }));
}
