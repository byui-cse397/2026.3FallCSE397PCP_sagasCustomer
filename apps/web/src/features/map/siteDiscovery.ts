import type { DiscoverySite } from '@sagas/read-model/discovery';

export interface SiteListEntry {
  site: DiscoverySite;
  integrityLabel: string;
  integrityInvitation: string;
}

export interface Viewport {
  west: number;
  east: number;
  south: number;
  north: number;
}

export function siteHref(site: Pick<DiscoverySite, 'slug'>) {
  return `/sites/${encodeURIComponent(site.slug)}`;
}

export function usableCoordinates(
  site: DiscoverySite,
): [number, number] | undefined {
  const coordinates = site.displayCoordinates;
  if (!coordinates) return;
  const [longitude, latitude] = coordinates;
  if (
    Number.isFinite(longitude) &&
    longitude >= -180 &&
    longitude <= 180 &&
    Number.isFinite(latitude) &&
    latitude >= -90 &&
    latitude <= 90
  )
    return coordinates;
}

function inViewport(
  [longitude, latitude]: [number, number],
  viewport: Viewport,
) {
  const { west, east, south, north } = viewport;
  const offset = (((longitude - west) % 360) + 360) % 360;
  const width = east - west;
  return (
    latitude >= south &&
    latitude <= north &&
    (width >= 360 || offset <= (width < 0 ? width + 360 : width))
  );
}

const normalize = (text: string) =>
  text.trim().replace(/\s+/g, ' ').toLowerCase();

export function matchesSiteName(query: string, site: DiscoverySite) {
  const needle = normalize(query);
  return [site.name, ...(site.aka ?? [])].some((name) =>
    normalize(name).includes(needle),
  );
}

export function filterSites(
  query: string,
  sites: SiteListEntry[],
  viewport?: Viewport,
) {
  return sites.filter(({ site }) => {
    if (!matchesSiteName(query, site)) return false;

    // Keep these results discoverable. The list labels them separately when a viewport is active.
    const coordinates = usableCoordinates(site);
    return !viewport || !coordinates || inViewport(coordinates, viewport);
  });
}
