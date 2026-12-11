import { notFound } from 'next/navigation';

import { getSiteState, listSites } from '@sagas/read-model';
import { cachedBoiseDiscovery } from '@sagas/read-model/boise';
import { internalSiteSlug, publicNarrativeState } from '@sagas/read-model/discovery';

import { ArticleView } from '@/features/article/ArticleView';
import { BackToMap } from '@/features/map/BackToMap';

export const dynamicParams = false;

/** Build each public place page ahead of time from the loaded snapshot. */
export function generateStaticParams() {
  return cachedBoiseDiscovery(listSites()).entries.map(({ slug }) => ({ slug }));
}

export default async function SitePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { entries } = cachedBoiseDiscovery(listSites());
  const site = entries.find((entry) => entry.slug === slug);
  if (!site) notFound();

  const state = getSiteState(internalSiteSlug(site.slug), 't3');

  return (
    <div className="mx-auto max-w-3xl space-y-10 px-6 py-10">
      <BackToMap />
      <p className="rounded border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900">
        Development data. Every contributor and claim below is invented. Do not
        show it to anyone as though it were testimony.
      </p>
      <ArticleView
        state={publicNarrativeState(state, site.name)}
        neighbourhood={site.neighbourhood?.name}
      />
    </div>
  );
}
