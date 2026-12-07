// @vitest-environment happy-dom
import { act, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { loadSiteState, loadWorld } from '@sagas/fixtures/acceptance';

import type { Viewport } from './siteDiscovery';
import { BackToMap } from './BackToMap';
import { readDiscoveryVisit, stageDiscoveryVisit } from './discoveryHistory';
import { MapDiscovery } from './MapDiscovery';
import { boiseBounds, neighbourhoodBoundaries } from '@sagas/read-model/boise';
import { summariseSites } from './MapView';

const mapbox = vi.hoisted(() => ({
  construct: vi.fn(),
  extend: vi.fn(),
  setLngLat: vi.fn(),
  jumpTo: vi.fn(),
  addSource: vi.fn(),
  addLayer: vi.fn(),
  getSource: vi.fn(),
  handlers: new Map<string, () => void>(),
  viewport: { west: -180, east: 180, south: -90, north: 90 },
}));

vi.mock('mapbox-gl', () => ({
  default: {
    LngLatBounds: class {
      empty = true;
      extend(coordinates: [number, number]) {
        mapbox.extend(coordinates);
        this.empty = false;
      }
      isEmpty() {
        return this.empty;
      }
    },
    Map: class {
      container: HTMLElement;
      constructor(options: { container: HTMLElement }) {
        const { container } = options;
        mapbox.construct(options);
        this.container = container;
      }
      on(event: string, callback: () => void) {
        mapbox.handlers.set(event, callback);
      }
      once(event: string, callback: () => void) {
        this.on(event, callback);
      }
      addSource = mapbox.addSource;
      addLayer = mapbox.addLayer;
      getSource = mapbox.getSource;
      getStyle() { return { layers: [{ id: 'labels', type: 'symbol' }] }; }
      isStyleLoaded() {
        return false;
      }
      jumpTo(options: { center: [number, number]; zoom: number }) {
        mapbox.jumpTo(options);
        const [lng, lat] = options.center;
        mapbox.viewport = {
          west: lng - 0.01,
          east: lng + 0.01,
          south: lat - 0.01,
          north: lat + 0.01,
        };
        mapbox.handlers.get('moveend')?.();
      }
      getBounds() {
        return {
          getWest: () => mapbox.viewport.west,
          getEast: () => mapbox.viewport.east,
          getSouth: () => mapbox.viewport.south,
          getNorth: () => mapbox.viewport.north,
        };
      }
      getCenter() {
        return {
          wrap: () => ({
            lng: (mapbox.viewport.west + mapbox.viewport.east) / 2,
            lat: (mapbox.viewport.north + mapbox.viewport.south) / 2,
          }),
        };
      }
      getZoom() {
        return 14;
      }
      getBearing() {
        return 25;
      }
      getPitch() {
        return 30;
      }
      remove() {
        mapbox.handlers.clear();
      }
    },
    Marker: class {
      element: HTMLElement;
      constructor({
        element = document.createElement('span'),
      }: {
        element?: HTMLElement;
      }) {
        this.element = element;
      }
      getElement() {
        return this.element;
      }
      setLngLat(coordinates: [number, number]) {
        mapbox.setLngLat(coordinates);
        return this;
      }
      addTo(map: { container: HTMLElement }) {
        map.container.append(this.element);
        return this;
      }
      remove() {
        this.element.remove();
      }
    },
  },
}));

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

function fixtureSites(state: 't0' | 't1' | 't2' | 't3') {
  return summariseSites(
    loadWorld(state).map(({ site }) => site),
    (slug) => loadSiteState(slug, state).integrity,
  );
}

const sites = fixtureSites('t3');
const first = sites.find(({ site }) => site.slug === 'corner-shop');
if (!first) throw new Error('Missing Corner Shop fixture');

let page: HTMLDivElement;
let root: ReturnType<typeof createRoot>;

beforeEach(() => {
  vi.clearAllMocks();
  window.sessionStorage.clear();
  window.history.replaceState(null, '', '/');
  page = document.createElement('div');
  document.body.append(page);
  root = createRoot(page);
});

afterEach(() => {
  act(() => root.unmount());
  page.remove();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function show(token?: string, entries = sites) {
  act(() => root.render(<MapDiscovery sites={entries} bounds={boiseBounds} boundaries={neighbourhoodBoundaries} token={token} />));
}

function search(query: string, field: 'map' | 'archive' = 'archive') {
  const input = [...page.querySelectorAll('input')].find(
    (element) =>
      element.labels?.[0]?.textContent.trim() ===
      (field === 'map'
        ? 'Find an address or place on the map'
        : 'Filter places'),
  );
  if (!input) throw new Error('Missing search field');
  act(() => {
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      'value',
    )?.set?.call(input, query);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  return input;
}

function move(viewport: Viewport) {
  mapbox.viewport = viewport;
  act(() => mapbox.handlers.get('moveend')?.());
}

const listed = () =>
  [...page.querySelectorAll('nav a')].map((link) => link.getAttribute('href'));
const pinned = () => [
  ...page.querySelectorAll<HTMLAnchorElement>(
    '[aria-label="Map showing places"] a:not([hidden])',
  ),
];

function activate(link: HTMLAnchorElement, modifiers: MouseEventInit = {}) {
  const stopNavigation = (event: Event) => event.preventDefault();
  document.addEventListener('click', stopNavigation, { once: true });
  act(() => {
    link.dispatchEvent(new MouseEvent('click', {
      bubbles: true,
      cancelable: true,
      ...modifiers,
    }));
  });
}

function remount(token?: string) {
  act(() => root.unmount());
  root = createRoot(page);
  show(token);
}

function mountNarrative() {
  act(() => root.unmount());
  root = createRoot(page);
  act(() => root.render(<BackToMap />));
}

describe('map discovery', () => {
  it.each([undefined, 'test-token'])('finds the bakery and restores the list visit (token %s)', async (token) => {
    show(token);
    const shortcut = [...page.querySelectorAll('button')].find(
      (button) => button.textContent.trim() === 'Find a place in the list',
    );
    if (token) {
      expect(shortcut).toBeDefined();
      act(() => shortcut?.click());
      expect(document.activeElement?.textContent.trim()).toBe('Place list');
    } else {
      expect(shortcut).toBeUndefined();
    }
    search('Hays Bak');
    expect(listed()).toEqual(['/sites/bakery']);
    if (token) {
      expect(pinned()).toHaveLength(1);
      expect(pinned()[0]?.getAttribute('aria-label')).toMatch(/^View Hays Bakery,/);
    }
    const link = page.querySelector<HTMLAnchorElement>('nav a');
    if (!link) throw new Error('Missing bakery link');
    expect(link.textContent).toContain('Hays Bakery');
    activate(link);
    remount(token);
    await new Promise(requestAnimationFrame);
    expect(listed()).toEqual(['/sites/bakery']);
    expect(document.activeElement?.getAttribute('href')).toBe('/sites/bakery');
  });

  it('focuses the mounted pin when returning before the map has been moved', async () => {
    stageDiscoveryVisit({
      version: 1,
      slug: 'corner-shop',
      source: 'pin',
      query: 'corner shop',
      areaFilterEnabled: true,
    }, '/#places');
    window.history.replaceState(null, '', '/#places');
    act(() => root.render(
      <StrictMode>
        <MapDiscovery sites={sites} bounds={boiseBounds} boundaries={neighbourhoodBoundaries} token="test-token" />
      </StrictMode>,
    ));

    await new Promise(requestAnimationFrame);
    const pin = pinned().find((link) => link.dataset.siteSlug === 'corner-shop');
    expect(pin).toBeDefined();
    expect(document.activeElement).toBe(pin);
  });

  it('restores the camera, selected pin, name filter and disabled area after leaving twice', async () => {
    show('test-token');
    move({ west: 0, east: 1, south: 0, north: 1 });
    const toggle = [...page.querySelectorAll('button')].find(
      (button) => button.textContent === 'Show all places',
    );
    act(() => toggle?.click());
    search('corner shop');
    const pin = pinned()[0];
    if (!pin) throw new Error('Missing Corner Shop pin');
    activate(pin);
    expect(readDiscoveryVisit()).toEqual({
      version: 1,
      slug: 'corner-shop',
      source: 'pin',
      query: 'corner shop',
      areaFilterEnabled: false,
      camera: { center: [0.5, 0.5], zoom: 14, bearing: 25, pitch: 30 },
    });

    remount('test-token');
    const options: unknown = mapbox.construct.mock.lastCall?.[0];
    expect(options).toMatchObject(readDiscoveryVisit()?.camera ?? {});
    expect(options).not.toHaveProperty('bounds');
    act(() => mapbox.handlers.get('moveend')?.());
    expect(page.textContent).not.toContain('Filter to map area');
    act(() => mapbox.handlers.get('load')?.());
    expect(page.textContent).toContain('Filter to map area');
    expect(listed()).toEqual(['/sites/corner-shop']);
    await new Promise(requestAnimationFrame);
    expect(document.activeElement).toBe(pinned()[0]);
    expect(pinned()[0]?.getAttribute('aria-current')).toBe('true');

    search('freight depot');
    const next = page.querySelector<HTMLAnchorElement>('nav a');
    if (!next) throw new Error('Missing second site');
    activate(next);
    remount('test-token');
    act(() => mapbox.handlers.get('load')?.());
    expect(listed()).toEqual([next.getAttribute('href')]);
    await new Promise(requestAnimationFrame);
    expect(document.activeElement?.getAttribute('href')).toBe(
      next.getAttribute('href'),
    );
    expect(document.activeElement?.getAttribute('data-site-source')).toBe(
      'list',
    );
  });

  it('restores the tokenless list and ignores invalid saved state', async () => {
    window.history.replaceState(
      { sagasDiscovery: { version: 0, query: 'invalid' } },
      '',
    );
    show();
    expect(listed()).toHaveLength(sites.length);
    search('corner shop');
    const link = page.querySelector<HTMLAnchorElement>('nav a');
    if (!link) throw new Error('Missing site link');
    link.focus();
    activate(link);
    remount();
    expect(listed()).toEqual(['/sites/corner-shop']);
    await new Promise(requestAnimationFrame);
    expect(document.activeElement?.getAttribute('aria-current')).toBe('true');
    expect(mapbox.construct).not.toHaveBeenCalled();
  });

  it.each(
    ['reload', 'terms and browser Back', 'collection and reload'].flatMap((transition) =>
      [undefined, 'test-token'].map((token) => ({ transition, token })),
    ),
  )(
    'returns in one activation after $transition (token $token)',
    async ({ transition, token }) => {
      show(token);
      move({ west: 0, east: 1, south: 0, north: 1 });
      const showAll = [...page.querySelectorAll('button')].find(
        (button) => button.textContent === 'Show all places',
      );
      act(() => showAll?.click());
      search('freight depot');
      const site = page.querySelector<HTMLAnchorElement>('nav a');
      if (!site) throw new Error('Missing Freight Depot link');
      activate(site);
      const saved = readDiscoveryVisit();
      expect(saved?.slug).toBe('freight-depot');

      const narrativeState = { __NA: true, custom: { preserve: true } };
      window.history.pushState(narrativeState, '', site.href);
      const length = window.history.length;
      mountNarrative();
      expect(window.history.length).toBe(length);
      expect(window.history.state).toMatchObject(narrativeState);
      expect(readDiscoveryVisit()).toBeUndefined();
      expect(window.sessionStorage.length).toBe(0);

      if (transition === 'collection and reload') {
        // Model a native fragment entry, which starts without classic history state.
        const oldURL = window.location.href;
        window.history.pushState(null, '', '#collection-example');
        window.dispatchEvent(new HashChangeEvent('hashchange', {
          oldURL,
          newURL: window.location.href,
        }));
        expect(window.history.state).toMatchObject(narrativeState);
        expect(window.history.length).toBe(length + 1);
      } else if (transition === 'terms and browser Back') {
        window.history.pushState({ __NA: true }, '', '/terms');
        act(() => root.render(<a href="/terms">Contributor terms</a>));
        const popped = new Promise<void>((resolve) => {
          window.addEventListener('popstate', () => resolve(), { once: true });
        });
        window.history.back();
        await popped;
        expect(window.location.href).toBe(site.href);
      }
      mountNarrative();
      const back = vi.spyOn(window.history, 'back');
      const link = page.querySelector('a');
      if (!link) throw new Error('Missing return link');
      expect(link.getAttribute('href')).toBe('/#places');
      activate(link, { ctrlKey: true });
      activate(link, { metaKey: true });
      expect(window.sessionStorage.length).toBe(0);
      activate(link);
      expect(back).not.toHaveBeenCalled();

      // Model the document navigation separately from the click in Happy DOM.
      window.history.pushState(null, '', link.href);
      remount(token);
      if (token) {
        expect(mapbox.construct.mock.lastCall?.[0]).toMatchObject({
          center: [0.5, 0.5], zoom: 14, bearing: 25, pitch: 30,
        });
        act(() => mapbox.handlers.get('load')?.());
        expect(page.textContent).toContain('Filter to map area');
        expect(page.querySelector('[aria-label^="Map search result:"]')).toBeNull();
        act(() => mapbox.handlers.get('error')?.());
      }
      expect(listed()).toEqual(['/sites/freight-depot']);
      await new Promise(requestAnimationFrame);
      expect(document.activeElement?.getAttribute('aria-current')).toBe('true');
      expect(readDiscoveryVisit()).toEqual(saved);
      expect(window.sessionStorage.length).toBe(0);
      remount();
      expect(listed()).toEqual(['/sites/freight-depot']);
    },
  );

  it.each(['empty', 'malformed', 'blocked', 'unrelated', 'expired', 'wrong slug'])(
    'offers a fresh map on direct entry with %s storage',
    (storage) => {
      const key = 'sagas.discovery.transfer';
      if (storage === 'malformed') window.sessionStorage.setItem(key, '{');
      if (storage === 'blocked') {
        vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
          throw new Error('Storage blocked');
        });
      }
      if (['unrelated', 'expired', 'wrong slug'].includes(storage)) {
        stageDiscoveryVisit({
          version: 1,
          slug: storage === 'expired' ? 'freight-depot' : 'corner-shop',
          source: 'list',
          query: 'corner shop', areaFilterEnabled: false,
        }, storage === 'unrelated' ? '/sites/corner-shop' : '/sites/freight-depot');
        if (storage === 'expired') {
          const now = Date.now();
          vi.spyOn(Date, 'now').mockReturnValue(now + 6 * 60 * 1000);
        }
      }
      window.history.pushState(null, '', '/sites/freight-depot');
      act(() => root.render(<BackToMap />));
      const link = page.querySelector('a');
      if (!link) throw new Error('Missing return link');
      activate(link);
      window.history.pushState(null, '', link.href);
      remount();
      expect(listed()).toHaveLength(sites.length);
      expect(readDiscoveryVisit()).toBeUndefined();
    },
  );

  it('binds a saved visit to its decoded slug and ignores unrelated narrative entries', () => {
    const visit = {
      version: 1, slug: 'some site/é?', source: 'pin',
      query: 'corner shop', areaFilterEnabled: true,
    } as const;
    const path = '/sites/some%20site%2F%C3%A9%3F';
    stageDiscoveryVisit(visit, path);
    window.history.pushState(null, '', path);
    mountNarrative();
    const visitedState: unknown = window.history.state;
    for (const url of ['/sites/corner-shop', '/sites/%ZZ', path]) {
      // A copied visit is invalid on another route, and a separate same-site
      // entry has no visit of its own.
      window.history.pushState(url === path ? null : visitedState, '', url);
      mountNarrative();
      const link = page.querySelector('a');
      if (!link) throw new Error('Missing return link');
      activate(link);
      expect(window.sessionStorage.length).toBe(0);
    }

    window.history.replaceState(visitedState, '', path);
    mountNarrative();
    const link = page.querySelector('a');
    if (!link) throw new Error('Missing return link');
    activate(link);
    expect(window.sessionStorage.length).toBe(1);
  });

  it('keeps the explicit return usable when history writes are blocked', () => {
    stageDiscoveryVisit({
      version: 1, slug: 'corner-shop', source: 'list',
      query: 'corner shop', areaFilterEnabled: true,
    }, '/sites/corner-shop');
    window.history.pushState(null, '', '/sites/corner-shop');
    const replace = vi.spyOn(window.history, 'replaceState').mockImplementation(() => {
      throw new Error('History writes blocked');
    });
    mountNarrative();
    const link = page.querySelector('a');
    if (!link) throw new Error('Missing return link');
    activate(link);
    replace.mockRestore();
    window.history.pushState(null, '', link.href);
    remount();
    expect(listed()).toEqual(['/sites/corner-shop']);
  });

  it('keeps modifier-clicks on places from saving a visit in the origin tab', () => {
    show('test-token');
    const back = vi.spyOn(window.history, 'back').mockReturnValue(undefined);
    const links = [...pinned(), ...page.querySelectorAll<HTMLAnchorElement>('nav a')];
    expect(links).toHaveLength(12);
    for (const link of links) {
      activate(link, { ctrlKey: true });
      activate(link, { metaKey: true });
    }
    expect(readDiscoveryVisit()).toBeUndefined();
    expect(window.sessionStorage.length).toBe(0);
    expect(back).not.toHaveBeenCalled();
  });
  it('suggests addresses, drops a result pin, and keeps nearby archive pins available', async () => {
    const coordinates = first.site.displayCoordinates;
    if (!coordinates) throw new Error('Missing Corner Shop coordinates');
    vi.useFakeTimers();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            suggestions: [
              {
                mapbox_id: 'address-id',
                name: 'Main Street',
                place_formatted: 'Boise, Idaho',
              },
            ],
          }),
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            features: [{ geometry: { coordinates } }],
          }),
        ),
      )
      .mockResolvedValueOnce(new Response(JSON.stringify({ suggestions: [] })));
    vi.stubGlobal('fetch', fetchMock);
    show('test-token');
    move({ west: -116.3, east: -116.1, south: 43.5, north: 43.7 });
    const beforeSearch = { center: [-116.2, 43.6], zoom: 14, bearing: 25, pitch: 30 };
    const archiveInput = search('freight depot');
    const input = search('main st', 'map');
    await act(async () => {
      await vi.advanceTimersByTimeAsync(300);
    });

    const option = page.querySelector<HTMLButtonElement>(
      'ul[aria-label="Map search suggestions"] button',
    );
    if (!option) throw new Error('Missing address suggestion');
    option.focus();
    expect(document.activeElement).toBe(option);
    await act(() => {
      option.click();
      return Promise.resolve();
    });

    const requestUrls = fetchMock.mock.calls.map(
      ([url]) => new URL(String(url)),
    );
    expect(requestUrls[0]?.searchParams.get('q')).toBe('main st');
    expect(requestUrls[0]?.searchParams.get('bbox')).toBe(boiseBounds.flat().join(','));
    expect(requestUrls[1]?.pathname).toBe(
      '/search/searchbox/v1/retrieve/address-id',
    );
    expect(requestUrls[0]?.searchParams.get('session_token')).toBe(
      requestUrls[1]?.searchParams.get('session_token'),
    );
    expect(mapbox.jumpTo).toHaveBeenCalledWith({
      center: coordinates,
      zoom: 15,
    });
    expect(
      page.querySelector(
        '[role="img"][aria-label="Map search result: Main Street"]',
      ),
    ).not.toBeNull();
    expect(archiveInput.value).toBe('freight depot');
    expect(pinned().some((pin) => pin.pathname === '/sites/corner-shop')).toBe(false);
    search('');
    expect(
      pinned().some((pin) => pin.getAttribute('href') === '/sites/corner-shop'),
    ).toBe(true);
    expect(page.querySelector('[role="status"]')?.textContent).toContain(
      'Pin dropped at Main Street',
    );
    expect(document.activeElement).toBe(input);

    const retrieveToken = requestUrls[1]?.searchParams.get('session_token');
    search('next place', 'map');
    await act(async () => {
      await vi.advanceTimersByTimeAsync(300);
    });
    const nextToken = new URL(
      String(fetchMock.mock.calls.at(-1)?.[0]),
    ).searchParams.get('session_token');
    expect(nextToken).not.toBe(retrieveToken);

    const site = page.querySelector<HTMLAnchorElement>('nav a');
    if (!site) throw new Error('Missing site link');
    activate(site);
    expect(readDiscoveryVisit()?.camera).toMatchObject({
      ...beforeSearch,
      center: [
        expect.closeTo(-116.2),
        expect.closeTo(43.6),
      ],
    });
    const pageshow = new Event('pageshow');
    Object.defineProperty(pageshow, 'persisted', { value: true });
    act(() => { window.dispatchEvent(pageshow); });
    expect(page.querySelector('[aria-label^="Map search result:"]')).toBeNull();
    expect(mapbox.jumpTo).toHaveBeenLastCalledWith(expect.objectContaining({
      zoom: beforeSearch.zoom,
      bearing: beforeSearch.bearing,
      pitch: beforeSearch.pitch,
    }));
    window.history.pushState(null, '', site.href);
    mountNarrative();
    const back = page.querySelector('a');
    if (!back) throw new Error('Missing return link');
    activate(back);
    window.history.pushState(null, '', back.href);
    remount('test-token');
    expect(page.querySelector('[aria-label^="Map search result:"]')).toBeNull();
    expect(mapbox.construct.mock.lastCall?.[0]).toMatchObject({
      zoom: beforeSearch.zoom,
      bearing: beforeSearch.bearing,
      pitch: beforeSearch.pitch,
    });
  });

  it('renews Mapbox sessions after explicit clearing', async () => {
    vi.useFakeTimers();
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(JSON.stringify({ suggestions: [] })));
    vi.stubGlobal('fetch', fetchMock);
    show('test-token');

    search('first place', 'map');
    await act(async () => {
      await vi.advanceTimersByTimeAsync(300);
    });
    const firstToken = new URL(
      String(fetchMock.mock.calls.at(-1)?.[0]),
    ).searchParams.get('session_token');

    search('', 'map');
    search('second place', 'map');
    await act(async () => {
      await vi.advanceTimersByTimeAsync(300);
    });
    const secondToken = new URL(
      String(fetchMock.mock.calls.at(-1)?.[0]),
    ).searchParams.get('session_token');
    expect(secondToken).not.toBe(firstToken);
  });

  it('renews the Mapbox session for the 51st suggest call', async () => {
    vi.useFakeTimers();
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(JSON.stringify({ suggestions: [] })));
    vi.stubGlobal('fetch', fetchMock);
    show('test-token');

    const tokens: string[] = [];
    for (let index = 0; index < 51; index += 1) {
      search(`place ${index}`, 'map');
      await act(async () => {
        await vi.advanceTimersByTimeAsync(300);
      });
      const call: unknown = fetchMock.mock.calls[index]?.[0];
      if (typeof call === 'string') {
        tokens.push(new URL(call).searchParams.get('session_token') ?? '');
      }
    }
    expect(new Set(tokens.slice(0, 50)).size).toBe(1);
    expect(tokens[50]).not.toBe(tokens[49]);
  });

  it('expires Mapbox suggestions and renews the token after 120 seconds of inactivity', async () => {
    vi.useFakeTimers();
    const fetchMock = vi.fn<(url: string) => Promise<Response>>();
    fetchMock.mockImplementation(() =>
      Promise.resolve(
        new Response(
          JSON.stringify({
            suggestions: [{ mapbox_id: 'address-id', name: 'Main Street' }],
          }),
        ),
      ),
    );
    vi.stubGlobal('fetch', fetchMock);
    show('test-token');

    search('time one', 'map');
    await act(async () => {
      await vi.advanceTimersByTimeAsync(300);
    });
    const beforeExpiry = String(fetchMock.mock.calls.at(-1)?.[0]);
    const option = () =>
      page.querySelector('ul[aria-label="Map search suggestions"] button');
    await act(async () => {
      await vi.advanceTimersByTimeAsync(119_999);
    });
    expect(option()?.textContent).toBe('Main Street');
    await act(() => vi.advanceTimersByTimeAsync(1));
    expect(option()).toBeNull();
    search('after inactivity', 'map');
    await act(async () => {
      await vi.advanceTimersByTimeAsync(300);
    });
    const afterExpiry = String(fetchMock.mock.calls.at(-1)?.[0]);
    expect(new URL(afterExpiry).searchParams.get('session_token')).not.toBe(
      new URL(beforeExpiry).searchParams.get('session_token'),
    );
  });

  it('retrieves a selection from the 50th suggest call with the same token', async () => {
    const coordinates = first.site.displayCoordinates;
    if (!coordinates) throw new Error('Missing Corner Shop coordinates');
    vi.useFakeTimers();
    const fetchMock = vi.fn((url: string) => {
      const path = new URL(url).pathname;
      const data = path.endsWith('/suggest')
        ? { suggestions: [{ mapbox_id: 'address-id', name: 'Main Street' }] }
        : { features: [{ geometry: { coordinates } }] };
      return Promise.resolve(new Response(JSON.stringify(data)));
    });
    vi.stubGlobal('fetch', fetchMock);
    show('test-token');

    for (let index = 0; index < 50; index += 1) {
      search(`place ${index}`, 'map');
      await act(async () => {
        await vi.advanceTimersByTimeAsync(300);
      });
    }
    expect(fetchMock).toHaveBeenCalledTimes(50);
    const option = page.querySelector<HTMLButtonElement>(
      'ul[aria-label="Map search suggestions"] button',
    );
    if (!option) throw new Error('Missing address suggestion');
    await act(() => {
      option.click();
      return Promise.resolve();
    });

    expect(fetchMock).toHaveBeenCalledTimes(51);
    const lastSuggest = new URL(String(fetchMock.mock.calls[49]?.[0]));
    const retrieve = new URL(String(fetchMock.mock.calls[50]?.[0]));
    const sessionToken = lastSuggest.searchParams.get('session_token');
    expect(lastSuggest.pathname).toBe('/search/searchbox/v1/suggest');
    expect(sessionToken).toBeTruthy();
    expect(retrieve.pathname).toBe('/search/searchbox/v1/retrieve/address-id');
    expect(retrieve.searchParams.get('session_token')).toBe(sessionToken);
    expect(mapbox.jumpTo).toHaveBeenCalledWith({
      center: coordinates,
      zoom: 15,
    });
  });

  it('adds both boundary layers after each style load and constrains the Boise camera', () => {
    show('test-token');
    expect(mapbox.construct).toHaveBeenCalledWith(expect.objectContaining({
      maxBounds: boiseBounds,
      minZoom: 8,
      fitBoundsOptions: { padding: 48, maxZoom: 14 },
    }));
    expect(mapbox.addSource).not.toHaveBeenCalled();
    mapbox.handlers.get('style.load')?.();
    mapbox.getSource.mockReturnValueOnce({});
    mapbox.handlers.get('style.load')?.();
    expect(mapbox.addSource).toHaveBeenCalledTimes(1);
    mapbox.handlers.get('style.load')?.();
    expect(mapbox.addSource).toHaveBeenCalledTimes(2);
    expect(mapbox.addSource).toHaveBeenCalledWith('neighbourhoods', {
      type: 'geojson', data: neighbourhoodBoundaries,
    });
    expect(mapbox.addLayer).toHaveBeenCalledWith(expect.objectContaining({ type: 'fill' }), 'labels');
    expect(mapbox.addLayer).toHaveBeenCalledWith(expect.objectContaining({ type: 'line' }), 'labels');
  });

  it('keeps out-of-area search results from moving the map', async () => {
    vi.useFakeTimers();
    show('test-token');
    vi.stubGlobal('fetch', vi.fn((url: string) => Promise.resolve(new Response(JSON.stringify(
      url.includes('/suggest?')
        ? { suggestions: [{ name: 'Out of area', mapbox_id: 'elsewhere' }] }
        : { features: [{ geometry: { coordinates: [0, 0] } }] },
    )))));
    search('Elsewhere', 'map');
    await act(async () => { await vi.advanceTimersByTimeAsync(300); });
    const option = [...page.querySelectorAll('button')].find((button) => button.textContent.includes('Out of area'));
    expect(option).toBeDefined();
    await act(async () => { option?.click(); await Promise.resolve(); });
    expect(page.textContent).toContain('outside the Boise map area');
    expect(mapbox.jumpTo).not.toHaveBeenCalled();
  });

  it.each(['t0', 't1', 't2', 't3'] as const)(
    'fits and pins all mapped fixtures at %s',
    (state) => {
      const entries = fixtureSites(state);
      show('test-token', entries);
      expect(pinned().map((pin) => pin.getAttribute('href'))).toEqual(listed());
      expect(pinned()).toHaveLength(entries.length);
      expect(mapbox.setLngLat.mock.calls).toEqual(
        entries.map(({ site }) => [site.displayCoordinates]),
      );
      expect(mapbox.extend.mock.calls).toEqual(mapbox.setLngLat.mock.calls);
    },
  );

  it('combines search and actual map bounds without recreating the map', () => {
    show('test-token');
    const coordinates = first.site.displayCoordinates;
    if (!coordinates) throw new Error('Missing Corner Shop coordinates');
    const [longitude, latitude] = coordinates;
    move({
      west: longitude - 0.001,
      east: longitude + 0.001,
      south: latitude - 0.001,
      north: latitude + 0.001,
    });
    expect(page.textContent).toContain(
      'Showing places in the visible map area.',
    );
    const showAll = [...page.querySelectorAll('button')].find(
      (button) => button.textContent === 'Show all places',
    );
    expect(showAll).not.toBeUndefined();
    expect(listed()).toContain('/sites/corner-shop');
    expect(listed().length).toBeLessThan(sites.length);

    search('freight depot');
    expect(listed()).toEqual([]);
    expect(pinned()).toHaveLength(0);
    expect(page.textContent).toContain(
      'No places match that search in the visible map area.',
    );

    search('corner shop');
    expect(listed()).toEqual(['/sites/corner-shop']);
    expect(pinned()[0]?.getAttribute('href')).toBe('/sites/corner-shop');
    expect(mapbox.construct).toHaveBeenCalledTimes(1);

    showAll?.focus();
    act(() => showAll?.click());
    expect(search('corner shop').value).toBe('corner shop');
    expect(listed()).toEqual(['/sites/corner-shop']);
    expect(page.textContent).not.toContain(
      'Showing places in the visible map area.',
    );
    move({
      west: 0,
      east: 1,
      south: 0,
      north: 1,
    });
    expect(listed()).toEqual(['/sites/corner-shop']);

    const filterArea = [...page.querySelectorAll('button')].find(
      (button) => button.textContent === 'Filter to map area',
    );
    act(() => filterArea?.click());
    expect(page.textContent).toContain(
      'Showing places in the visible map area.',
    );
  });

  it('offers the area filter only when there is an area, applies it at once, and keeps keyboard focus', () => {
    show('test-token');
    const button = (name: string) =>
      [...page.querySelectorAll('button')].find(
        (candidate) => candidate.textContent === name,
      );
    expect(button('Filter to map area')).toBeUndefined();
    expect(button('Show all places')).toBeUndefined();

    const coordinates = first.site.displayCoordinates;
    if (!coordinates) throw new Error('Missing Corner Shop coordinates');
    const [longitude, latitude] = coordinates;
    move({
      west: longitude - 0.001,
      east: longitude + 0.001,
      south: latitude - 0.001,
      north: latitude + 0.001,
    });
    const inArea = listed();
    expect(inArea.length).toBeLessThan(sites.length);

    const toggle = button('Show all places');
    toggle?.focus();
    act(() => toggle?.click());
    expect(listed()).toHaveLength(sites.length);
    expect(document.activeElement?.textContent).toBe('Filter to map area');

    act(() => (document.activeElement as HTMLButtonElement | null)?.click());
    expect(listed()).toEqual(inArea);
    expect(document.activeElement?.textContent).toBe('Show all places');
  });

  it('uses the same engraved illustration, symbol and accessible integrity text on markers and list links', () => {
    show('test-token');
    const pin = pinned().find(
      (link) => link.getAttribute('href') === '/sites/corner-shop',
    );
    const link = page.querySelector('nav a[href="/sites/corner-shop"]');
    expect(pin?.getAttribute('aria-label')).toBe(
      `View ${first.site.name}, ${first.site.neighbourhood?.name}, ${first.integrityLabel}`,
    );
    expect(pin?.className).toBe(
      link?.querySelector('[aria-hidden="true"]')?.className,
    );
    const illustration = link?.querySelector('[aria-hidden="true"]');
    expect(pin?.dataset.illustration).toBe('shop');
    expect(illustration?.getAttribute('data-illustration')).toBe('shop');
    expect(pin?.dataset.integritySymbol).toBeTruthy();
    expect(pin?.dataset.integritySymbol).toBe(illustration?.getAttribute('data-integrity-symbol'));
    expect(link?.textContent).toContain(first.integrityLabel);
    pin?.focus();
    expect(document.activeElement).toBe(pin);
  });

  it('restores the selected map area on return from a narrative', () => {
    show('test-token');
    const coordinates = first.site.displayCoordinates;
    if (!coordinates) throw new Error('Missing Corner Shop coordinates');
    const [lng, lat] = coordinates;
    move({ west: lng - 0.01, east: lng + 0.01, south: lat - 0.01, north: lat + 0.01 });
    const link = pinned()[0];
    if (!link) throw new Error('Missing selected pin');
    const visible = listed();
    expect(visible.length).toBeLessThan(sites.length);
    activate(link);
    remount('test-token');
    expect(mapbox.construct).toHaveBeenLastCalledWith(expect.objectContaining({
      center: [lng, lat], zoom: 14, bearing: 25, pitch: 30,
      maxBounds: boiseBounds,
    }));
    act(() => mapbox.handlers.get('load')?.());
    expect(listed()).toEqual(visible);
    expect(page.textContent).toContain('Showing places in the visible map area.');
  });

  it('keeps the no-token list searchable and restores keyboard focus when cleared', () => {
    show();
    expect(mapbox.construct).not.toHaveBeenCalled();
    expect(page.textContent).toContain(first.site.neighbourhood?.name);
    expect(page.textContent).toContain('Neighbourhood boundaries: City of Boise');
    expect(listed()).toHaveLength(sites.length);
    expect(page.querySelector('nav a[href="/sites/shoe-repair"]')?.textContent)
      .toContain('Thin record');
    const input = search('unspecified place');
    expect(input.labels?.[0]?.textContent).toBe('Filter places');
    expect(page.textContent).toContain('No places match that search.');
    const clear = page.querySelector('button');
    clear?.focus();
    expect(document.activeElement).toBe(clear);
    act(() => clear?.click());
    expect(input.value).toBe('');
    expect(document.activeElement).toBe(input);
    expect(listed()).toHaveLength(sites.length);
  });

  it('keeps the full name and invitation available for a thin place record', () => {
    const name = 'The community meeting hall and neighbourhood archive reading room';
    const thin = {
      ...first,
      site: { ...first.site, name },
      integrityLabel: 'Thin record',
      integrityInvitation: 'A few claims, mostly from one person. More would help.',
    };
    show(undefined, [thin]);
    search('archive reading room');
    const link = page.querySelector<HTMLAnchorElement>('nav a');
    expect(link?.textContent).toContain(name);
    expect(link?.textContent).toContain(thin.integrityLabel);
    expect(link?.textContent).toContain(thin.integrityInvitation);
    expect(page.querySelector('[role="alert"], [role="status"]')).toBeNull();
  });

  it('keeps places with unavailable locations discoverable outside the map results', () => {
    const site = { ...first.site, displayCoordinates: null };
    show(
      'test-token',
      sites.map((entry) => (entry === first ? { ...first, site } : entry)),
    );
    move({ west: 0, east: 1, south: 0, north: 1 });
    search('corner shop');
    expect(pinned()).toHaveLength(0);
    expect(listed()).toEqual(['/sites/corner-shop']);
    expect(page.textContent).toContain('Places without map locations');
    expect(page.textContent).toContain('Location unavailable');
  });

  it('restores archive-wide search when the map fails to load', () => {
    show('test-token');
    move({ west: 0, east: 1, south: 0, north: 1 });
    expect(listed()).toHaveLength(0);
    act(() => mapbox.handlers.get('error')?.());
    expect(listed()).toHaveLength(sites.length);
    search('corner shop');
    expect(listed()).toEqual(['/sites/corner-shop']);
    expect(page.querySelector('[aria-label="Map showing places"]')).toBeNull();
  });
});
