'use client';

import { useId, useRef } from 'react';

import type { SiteListEntry } from './siteDiscovery';
import { isSameTabActivation } from './discoveryHistory';
import { siteHref, usableCoordinates } from './siteDiscovery';
import { integrityTreatments, siteIconClass, siteIllustration } from './SiteIcon';

function PlacesList({
  sites,
  selectedSlug,
  onSiteActivate,
}: Pick<MapUnavailableProps, 'sites' | 'selectedSlug' | 'onSiteActivate'>) {
  return (
    <ul className="divide-y divide-brand-ink/25">
      {sites.map(({ site, integrityLabel, integrityInvitation }) => {
        const neighbourhood =
          site.neighbourhood?.name ?? 'Neighbourhood unavailable';
        const aliases = (site.aka ?? [])
          .filter((alias) => alias && alias.toLowerCase() !== site.name.toLowerCase())
          .slice(0, 3)
          .join(', ');

        return (
          <li key={site.id} className="py-3">
            <a
              href={siteHref(site)}
              rel="noopener"
              data-site-slug={site.slug}
              data-site-source="list"
              aria-current={site.slug === selectedSlug ? 'true' : undefined}
              onClick={(event) => {
                if (isSameTabActivation(event.nativeEvent))
                  onSiteActivate(site.slug);
              }}
              className="group flex items-start gap-3 min-h-11 rounded aria-[current=true]:bg-brand-ink/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-ink"
            >
              <span
                aria-hidden="true"
                className={siteIconClass(integrityLabel)}
                data-illustration={siteIllustration(site.slug)}
                data-integrity-symbol={integrityTreatments[integrityLabel]?.symbol}
              />
              <span className="min-w-0 break-words">
                <span className="text-sm font-medium text-brand-ink group-hover:underline">
                  {site.name}
                </span>
                <span className="mt-0.5 block text-sm text-brand-ink">
                  {neighbourhood}
                </span>
                {aliases && (
                  <span className="mt-0.5 block text-sm text-brand-ink">
                    also called {aliases}
                  </span>
                )}
                {!usableCoordinates(site) && (
                  <span className="mt-0.5 block text-sm text-brand-ink">
                    Location unavailable
                  </span>
                )}
                <span className="mt-1 block text-xs font-medium text-brand-ink">
                  {integrityLabel}
                </span>
                <span className="mt-0.5 block text-sm text-brand-ink">
                  {integrityInvitation}
                </span>
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}

interface MapUnavailableProps {
  sites: SiteListEntry[];
  query: string;
  onQueryChange: (query: string) => void;
  areaActive: boolean;
  mapAvailable: boolean;
  selectedSlug?: string;
  onSiteActivate: (slug: string) => void;
  onShowAllPlaces: () => void;
  /** Present only when the area filter is off and the map has an area to apply. */
  onFilterToMapArea?: () => void;
}

/** The accessible site list, shown alongside the map and on its own. */
export function MapUnavailable({
  sites,
  query,
  onQueryChange,
  areaActive,
  mapAvailable,
  selectedSlug,
  onSiteActivate,
  onShowAllPlaces,
  onFilterToMapArea,
}: MapUnavailableProps) {
  const searchId = useId();
  const searchRef = useRef<HTMLInputElement>(null);
  const mainSites = areaActive
    ? sites.filter(({ site }) => usableCoordinates(site))
    : sites;
  const unmappedSites = areaActive
    ? sites.filter(({ site }) => !usableCoordinates(site))
    : [];

  let emptyMessage = 'No places match that search.';
  if (areaActive) {
    emptyMessage = query.trim()
      ? 'No places match that search in the visible map area.'
      : 'No places in the visible map area.';
  }

  return (
    <div className="space-y-3">
      <label
        className="block text-sm font-medium text-brand-ink"
        htmlFor={searchId}
      >
        Filter places
      </label>
      <div className="flex items-center gap-2">
        <input
          ref={searchRef}
          id={searchId}
          type="search"
          data-archive-search
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search by name or alternate name"
          className="min-w-0 flex-1 rounded border border-brand-ink bg-brand-paper min-h-11 px-3 py-2 text-base lg:text-sm text-brand-ink placeholder:text-brand-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-ink"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              onQueryChange('');
              searchRef.current?.focus();
            }}
            className="rounded border border-brand-ink min-h-11 px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-brand-ink"
          >
            Clear search
          </button>
        )}
      </div>

      {/* One button that changes its label, so keyboard focus stays on it. */}
      {mapAvailable && (areaActive || onFilterToMapArea) && (
        <div className="flex flex-wrap items-center gap-2 rounded border border-brand-ink/40 bg-brand-ink/5 px-3 py-2">
          <p className="flex-1 text-sm text-brand-ink">
            {areaActive
              ? 'Showing places in the visible map area.'
              : 'Showing places anywhere on the map.'}
            {query.trim() && ' The name filter still applies.'}
          </p>
          <button
            type="button"
            onClick={areaActive ? onShowAllPlaces : onFilterToMapArea}
            className="rounded border border-brand-ink min-h-11 px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-brand-ink"
          >
            {areaActive ? 'Show all places' : 'Filter to map area'}
          </button>
        </div>
      )}

      {mainSites.length === 0 && (
        <p role="status" className="text-sm text-brand-ink">
          {emptyMessage}
        </p>
      )}
      {sites.length > 0 && (
        <nav aria-label="Places in the archive">
          {mainSites.length > 0 && (
            <PlacesList
              sites={mainSites}
              selectedSlug={selectedSlug}
              onSiteActivate={onSiteActivate}
            />
          )}
          {unmappedSites.length > 0 && (
            <section>
              <h3 className="font-serif font-semibold text-brand-ink">
                Places without map locations
              </h3>
              <PlacesList
                sites={unmappedSites}
                selectedSlug={selectedSlug}
                onSiteActivate={onSiteActivate}
              />
            </section>
          )}
        </nav>
      )}
    </div>
  );
}
