import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadWorld } from '@sagas/fixtures/acceptance';
import { FIXTURE_STATES, listSites } from '@sagas/read-model';
import { boiseDiscovery, cachedBoiseDiscovery } from '@sagas/read-model/boise';
import { discoverSites } from '@sagas/read-model/discovery';

import Home from '../../page';
import DevPage from '../../dev/page';
import SitePage from '../../sites/[slug]/page';
import { GET as detail } from './[slug]/route';
import { GET as list } from './route';

// Model the read model's process-lifetime snapshots without a Postgres fixture.
vi.mock('@sagas/read-model', async () => {
  const { loadSiteState, loadWorld } = await import('@sagas/fixtures/acceptance');
  const states = ['t0', 't1', 't2', 't3'] as const;
  const snapshots = new Map(states.map((state) => [
    state,
    Object.freeze(loadWorld(state).map(({ site }) => site)),
  ]));
  return {
    DEFAULT_SITE: 'corner-shop',
    FIXTURE_STATES: states,
    getSiteState: loadSiteState,
    listSites: (state: typeof states[number] = 't3') => snapshots.get(state),
  };
});

vi.mock('@sagas/read-model/discovery', { spy: true });
afterEach(() => vi.unstubAllEnvs());

describe('Boise discovery cache', () => {
  it('shares one calculation across routes per loaded state and matches uncached discovery', async () => {
    vi.stubEnv('SAGAS_DEV_SANDBOX', 'on');
    vi.stubEnv('NEXT_PUBLIC_MAPBOX_TOKEN', undefined);
    const calculate = vi.mocked(discoverSites);
    const expected = FIXTURE_STATES.map((state) =>
      boiseDiscovery(loadWorld(state).map(({ site }) => site)),
    );
    calculate.mockClear();

    expect(await list().json()).toEqual({ sites: expected[3]?.entries });
    expect(renderToStaticMarkup(<Home />)).toContain('Hays Shoe Repair');
    const narrative = await SitePage({ params: Promise.resolve({ slug: 'bakery' }) });
    expect(renderToStaticMarkup(narrative)).toMatch(/<h1[^>]*>Hays Bakery<\/h1>/);
    expect(renderToStaticMarkup(await DevPage({
      searchParams: Promise.resolve({ site: 'bakery', state: 't3' }),
    }))).toContain('Hays Bakery');
    expect(calculate).toHaveBeenCalledTimes(1);

    for (const [index, state] of FIXTURE_STATES.entries()) {
      const response = await detail(new Request(`https://example.test/api/sites/bakery?state=${state}`), {
        params: Promise.resolve({ slug: 'bakery' }),
      });
      expect(response.status).toBe(200);
      const body: unknown = await response.json();
      expect(body).toMatchObject({
        site: expected[index]?.entries.find(({ slug }) => slug === 'bakery'),
      });
      expect(JSON.stringify(body)).not.toMatch(/"address"|"coordinates"|1116 Hays Street/);
      expect(cachedBoiseDiscovery(listSites(state))).toEqual(expected[index]);
    }
    expect(calculate).toHaveBeenCalledTimes(4);
    expect(listSites()).toBe(listSites('t3'));
    expect(listSites('t0')).not.toBe(listSites('t3'));
  });

  it('recomputes for a replacement snapshot and protects cached data from mutation', () => {
    const calculate = vi.mocked(discoverSites);
    const [first, second, third] = loadWorld('t3')
      .map(({ site }) => site)
      .filter(({ slug }) => !slug.startsWith('hays-'));
    if (!first || !second || !third) throw new Error('Expected three fixture sites');
    const snapshot = [{ ...first, name: 'Common name' }];
    const replacement = [
      ...snapshot,
      { ...second, slug: 'second', name: 'Common name' },
      { ...third, slug: 'third', name: 'Common name', coordinates: [NaN, NaN] as [number, number] },
    ];
    const expected = boiseDiscovery(replacement);
    calculate.mockClear();

    const original = cachedBoiseDiscovery(snapshot);
    const updated = cachedBoiseDiscovery(replacement);
    expect(updated).toEqual(expected);
    expect(updated.entries.map(({ name }) => name).sort()).toEqual([
      'Common name (1)', 'Common name (2)', 'Common name (3)',
    ]);
    expect(original.entries[0]?.name).toBe('Common name');
    expect(updated.issues).toContainEqual({ siteId: third.id, kind: 'invalid' });
    const [entry] = updated.entries;
    if (!entry?.aka || !entry.neighbourhood || !entry.displayCoordinates) {
      throw new Error('Expected a mapped site with aliases');
    }
    expect(Reflect.set(entry, 'name', 'Changed')).toBe(false);
    expect(Reflect.set(entry.aka, '0', 'Changed')).toBe(false);
    expect(Reflect.set(entry.displayCoordinates, '0', 0)).toBe(false);
    expect(Reflect.set(entry.neighbourhood, 'name', 'Changed')).toBe(false);
    expect(cachedBoiseDiscovery(replacement)).toBe(updated);
    expect(cachedBoiseDiscovery(snapshot)).toBe(original);
    expect(calculate).toHaveBeenCalledTimes(2);
  });
});
