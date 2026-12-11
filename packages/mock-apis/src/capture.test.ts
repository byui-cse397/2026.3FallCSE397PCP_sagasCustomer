import type { Server } from 'node:http';

import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { z } from 'zod';

import { site } from '@sagas/contracts';
import { runCaptureRules } from '@sagas/fixtures/capture/rules';

import { createCaptureMock } from './capture';
import { listen } from './serve';

// The same rules the real content layer's API has to pass, over HTTP.
const port = 39301;
const base = `http://localhost:${port}`;
let server: Server;
beforeAll(async () => {
  server = await listen(createCaptureMock(), port);
});
afterAll(() => {
  server.close();
});

runCaptureRules('capture mock', base);

const call = (path: string, init?: RequestInit) =>
  createCaptureMock()(new Request(`http://mock${path}`, init));

const postJson = (path: string, body: unknown) =>
  call(path, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });

describe('the sites routes (C13)', () => {
  it('starts with every fixture place, with its neighbourhood in place of its location', async () => {
    const res = await call('/sites');
    expect(res.status).toBe(200);
    const sites = (await res.json()) as Record<string, unknown>[];
    expect(sites.length).toBeGreaterThan(1);
    const publicSite = site.omit({ address: true, coordinates: true }).extend({
      neighbourhood: z.string().nullable(),
      bounds: z.tuple([z.number(), z.number(), z.number(), z.number()]),
    });
    for (const s of sites) {
      expect(publicSite.strict().safeParse(s).success).toBe(true);
      expect(s).not.toHaveProperty('address');
      expect(s).not.toHaveProperty('coordinates');
    }
    const corner = sites.find((s) => s.id === 'site-corner-shop');
    expect(corner).toMatchObject({ neighbourhood: 'Downtown Boise', type: 'business' });
  });

  it('gives a place outside the city its one-kilometre square and no neighbourhood', async () => {
    const created = (await (
      await postJson('/sites', {
        name: 'Out of town',
        aka: [],
        coordinates: [-100.123, 40.456],
        address: 'somewhere',
        city: 'Elsewhere',
        coordinatePrecision: 'approximate',
      })
    ).json()) as { neighbourhood: string | null; bounds: number[]; type: string };
    expect(created.neighbourhood).toBeNull();
    expect(created.bounds).toEqual([-100.13, 40.45, -100.12, 40.46]);
    // A place saved without a type gets "other".
    expect(created.type).toBe('other');
  });

  it('finds a place by another name, ignoring case', async () => {
    const res = await call('/sites?q=FERRIS');
    const found = (await res.json()) as { id: string }[];
    expect(found.map((s) => s.id)).toContain('site-corner-shop');
  });

  it('never matches on an address', async () => {
    // The corner shop's address is "N 4th St and W Main St"; nothing in its names says Main.
    const res = await call('/sites?q=main st');
    const found = (await res.json()) as { id: string }[];
    expect(found.map((s) => s.id)).not.toContain('site-corner-shop');
  });

  it('makes an id and a unique slug for a new place, and gives it back by id', async () => {
    const mock = createCaptureMock();
    const place = {
      name: 'The corner shop',
      aka: [],
      coordinates: [-116.2, 43.6],
      address: 'somewhere',
      city: 'Boise, Idaho',
      coordinatePrecision: 'approximate',
    };
    const created = (await (
      await mock(
        new Request('http://mock/sites', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(place),
        }),
      )
    ).json()) as { id: string; slug: string };
    expect(created.slug).toBe('the-corner-shop');
    expect(created).not.toHaveProperty('address');
    const fetched = await mock(new Request(`http://mock/sites/${created.id}`));
    expect(fetched.status).toBe(200);
    expect(await fetched.json()).not.toHaveProperty('address');
  });

  it('refuses a place that fails the contract, with a 400', async () => {
    expect((await postJson('/sites', { name: 'No coordinates' })).status).toBe(400);
  });

  it('answers 404 for a place that does not exist', async () => {
    expect((await call('/sites/nowhere')).status).toBe(404);
  });
});

describe('transcripts of a recording (C3)', () => {
  it('lists every transcript of a recording, and 404s for an unknown one', async () => {
    const mock = createCaptureMock();
    const post = (body: unknown) =>
      mock(
        new Request('http://mock/records', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(body),
        }),
      );
    const record = {
      siteId: 'site-corner-shop',
      contributorId: 'guest-abc',
      text: 'A recording, standing in.',
      submission: 'submitted',
      choices: {
        rightToShare: true,
        studentAccess: false,
        public: 'later',
        location: 'remove',
        mentionsPeople: 'not_sure',
      },
      termsVersion: 'provisional-0.1',
      createdAt: new Date().toISOString(),
    };
    const { id } = (await (await post(record)).json()) as { id: string };
    await post({ ...record, text: 'One stretch of it.', parent: { role: 'transcript', recordId: id } });
    await post({ ...record, text: 'The same stretch, by someone else.', parent: { role: 'transcript', recordId: id } });
    const res = await mock(new Request(`http://mock/records/${id}/transcripts`));
    expect(((await res.json()) as unknown[]).length).toBe(2);
    expect((await mock(new Request('http://mock/records/nothing/transcripts'))).status).toBe(404);
  });
});

describe("the routes the content layer's contributing screens call", () => {
  const written = (over: Record<string, unknown> = {}) => ({
    siteId: 'site-corner-shop',
    contributorId: 'guest-abc',
    text: 'Le magasin du coin.',
    language: 'fr',
    submission: 'submitted',
    choices: {
      rightToShare: true,
      studentAccess: false,
      public: 'later',
      location: 'remove',
      mentionsPeople: 'not_sure',
    },
    termsVersion: 'provisional-0.1',
    createdAt: new Date().toISOString(),
    ...over,
  });
  const postTo = (mock: ReturnType<typeof createCaptureMock>, path: string, body: unknown) =>
    mock(
      new Request(`http://mock${path}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      }),
    );

  it('lists every fixture place as a map node, with a count of its records', async () => {
    const nodes = (await (await call('/map/nodes')).json()) as {
      siteId: string;
      type: string;
      neighbourhood: string | null;
      bounds: [number, number, number, number];
      recordCount: number;
    }[];
    const corner = nodes.find((n) => n.siteId === 'site-corner-shop');
    expect(corner?.recordCount).toBeGreaterThan(0);
    expect(corner?.type).toBe('business');
    expect(corner?.neighbourhood).toBe('Downtown Boise');
    expect(corner?.bounds).toHaveLength(4);
    // Never a place's exact location.
    for (const n of nodes) {
      expect(n).not.toHaveProperty('coordinates');
      expect(n).not.toHaveProperty('address');
    }
  });

  it('keeps only the nodes inside a bounding box, and wants all four sides or none', async () => {
    const all = (await (await call('/map/nodes')).json()) as unknown[];
    const none = (await (
      await call('/map/nodes?west=0&south=0&east=1&north=1')
    ).json()) as unknown[];
    expect(all.length).toBeGreaterThan(0);
    expect(none).toEqual([]);
    // A box that only touches the corner shop's neighbourhood, nowhere near the shop itself,
    // still finds it: the box is matched against the neighbourhood.
    const [corner] = (await (await call('/sites?q=corner')).json()) as {
      bounds: [number, number, number, number];
    }[];
    const [west, south] = corner!.bounds;
    const edge = (await (
      await call(`/map/nodes?west=${west - 0.001}&south=${south - 0.001}&east=${west}&north=${south}`)
    ).json()) as { siteId: string }[];
    expect(edge.map((n) => n.siteId)).toContain('site-corner-shop');
    expect((await call('/map/nodes?west=0&south=0')).status).toBe(400);
    expect((await call('/map/nodes?west=a&south=0&east=1&north=1')).status).toBe(400);
  });

  it("previews a place with at most two images, by id or by slug, and the images load", async () => {
    const byId = (await (await call('/map/nodes/site-freight-depot/preview')).json()) as {
      images: { url: string; alt: string }[];
    };
    expect(byId.images.length).toBeGreaterThan(0);
    expect(byId.images.length).toBeLessThanOrEqual(2);
    const image = await call(byId.images[0]!.url);
    expect(image.status).toBe(200);
    // The fixtures have the real photo, so the mock serves it.
    expect(image.headers.get('content-type')).toBe('image/jpeg');
    expect((await image.arrayBuffer()).byteLength).toBeGreaterThan(10_000);
    expect((await call('/map/nodes/freight-depot/preview')).status).toBe(200);
    expect((await call('/map/nodes/nowhere/preview')).status).toBe(404);
  });

  it("gives a place's records without its address, and 404s for an unknown place", async () => {
    const res = await call('/sites/corner-shop/records');
    const body = (await res.json()) as { siteId: string; records: { images: unknown[] }[] };
    expect(body.siteId).toBe('site-corner-shop');
    expect(body).not.toHaveProperty('address');
    expect(body.records.length).toBeGreaterThan(0);
    expect(body.records.some((r) => r.images.length > 0)).toBe(true);
    expect((await call('/sites/nowhere/records')).status).toBe(404);
  });

  it('gives one record by ?id= and a place\'s records by ?siteId=', async () => {
    const list = (await (await call('/records?siteId=site-corner-shop')).json()) as { id: string }[];
    expect(list.length).toBeGreaterThan(0);
    expect((await call(`/records?id=${list[0]!.id}`)).status).toBe(200);
    expect((await call('/records?id=nothing')).status).toBe(404);
  });

  it('takes records at /records/submit, and a translation clears a record from the waiting list', async () => {
    const mock = createCaptureMock();
    const created = await postTo(mock, '/records/submit', written());
    expect(created.status).toBe(201);
    const { id } = (await created.json()) as { id: string };

    const waiting = async () =>
      ((await (await mock(new Request('http://mock/records/pending-translation?language=fr'))).json()) as {
        id: string;
      }[]).map((r) => r.id);
    expect(await waiting()).toContain(id);

    const translation = written({
      text: 'The corner shop.',
      language: 'en',
      parent: { role: 'translation', recordId: id, method: 'human' },
    });
    expect((await postTo(mock, '/records/submit', translation)).status).toBe(201);
    expect(await waiting()).not.toContain(id);
  });

  it('refuses English as a language to wait for, and a translation without a language', async () => {
    expect((await call('/records/pending-translation?language=en')).status).toBe(400);
    const res = await postJson(
      '/records/submit',
      written({ language: undefined, parent: { role: 'translation', recordId: 'x' } }),
    );
    expect(res.status).toBe(400);
  });

  it('puts the base path in front of image links', async () => {
    const mock = createCaptureMock({ basePath: '/api/mock/capture' });
    const preview = (await (
      await mock(new Request('http://site/api/mock/capture/map/nodes/site-freight-depot/preview'))
    ).json()) as { images: { url: string }[] };
    const url = preview.images[0]!.url;
    expect(url.startsWith('/api/mock/capture/media/')).toBe(true);
    expect((await mock(new Request(`http://site${url}`))).status).toBe(200);
  });
});

describe('fixture media', () => {
  it('serves a recording with its content type, and 404s for a file the fixtures lack', async () => {
    const key = (k: string) => `/media/${encodeURIComponent(k)}`;
    const audio = await call(key('records/rec-cs-audio/uncle.m4a'));
    expect(audio.status).toBe(200);
    expect(audio.headers.get('content-type')).toBe('audio/mp4');
    // The video the freight depot names has no file yet.
    expect((await call(key('records/rec-fd-06/med-fd-06/dock.mov'))).status).toBe(404);
    expect((await call(key('records/../../package.json'))).status).toBe(404);
  });

  it('points media links at the site when it serves the files itself', async () => {
    const mock = createCaptureMock({ mediaBaseUrl: '/fixture-media/' });
    const preview = (await (
      await mock(new Request('http://site/map/nodes/site-freight-depot/preview'))
    ).json()) as { images: { url: string }[] };
    expect(preview.images.map((i) => i.url)).toContain('/fixture-media/rec-fd-03/med-fd-03/office.jpg');
  });
});

describe('guest profiles, the way the contributing screens use them', () => {
  interface Session {
    contributor: { id: string; displayName: string; fictional: boolean; verification: string };
    completed: boolean;
    loginToken?: string;
  }
  const send = (
    mock: ReturnType<typeof createCaptureMock>,
    method: string,
    path: string,
    { token, body }: { token?: string; body?: unknown } = {},
  ) =>
    mock(
      new Request(`http://mock${path}`, {
        method,
        headers: {
          'content-type': 'application/json',
          ...(token ? { authorization: `Bearer ${token}` } : {}),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
    );

  it('starts a pending guest with a token, and knows it again by that token', async () => {
    const mock = createCaptureMock();
    const created = await send(mock, 'POST', '/users/guests', { body: {} });
    expect(created.status).toBe(201);
    const session = (await created.json()) as Session;
    expect(session.completed).toBe(false);
    expect(session.contributor).toMatchObject({
      displayName: 'anonymous',
      fictional: true,
      verification: 'guest',
    });
    const token = session.loginToken!;

    const me = (await (await send(mock, 'GET', '/users/guests/me', { token })).json()) as Session;
    expect(me.contributor.id).toBe(session.contributor.id);
    expect(me.loginToken).toBeUndefined();

    const login = await send(mock, 'POST', '/users/guests/login', { body: { loginToken: token } });
    expect(login.status).toBe(200);
    expect((await send(mock, 'GET', '/users/guests/me', { token: 'wrong' })).status).toBe(401);
  });

  it('completes a profile with a name and the terms, and only with its own token', async () => {
    const mock = createCaptureMock();
    const session = (await (await send(mock, 'POST', '/users/guests', { body: {} })).json()) as Session;
    const path = `/users/guests/${session.contributor.id}`;
    const body = { displayName: 'Ada', termsAcceptedVersion: 'provisional-0.2' };

    expect((await send(mock, 'PATCH', path, { token: 'wrong', body })).status).toBe(403);
    expect((await send(mock, 'PATCH', path, { body })).status).toBe(401);
    const done = (await (
      await send(mock, 'PATCH', path, { token: session.loginToken, body })
    ).json()) as Session;
    expect(done.completed).toBe(true);
    expect(done.contributor.displayName).toBe('Ada');
  });

  it('removes a guest that leaves while still pending, and keeps one that has handed something over', async () => {
    const mock = createCaptureMock();
    const start = async () =>
      (await (await send(mock, 'POST', '/users/guests', { body: {} })).json()) as Session;
    const leave = async (s: Session) =>
      (await (
        await send(mock, 'POST', `/users/guests/${s.contributor.id}/end-session`, {
          body: { loginToken: s.loginToken },
        })
      ).json()) as { deleted: boolean };

    const idle = await start();
    expect((await leave(idle)).deleted).toBe(true);
    expect((await send(mock, 'GET', `/users/guests/${idle.contributor.id}`)).status).toBe(404);

    const busy = await start();
    const record = await send(mock, 'POST', '/records/submit', {
      body: {
        siteId: 'site-corner-shop',
        contributorId: busy.contributor.id,
        text: 'I bought bread here.',
        language: 'en',
        submission: 'submitted',
        choices: {
          rightToShare: true,
          studentAccess: false,
          public: 'later',
          location: 'remove',
          mentionsPeople: 'not_sure',
        },
        termsVersion: 'provisional-0.2',
        createdAt: new Date().toISOString(),
      },
    });
    expect(record.status).toBe(201);
    expect((await leave(busy)).deleted).toBe(false);
  });
});

describe('mounting', () => {
  it('answers under a base path, the way the site mounts it', async () => {
    const mock = createCaptureMock({ basePath: '/api/mock/capture' });
    const res = await mock(new Request('http://site/api/mock/capture/health'));
    expect(await res.json()).toEqual({ ok: true, mock: true });
  });
});
