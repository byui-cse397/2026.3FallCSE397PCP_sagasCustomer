import { siteHref } from '@/features/map/siteDiscovery';
import { bandFor } from '@/features/site/IntegrityBadge';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { boiseDiscovery } from '@sagas/read-model/boise';
import { internalSiteSlug } from '@sagas/read-model/discovery';
import { loadWorld } from '@sagas/fixtures/acceptance';

import RootLayout from '../../layout';
import SitePage, { dynamicParams, generateStaticParams } from './page';

const { notFound } = vi.hoisted(() => ({
  notFound: vi.fn(() => { throw new Error('Not found'); }),
}));
vi.mock('next/navigation', () => ({ notFound }));

vi.mock('@sagas/read-model', async () => {
  const { loadSiteState, loadWorld } =
    await import('@sagas/fixtures/acceptance');
  return {
    getSiteState: loadSiteState,
    listSites: () => loadWorld('t3').map(({ site }) => site),
  };
});

describe('site route', () => {
  const world = loadWorld('t3');
  const { entries } = boiseDiscovery(world.map(({ site }) => site));

  it('prerenders only the public discovery routes', () => {
    const params = generateStaticParams();
    expect(params).toEqual(entries.map(({ slug }) => ({ slug })));
    expect(params).toHaveLength(6);
    for (const { slug } of params) {
      const internalSlug = internalSiteSlug(slug);
      if (internalSlug !== slug) expect(params).not.toContainEqual({ slug: internalSlug });
    }
    expect(dynamicParams).toBe(false);
  });

  it.each(entries)(
    'opens the narrative for $slug directly',
    async (site) => {
      const fixture = world.find(({ site: raw }) => raw.slug === internalSiteSlug(site.slug));
      if (!fixture) throw new Error('Missing fixture');
      const { integrity } = fixture;
      const url = siteHref(site);
      const slug = decodeURIComponent(url.slice('/sites/'.length));
      const html = renderToStaticMarkup(
        <RootLayout>
          {await SitePage({ params: Promise.resolve({ slug }) })}
        </RootLayout>,
      );
      const heading = renderToStaticMarkup(<h1>{site.name}</h1>);
      expect(html).toContain(heading);
      expect(html).toContain('Back to map');
      expect(html.match(/<footer\b/g)).toHaveLength(1);
      expect(html.match(/href="\/terms"/g)).toHaveLength(1);
      expect(html).toContain(bandFor(integrity.overall).label);
      expect(html).toContain('href="/#places"');
      expect(html).toContain(`<p>${site.neighbourhood?.name}</p>`);
      expect(html).not.toMatch(/"capturedLocation"|"coordinates"|coordinatePrecision/);
      if (fixture.site.address) {
        expect(html).not.toContain(fixture.site.address);
      }
      expect(heading).not.toMatch(/111[46] Hays Street/);
    },
  );

  it('uses Next not-found handling for unknown sites', async () => {
    await expect(
      SitePage({ params: Promise.resolve({ slug: 'unknown-site' }) }),
    ).rejects.toThrow('Not found');
    expect(notFound).toHaveBeenCalledOnce();
  });
});
