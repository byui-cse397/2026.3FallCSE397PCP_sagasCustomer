import { bandFor } from "@/features/site/IntegrityBadge";

import type { IntegrityScore, Site } from "@sagas/contracts";
import {
  boiseBounds,
  boiseDiscovery,
  neighbourhoodBoundaries,
} from "@sagas/read-model/boise";
import { publicSiteIdentity } from "@sagas/read-model/discovery";

import type { SiteListEntry } from "./siteDiscovery";
import { MapDiscovery } from "./MapDiscovery";

export function summariseSites(
  rows: { site: Site; integrity: IntegrityScore }[],
): SiteListEntry[] {
  const { entries } = boiseDiscovery(rows.map(({ site }) => site));
  const bands = new Map(
    rows.map(({ site, integrity }) => [
      publicSiteIdentity(site).id,
      Number.isFinite(integrity.overall) ? bandFor(integrity.overall) : undefined,
    ]),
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
