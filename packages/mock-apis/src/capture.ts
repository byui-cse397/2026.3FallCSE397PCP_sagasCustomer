/**
 * A stand-in for the content layer's API (`apps/capture-api`), for anyone who needs it before the
 * real one is released, or when it's down.
 *
 * It follows the routes upstream already names: the record routes that
 * `@sagas/fixtures/capture/rules` checks over HTTP, and the sites and transcript routes in
 * `apps/capture-api/BACKLOG.md` (C3 and C13). It passes the same rules the real API has to pass.
 * It also answers the routes the content layer's contributing screens call (the map, a place's
 * records, records waiting for a translation, and `POST /records/submit`), in the shapes their
 * first release returns, so those screens can run against it.
 *
 * It starts with the fixture places and records, and it keeps whatever you send it in memory, so
 * everything you add disappears when it restarts. That's on purpose: nothing invented gets saved.
 *
 * The fixtures have a file behind every medium except the freight depot's video, in
 * `packages/fixtures/media`. Under Node, `GET /media/...` serves the file. On a host with no file
 * system (Workers) it answers an image with a labelled placeholder and anything else with a 404,
 * so pass `mediaBaseUrl` there and serve the files yourself.
 *
 * Not here yet: uploads and presigned URLs, the guest routes under `/users/guests`, the request
 * queues (C7, C8) and coverage (C4).
 */
import { languageCode, newSourceRecord, site } from '@sagas/contracts';
import type { MediaRef, Site } from '@sagas/contracts';
import { neighbourhoodAt, reduceToState, siteFixtures } from '@sagas/fixtures';

import { json, readJson, Router } from './http';
import type { Handler } from './http';

/** A stored record, kept as it came back from validation, with its id. */
type StoredRecord = {
  id: string;
  siteId: string;
  submission: string;
  createdAt: string;
  language?: string;
  text?: string;
  note?: string;
  capturedAt?: string;
  contributorId: string;
  media?: MediaRef[];
  parent?: { role: string; recordId?: string };
} & Record<string, unknown>;

/** An image the browser can load, in the shape the contributing screens read. */
interface DisplayImage {
  id: string;
  url: string;
  alt: string;
}

const newSite = site.omit({ id: true, slug: true });

/**
 * A place as the mock hands it out: its neighbourhood and that neighbourhood's bounds, with no
 * address and no coordinates. The sponsor decided on 4 December that a public route never gives a
 * place's exact location, and on 6 December that it gives the neighbourhood or its bounds. The
 * scorer reads the true location, which is internal. The contract's `site` still requires
 * `address` and `coordinates`, so this is where the mock knowingly differs from the contract.
 */
const shown = ({ address: _address, coordinates, ...rest }: Site) => ({
  ...rest,
  type: rest.type ?? 'other',
  ...whereabouts(coordinates),
});

export interface CaptureMockOptions {
  /** Where the mock is mounted, for example `/api/mock/capture`. */
  basePath?: string;
  /**
   * Where the site serves the fixture media itself, for example `/fixture-media`, with the
   * contents of `packages/fixtures/media/records` copied there. Media links then point at it.
   * Leave it out and links go to the mock's own `GET /media/:key`.
   */
  mediaBaseUrl?: string;
}

export function createCaptureMock(options: CaptureMockOptions = {}): Handler {
  const sites = new Map<string, Site>();
  const records = new Map<string, StoredRecord>();

  for (const fixture of siteFixtures) {
    const last = fixture.cuts.at(-1);
    if (!last) continue;
    const state = reduceToState(fixture.events, last.asOf);
    sites.set(state.site.id, state.site);
    for (const record of state.records) records.set(record.id, record);
  }

  const basePath = options.basePath ?? '';
  const mediaUrl = (storageKey: string): string =>
    options.mediaBaseUrl
      ? `${options.mediaBaseUrl.replace(/\/$/, '')}/${storageKey.replace(/^records\//, '')}`
      : `${basePath}/media/${encodeURIComponent(storageKey)}`;

  const submit: Handler = async (request) => {
    const read = await readJson(request);
    if (!read.ok) return read.response;
    const parsed = newSourceRecord.safeParse(read.body);
    if (!parsed.success) return json(400, { error: parsed.error.flatten() });
    const { parent, language } = parsed.data;
    if (parent?.role === 'translation' && !language) {
      return json(400, { error: 'A translation needs a language.' });
    }
    if (parent?.recordId !== undefined && !records.has(parent.recordId)) {
      return json(400, { error: `The parent record ${parent.recordId} doesn't exist.` });
    }
    const stored: StoredRecord = { ...parsed.data, id: crypto.randomUUID() };
    records.set(stored.id, stored);
    return json(201, stored);
  };

  /** A place by its id or its slug, the way the content layer's routes take either. */
  const findSite = (idOrSlug: string): Site | undefined =>
    sites.get(idOrSlug) ?? [...sites.values()].find((s) => s.slug === idOrSlug);

  /** A place's records as anyone else sees them: no drafts, newest first. */
  const recordsAt = (place: Site): StoredRecord[] =>
    [...records.values()]
      .filter((r) => (r.siteId === place.id || r.siteId === place.slug) && r.submission !== 'draft')
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const imagesOf = (record: StoredRecord, place: Site): DisplayImage[] =>
    (record.media ?? [])
      .filter((m) => m.kind === 'image')
      .map((m) => ({
        id: m.id,
        url: mediaUrl(m.storageKey),
        alt: filled(record.note) ?? filled(m.originalFilename) ?? `Photo from ${place.name}`,
      }));

  /** Every record nobody has translated yet: written, not English, not a draft, with no parent. */
  const waitingForTranslation = (record: StoredRecord): boolean =>
    record.language !== undefined &&
    record.language !== 'en' &&
    record.parent === undefined &&
    record.submission !== 'draft' &&
    Boolean(record.text) &&
    ![...records.values()].some(
      (r) => r.parent?.role === 'translation' && r.parent.recordId === record.id,
    );

  return new Router(basePath)
    .on('GET', '/health', () => json(200, { ok: true, mock: true }))

    .on('POST', '/records', submit)
    // The content layer's API takes records here, and its screens send them here.
    .on('POST', '/records/submit', submit)

    // Registered before `/records/:id`, so the word isn't read as an id.
    .on('GET', '/records/pending-translation', (_request, _params, url) => {
      const language = url.searchParams.get('language');
      if (language !== null) {
        const parsed = languageCode.safeParse(language);
        if (!parsed.success || parsed.data === 'en') {
          const allowed = languageCode.options.filter((c) => c !== 'en').join(', ');
          return json(400, { error: `language must be one of: ${allowed}.` });
        }
      }
      const waiting = [...records.values()]
        .filter(waitingForTranslation)
        .filter((r) => language === null || r.language === language)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map((r) => ({
          id: r.id,
          siteId: r.siteId,
          contributorId: r.contributorId,
          language: r.language,
          text: r.text,
          note: r.note,
          capturedAt: r.capturedAt,
          createdAt: r.createdAt,
        }));
      return json(200, waiting);
    })

    // One record by `?id=`, or a place's records by `?siteId=`, as the content layer's API answers.
    .on('GET', '/records', (_request, _params, url) => {
      const siteId = url.searchParams.get('siteId')?.trim();
      if (siteId) {
        const place = findSite(siteId);
        return json(200, place ? recordsAt(place) : []);
      }
      const record = records.get(url.searchParams.get('id') ?? '');
      return record ? json(200, record) : json(404, { error: 'Record not found.' });
    })

    .on('GET', '/records/:id', (_request, { id }) => {
      const record = records.get(id ?? '');
      return record ? json(200, record) : json(404, { error: `No record ${id}.` });
    })

    .on('GET', '/records/:id/transcripts', (_request, { id }) => {
      if (!records.has(id ?? '')) return json(404, { error: `No record ${id}.` });
      const transcripts = [...records.values()].filter(
        (r) => r.parent?.role === 'transcript' && r.parent.recordId === id,
      );
      return json(200, transcripts);
    })

    .on('POST', '/sites', async (request) => {
      const read = await readJson(request);
      if (!read.ok) return read.response;
      const parsed = newSite.safeParse(read.body);
      if (!parsed.success) return json(400, { error: parsed.error.flatten() });
      const created: Site = {
        ...parsed.data,
        id: crypto.randomUUID(),
        slug: uniqueSlug(parsed.data.name, sites),
      };
      sites.set(created.id, created);
      return json(201, shown(created));
    })

    // Matches the name and other names only, never the address (sponsor, 18 November): a search
    // that matched addresses would tell anyone typing one that a place, maybe a home, is there.
    .on('GET', '/sites', (_request, _params, url) => {
      const q = url.searchParams.get('q')?.trim().toLowerCase();
      const all = [...sites.values()];
      const matching = q
        ? all.filter((s) => [s.name, ...s.aka].some((n) => n.toLowerCase().includes(q)))
        : all;
      return json(200, matching.map(shown));
    })

    .on('GET', '/sites/:id', (_request, { id }) => {
      const found = sites.get(id ?? '');
      return found ? json(200, shown(found)) : json(404, { error: `No site ${id}.` });
    })

    // No address, for the same reason as `shown` above.
    .on('GET', '/sites/:idOrSlug/records', (_request, { idOrSlug }) => {
      const place = findSite(idOrSlug ?? '');
      if (!place) return json(404, { error: 'Site not found.' });
      return json(200, {
        siteId: place.id,
        name: place.name,
        records: recordsAt(place).map((r) => ({
          id: r.id,
          text: r.text,
          note: r.note,
          language: r.language,
          capturedAt: r.capturedAt,
          createdAt: r.createdAt,
          images: imagesOf(r, place),
        })),
      });
    })

    // Optional bounding box: all four of `west`, `south`, `east` and `north`, or none.
    .on('GET', '/map/nodes', (_request, _params, url) => {
      const bounds = readBounds(url.searchParams);
      if ('error' in bounds) return json(400, { error: bounds.error });
      const nodes = [...sites.values()]
        // Filtered by the neighbourhood rather than the true point, so narrowing the box
        // can't find where a place is.
        .filter((place) => !bounds.box || overlaps(whereabouts(place.coordinates).bounds, bounds.box))
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((place) => ({
          siteId: place.id,
          name: place.name,
          type: place.type ?? 'other',
          ...whereabouts(place.coordinates),
          recordCount: recordsAt(place).length,
        }));
      return json(200, nodes);
    })

    .on('GET', '/map/nodes/:siteId/preview', (_request, { siteId }) => {
      const place = findSite(siteId ?? '');
      if (!place) return json(404, { error: 'Site not found.' });
      const images = recordsAt(place)
        .flatMap((r) => imagesOf(r, place))
        .slice(0, MAX_PREVIEW_IMAGES);
      return json(200, { siteId: place.id, name: place.name, images });
    })

    // The real file when the mock can read it from the repository, which it can under Node. On
    // a host with no file system (Workers), or for the one medium with no file, an image gets a
    // labelled placeholder and anything else a 404, so set `mediaBaseUrl` there. Only a storage
    // key a record names is ever read.
    .on('GET', '/media/:key', async (_request, { key }) => {
      const media = [...records.values()]
        .flatMap((r) => r.media ?? [])
        .find((m) => m.storageKey === key);
      if (!media) return json(404, { error: 'No media there.' });
      const file = await readFixtureMedia(media.storageKey);
      if (file) {
        return new Response(file, { status: 200, headers: { 'content-type': media.contentType } });
      }
      if (media.kind !== 'image') return json(404, { error: 'That file isn\'t in the fixtures.' });
      return new Response(placeholder(media), {
        status: 200,
        headers: { 'content-type': 'image/svg+xml' },
      });
    })

    .handler();
}

/** The most images a map preview shows, the same limit the content layer's API sets. */
const MAX_PREVIEW_IMAGES = 2;

interface Box {
  west: number;
  south: number;
  east: number;
  north: number;
}

/**
 * Where a public route says a place is: the neighbourhood its true point falls in, and that
 * neighbourhood's bounds as [west, south, east, north]. Outside the city's neighbourhoods there's no
 * name, and the bounds are the 0.01-degree square around the point, about a kilometre across.
 */
function whereabouts(point: [number, number]): {
  neighbourhood: string | null;
  bounds: [number, number, number, number];
} {
  const found = neighbourhoodAt(point);
  if (found) return { neighbourhood: found.name, bounds: found.bounds };
  const [west, south] = point.map((c) => Math.floor(c * 100) / 100) as [number, number];
  const step = (c: number) => Math.round((c + 0.01) * 100) / 100;
  return { neighbourhood: null, bounds: [west, south, step(west), step(south)] };
}

function overlaps([west, south, east, north]: [number, number, number, number], box: Box): boolean {
  return west <= box.east && east >= box.west && south <= box.north && north >= box.south;
}

/** Text with something in it, or nothing. */
function filled(text: string | undefined): string | undefined {
  return text?.trim() ? text.trim() : undefined;
}

function readBounds(params: URLSearchParams): { box?: Box } | { error: string } {
  const keys = ['west', 'south', 'east', 'north'] as const;
  const given = keys.filter((k) => params.has(k));
  if (given.length === 0) return {};
  if (given.length !== keys.length) {
    return { error: 'west, south, east, and north must all be provided together.' };
  }
  const [west, south, east, north] = keys.map((k) => {
    const value = filled(params.get(k) ?? undefined);
    return value === undefined ? NaN : Number(value);
  }) as [
    number,
    number,
    number,
    number,
  ];
  if (![west, south, east, north].every(Number.isFinite)) {
    return { error: 'Bounding box coordinates must be valid numbers.' };
  }
  if (west > east || south > north) {
    return { error: 'Bounding box requires west <= east and south <= north.' };
  }
  return { box: { west, south, east, north } };
}

/** A fixture media file's bytes, or undefined when there's no file or no file system to read. */
async function readFixtureMedia(storageKey: string): Promise<ArrayBuffer | undefined> {
  try {
    const { readFile } = await import('node:fs/promises');
    const bytes = await readFile(new URL(`../../fixtures/media/${storageKey}`, import.meta.url));
    return new Uint8Array(bytes).buffer;
  } catch {
    return undefined;
  }
}

function placeholder(media: MediaRef): string {
  const width = media.width ?? 800;
  const height = media.height ?? 600;
  const label = (media.originalFilename ?? media.storageKey.split('/').at(-1) ?? 'image')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="100%" height="100%" fill="#d9d4c7"/><text x="50%" y="50%" text-anchor="middle" dominant-baseline="middle" font-family="sans-serif" font-size="${Math.round(Math.min(width, height) / 12)}" fill="#5b5547">${label}</text></svg>`;
}

function uniqueSlug(name: string, sites: Map<string, Site>): string {
  const base =
    name
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'place';
  const taken = new Set([...sites.values()].map((s) => s.slug));
  let slug = base;
  for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
  return slug;
}
