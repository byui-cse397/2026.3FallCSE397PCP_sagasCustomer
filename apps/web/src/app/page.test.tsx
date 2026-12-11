import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadSiteState, loadWorld } from '@sagas/fixtures/acceptance';
import { bandFor } from '@/features/site/IntegrityBadge';
import { summariseSites } from '@/features/map/MapView';
import { filterSites } from '@/features/map/siteDiscovery';

vi.mock('@sagas/read-model', async () => {
  const { loadSiteState, loadWorld } = await import('@sagas/fixtures/acceptance');
  return {
    DEFAULT_SITE: 'corner-shop',
    getSiteState: (slug: string, stateId: string) => loadSiteState(slug, stateId),
    listSites: () => loadWorld('t3').map((state) => state.site),
  };
});

import Page from './page';

beforeEach(() => vi.stubEnv('NEXT_PUBLIC_MAPBOX_TOKEN', undefined));
afterEach(() => vi.unstubAllEnvs());

describe('home', () => {
  it('keeps public place names searchable and excludes private addresses and coordinates', () => {
    const sites = summariseSites(
      loadWorld('t3').map(({ site }) => site),
      (slug) => loadSiteState(slug, 't3').integrity,
    );

    expect(filterSites('Shoe Repair', sites).map(({ site }) => site.slug))
      .toEqual(['shoe-repair']);
    expect(filterSites('Bakery', sites).map(({ site }) => site.slug))
      .toEqual(['bakery']);
    expect(filterSites('Hays', sites).map(({ site }) => site.slug).sort())
      .toEqual(['bakery', 'shoe-repair']);
    expect(filterSites('1114', sites)).toEqual([]);
    expect(filterSites('1116', sites)).toEqual([]);
    expect(filterSites('the shoe repair', sites).map(({ site }) => site.slug))
      .toEqual(['shoe-repair']);
    expect(filterSites('the bakery', sites).map(({ site }) => site.slug))
      .toEqual(['bakery']);
    for (const { site } of sites) {
      expect(site).not.toHaveProperty('address');
      expect(site).not.toHaveProperty('city');
      expect(site).not.toHaveProperty('coordinates');
    }
  });

  it('preserves the Corner Shop article beside all six places without a token', () => {
    const html = renderToStaticMarkup(<Page />);
    const article = /<main\b[^>]*>([\s\S]*?)<\/main>/.exec(html)?.[1];
    const list = /<nav aria-label="Places in the archive">([\s\S]*?)<\/nav>/.exec(html)?.[1];

    expect(article).toContain('The shop on the corner');
    expect(article).toContain('The shop stood');
    expect(article).toContain('Downtown Boise');
    expect(list?.match(/<li\b/g)).toHaveLength(6);
    expect(list).toContain('href="/sites/corner-shop"');
    expect(list).toContain('North End');
    expect(list).toContain('Lusk District');
    expect(html).toContain('Neighbourhood boundaries: City of Boise');
    expect(html).not.toContain('aria-label="Map showing places"');
    expect(html).toContain('Filter places');
    expect(list).toContain('href="/sites/shoe-repair"');
    expect(list).toContain('href="/sites/bakery"');
    expect(list).toContain('Hays Shoe Repair');
    expect(list).toContain('Hays Bakery');
    expect(html).not.toMatch(/111[46] Hays Street/);
    for (const { site, integrity } of loadWorld('t3')) {
      if (site.address) expect(html).not.toContain(site.address);
      if (site.slug === 'corner-shop') {
        expect(article).toContain(bandFor(integrity.overall).label);
      }
    }
  });
});
