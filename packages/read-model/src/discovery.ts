import type { GraphState, Site, SourceRecord } from "@sagas/contracts";

export type Position = [number, number];
export type Bounds = [Position, Position];
type Ring = number[][];
type Polygon = Ring[];

export type BoundaryGeometry =
  | { type: "Polygon"; coordinates: Polygon }
  | { type: "MultiPolygon"; coordinates: Polygon[] };

export interface Neighbourhood {
  id: string;
  name: string;
}

export interface Boundary {
  type: "Feature";
  id: string;
  properties: Neighbourhood;
  geometry: BoundaryGeometry;
}

export interface BoundaryCollection {
  type: "FeatureCollection";
  features: Boundary[];
}

export interface DiscoverySite {
  id: Site["id"];
  slug: Site["slug"];
  name: Site["name"];
  aka?: string[] | null;
  neighbourhood?: Neighbourhood;
  displayCoordinates?: Position | null;
}

// Keep neutral public URLs and apply the approved names while fixtures catch up.
const publicSiteOverrides = new Map([
  ["hays-1114", { slug: "shoe-repair", id: "site-shoe-repair", name: "Hays Shoe Repair" }],
  ["hays-1116", { slug: "bakery", id: "site-bakery", name: "Hays Bakery" }],
]);

export function publicSiteIdentity({ id, slug, name }: Pick<Site, "id" | "slug" | "name">) {
  return { id, slug, name, ...publicSiteOverrides.get(slug) };
}

/** Resolve collisions across the full catalogue, before any discovery filters. */
export function publicSiteIdentities(sites: readonly Pick<Site, "id" | "slug" | "name">[]) {
  const identities = sites.map(publicSiteIdentity);
  const groups = new Map<string, typeof identities>();
  for (const identity of identities) {
    const group = groups.get(identity.name) ?? [];
    group.push(identity);
    groups.set(identity.name, group);
  }
  for (const [name, group] of groups) {
    if (group.length < 2) continue;
    group.sort((a, b) => (a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0));
    group.forEach((identity, index) => {
      identity.name = `${name} (${index + 1})`;
    });
  }
  return identities;
}

export function internalSiteSlug(slug: string) {
  for (const [internal, identity] of publicSiteOverrides) {
    if (identity.slug === slug) return internal;
  }
  return slug;
}

function polygons(geometry: BoundaryGeometry): Polygon[] {
  return geometry.type === "Polygon"
    ? [geometry.coordinates]
    : geometry.coordinates;
}

function ringPosition([x, y]: Position, ring: Ring) {
  let inside = false;
  for (let i = 0, previous = ring.length - 1; i < ring.length; previous = i++) {
    const [ax, ay] = ring[previous] ?? [];
    const [bx, by] = ring[i] ?? [];
    if (
      ax === undefined ||
      ay === undefined ||
      bx === undefined ||
      by === undefined
    )
      continue;
    if (
      x >= Math.min(ax, bx) &&
      x <= Math.max(ax, bx) &&
      y >= Math.min(ay, by) &&
      y <= Math.max(ay, by)
    ) {
      const cross = (x - ax) * (by - ay) - (y - ay) * (bx - ax);
      const tolerance = Number.EPSILON * 64 * Math.hypot(bx - ax, by - ay);
      if (Math.abs(cross) <= tolerance) return "boundary";
    }
    if ((ay > y) !== (by > y) && x < ax + ((y - ay) * (bx - ax)) / (by - ay)) {
      inside = !inside;
    }
  }
  return inside ? "inside" : "outside";
}

export function pointPosition(point: Position, geometry: BoundaryGeometry) {
  let onBoundary = false;
  for (const [outer, ...holes] of polygons(geometry)) {
    if (!outer) continue;
    const shell = ringPosition(point, outer);
    if (shell === "outside") continue;
    const interiors = holes.map((ring) => ringPosition(point, ring));
    if (interiors.includes("inside")) continue;
    if (shell === "inside" && !interiors.includes("boundary")) return "inside";
    onBoundary = true;
  }
  return onBoundary ? "boundary" : "outside";
}

export function geometryBounds(geometries: BoundaryGeometry[]): Bounds {
  const bounds: Bounds = [
    [Infinity, Infinity],
    [-Infinity, -Infinity],
  ];
  for (const geometry of geometries) {
    for (const polygon of polygons(geometry)) {
      for (const ring of polygon) {
        for (const [x, y] of ring) {
          if (x === undefined || y === undefined) continue;
          bounds[0][0] = Math.min(bounds[0][0], x);
          bounds[0][1] = Math.min(bounds[0][1], y);
          bounds[1][0] = Math.max(bounds[1][0], x);
          bounds[1][1] = Math.max(bounds[1][1], y);
        }
      }
    }
  }
  return bounds;
}

function distance([x, y]: Position, [otherX, otherY]: Position) {
  const longitudeScale = Math.cos(((y + otherY) * Math.PI) / 360);
  return ((x - otherX) * longitudeScale) ** 2 + (y - otherY) ** 2;
}

function interiorCandidates(geometry: BoundaryGeometry, count: number) {
  const candidates: Position[] = [];
  for (const coordinates of polygons(geometry)) {
    const polygon = { type: "Polygon", coordinates } as const;
    const [[west, south], [east, north]] = geometryBounds([polygon]);
    const steps = Math.max(16, Math.ceil(Math.sqrt(count) * 4));
    const start = candidates.length;
    for (let row = 0; row < steps; row++) {
      for (let column = 0; column < steps; column++) {
        const point: Position = [
          west + ((east - west) * (column + 0.5)) / steps,
          south + ((north - south) * (row + 0.5)) / steps,
        ];
        if (pointPosition(point, polygon) === "inside") candidates.push(point);
      }
    }
    if (candidates.length - start >= count) continue;

    // Thin or slanted polygons can fall between grid cells. A scanline between
    // adjacent vertex heights has paired intersections for shells and holes.
    const heights = [
      ...new Set(
        coordinates
          .flat()
          .map((point) => point[1])
          .filter((y): y is number => y !== undefined),
      ),
    ].sort((a, b) => a - b);
    for (
      let row = 1;
      row < heights.length && candidates.length - start < count * 4;
      row++
    ) {
      const bottom = heights[row - 1];
      const top = heights[row];
      if (bottom === undefined || top === undefined) continue;
      const y = (bottom + top) / 2;
      const intersections: number[] = [];
      for (const ring of coordinates) {
        for (let i = 1; i < ring.length; i++) {
          const [ax, ay] = ring[i - 1] ?? [];
          const [bx, by] = ring[i] ?? [];
          if (
            ax === undefined ||
            ay === undefined ||
            bx === undefined ||
            by === undefined
          )
            continue;
          if (ay > y !== by > y)
            intersections.push(ax + ((y - ay) * (bx - ax)) / (by - ay));
        }
      }
      intersections.sort((a, b) => a - b);
      for (let i = 1; i < intersections.length; i += 2) {
        const left = intersections[i - 1];
        const right = intersections[i];
        if (left === undefined || right === undefined) continue;
        for (let column = 0; column < count * 4; column++) {
          const point: Position = [
            left + ((right - left) * (column + 0.5)) / (count * 4),
            y,
          ];
          if (pointPosition(point, polygon) === "inside")
            candidates.push(point);
        }
      }
    }
  }
  return candidates;
}

export function displayPositions(geometry: BoundaryGeometry, count: number) {
  const [[west, south], [east, north]] = geometryBounds([geometry]);
  const center: Position = [(west + east) / 2, (south + north) / 2];
  const candidates = interiorCandidates(geometry, count);
  const positions: Position[] = [];
  const spacing = candidates.map(() => Infinity);
  while (positions.length < count) {
    let bestIndex = -1;
    let bestScore = -Infinity;
    for (const [index, point] of candidates.entries()) {
      const gap = spacing[index] ?? 0;
      if (gap === 0) continue;
      const score = positions.length === 0 ? -distance(point, center) : gap;
      if (score > bestScore) {
        bestIndex = index;
        bestScore = score;
      }
    }
    const best = candidates[bestIndex];
    if (!best) break;
    positions.push(best);
    for (const [index, point] of candidates.entries()) {
      spacing[index] = Math.min(
        spacing[index] ?? Infinity,
        distance(point, best),
      );
    }
  }
  return positions;
}

export function discoverSites(
  sites: readonly (Omit<Site, "coordinates"> & { coordinates?: Position | null })[],
  boundaries: Boundary[],
) {
  const groups = new Map<
    string,
    { boundary: Boundary; sites: { id: string; entry: DiscoverySite }[] }
  >();
  const issues: {
    siteId: string;
    kind: "invalid" | "unmatched" | "ambiguous" | "unplaced";
  }[] = [];
  const identities = new Map(publicSiteIdentities(sites).map((site) => [site.slug, site]));
  const entries = sites.map(
    ({ id, slug, name, aka, coordinates }): DiscoverySite => {
      const identity = publicSiteIdentity({ id, slug, name });
      const entry: DiscoverySite = {
        ...identity,
        name: identities.get(identity.slug)?.name ?? identity.name,
        aka,
      };
      if (
        !coordinates ||
        !Number.isFinite(coordinates[0]) ||
        !Number.isFinite(coordinates[1]) ||
        Math.abs(coordinates[0]) > 180 ||
        Math.abs(coordinates[1]) > 90
      ) {
        issues.push({ siteId: id, kind: "invalid" });
        return entry;
      }
      const matches = boundaries.filter(
        ({ geometry }) => pointPosition(coordinates, geometry) !== "outside",
      );
      const [boundary] = matches;
      if (!boundary || matches.length !== 1) {
        issues.push({ siteId: id, kind: boundary ? "ambiguous" : "unmatched" });
        return entry;
      }
      entry.neighbourhood = {
        id: boundary.properties.id,
        name: boundary.properties.name,
      };
      const group = groups.get(boundary.id) ?? { boundary, sites: [] };
      group.sites.push({ id, entry });
      groups.set(boundary.id, group);
      return entry;
    },
  );
  for (const { boundary, sites: group } of groups.values()) {
    group.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    const positions = displayPositions(boundary.geometry, group.length);
    group.forEach(({ id, entry }, index) => {
      const position = positions[index];
      if (position) entry.displayCoordinates = position;
      else issues.push({ siteId: id, kind: "unplaced" });
    });
  }
  return { entries, issues };
}

function addressPattern(address: string) {
  const literal = address.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const street = literal.replace(/ St(?:reet)?$/i, ' St(?:reet)?');
  return new RegExp(`(?<![\\p{L}\\p{N}_])${street}(?![\\p{L}\\p{N}_])`, 'giu');
}

export function withoutSiteAddress(text: string, address: string) {
  return address.trim()
    ? text.replace(addressPattern(address), "[address withheld]")
    : text;
}

function maskAddressInValue<T>(value: T, pattern: RegExp): T {
  if (typeof value === 'string') {
    return value.replace(pattern, (match) => "\u2588".repeat(match.length)) as T;
  }
  if (Array.isArray(value)) {
    return value.map((item: unknown) => maskAddressInValue(item, pattern)) as T;
  }
  if (typeof value === 'object' && value !== null) {
    const objectValue = value as Record<string, unknown>;
    return Object.fromEntries(
      Object.keys(objectValue).map((key) => [
        key,
        maskAddressInValue(objectValue[key], pattern),
      ]),
    ) as T;
  }
  return value;
}

export function publicNarrativeState(state: GraphState, displayName?: string) {
  const site = publicSiteIdentity(state.site);
  const address = state.site.address;
  const pattern = address.trim() ? addressPattern(address) : undefined;
  const publicId = (id: string) => id === state.site.id ? site.id : id;
  function publicSourceRecord(record: SourceRecord) {
    const publicRecord = { ...record, siteId: publicId(record.siteId) };
    delete publicRecord.capturedLocation;
    if (publicRecord.note) publicRecord.note = withoutSiteAddress(publicRecord.note, address);
    if (pattern && publicRecord.text) {
      // Record text can be the source of character-indexed excerpts.
      publicRecord.text = publicRecord.text.replace(pattern, (match) => "\u2588".repeat(match.length));
    }
    return publicRecord;
  }
  const records = state.records.map(publicSourceRecord);
  const claims = state.claims.map((claimState) => ({
    ...claimState,
    claim: { ...claimState.claim, siteId: publicId(claimState.claim.siteId) },
    sourceRecord: publicSourceRecord(claimState.sourceRecord),
  }));
  const sections = state.sections.map((section) => ({ ...section, siteId: publicId(section.siteId) }));
  const collections = state.collections.map((collection) =>
    collection.note
      ? { ...collection, note: withoutSiteAddress(collection.note, address) }
      : collection,
  );
  const publicState = {
    ...state,
    site: { name: displayName ?? site.name },
    records,
    claims,
    sections,
    collections,
  };
  if (!pattern) return publicState;
  const { site: publicIdentity, ...narrative } = publicState;
  return {
    ...maskAddressInValue(narrative, pattern),
    site: publicIdentity,
  };
}
