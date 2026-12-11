import { bandFor } from "@/features/site/IntegrityBadge";

import type { IntegrityScore, Site } from "@sagas/contracts";
import {
  boiseBounds,
  cachedBoiseDiscovery,
  neighbourhoodBoundaries,
} from "@sagas/read-model/boise";
import { publicSiteIdentity } from "@sagas/read-model/discovery";

import type { SiteListEntry } from "./siteDiscovery";
import { MapDiscovery } from "./MapDiscovery";

export function summariseSites(
  snapshot: readonly Site[],
  getIntegrity: (slug: string) => IntegrityScore,
): SiteListEntry[] {
  const { entries } = cachedBoiseDiscovery(snapshot);
  const bands = new Map(
    snapshot.map((site) => {
      const { overall } = getIntegrity(site.slug);
      return [
        publicSiteIdentity(site).id,
        Number.isFinite(overall) ? bandFor(overall) : undefined,
      ] as const;
    }),
  );
  return entries.map((site) => {
    const band = bands.get(site.id);
    return {
      site,
      integrityLabel: band?.label ?? "Documentation level unavailable",
      integrityInvitation: band?.invitation ?? "",
    };
  });
}

export function MapView({ sites }: { sites: SiteListEntry[] }) {
  return (
    <MapDiscovery
      sites={sites}
      bounds={boiseBounds}
      boundaries={neighbourhoodBoundaries}
      token={process.env.NEXT_PUBLIC_MAPBOX_TOKEN}
    />
  );
}
