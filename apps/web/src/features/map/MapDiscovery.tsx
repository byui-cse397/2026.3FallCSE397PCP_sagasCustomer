"use client";

import { useCallback, useEffect, useId, useRef, useState } from 'react';

import type { BoundaryCollection, Bounds } from '@sagas/read-model/discovery';

import type { MapCamera } from './discoveryHistory';
import type { SiteListEntry, Viewport } from './siteDiscovery';
import { restoreMapVisit, saveDiscoveryVisit } from './discoveryHistory';
import { MapCanvas } from './MapCanvas';
import { MapUnavailable } from './MapUnavailable';
import { filterSites, matchesSiteName, siteHref } from './siteDiscovery';

export function MapDiscovery({
  sites,
  bounds,
  boundaries,
  token,
}: {
  sites: SiteListEntry[];
  bounds: Bounds;
  boundaries: BoundaryCollection;
  token?: string;
}) {
  const [query, setQuery] = useState("");
  const [viewport, setViewport] = useState<Viewport>();
  const [areaFilterEnabled, setAreaFilterEnabled] = useState(true);
  const [unavailable, setUnavailable] = useState(false);
  const locationNote = useId();
  const [visit, setVisit] = useState<ReturnType<typeof restoreMapVisit>>();
  const [selectedSlug, setSelectedSlug] = useState<string>();
  const [ready, setReady] = useState(false);
  const discoveryRef = useRef<HTMLDivElement>(null);
  const listHeadingRef = useRef<HTMLHeadingElement>(null);
  const camera = useRef<MapCamera | undefined>(undefined);
  const restoreFocus = useRef(false);

  useEffect(() => {
    const saved = restoreMapVisit();
    if (saved && sites.some(({ site }) => site.slug === saved.slug)) {
      const safeQuery = sites.some(({ site }) =>
        matchesSiteName(saved.query, site),
      )
        ? saved.query
        : '';
      setVisit(saved);
      setSelectedSlug(saved.slug);
      setQuery(safeQuery);
      setAreaFilterEnabled(saved.areaFilterEnabled);
      camera.current = saved.camera;
      restoreFocus.current = true;
    }
    setReady(true);
  }, [sites]);

  const markUnavailable = useCallback(() => {
    setUnavailable(true);
    setViewport(undefined);
    camera.current = undefined;
  }, []);

  const updateViewport = useCallback(
    (area: Viewport, nextCamera: MapCamera) => {
      setViewport(area);
      camera.current = nextCamera;
    },
    [],
  );

  const showMap = Boolean(token && !unavailable);
  const activeViewport = showMap && areaFilterEnabled ? viewport : undefined;
  const visibleSites = filterSites(query, sites, activeViewport);
  const boundaryCredit = (
    <p className="text-sm">
      <a className="text-brand-red underline focus-visible:outline-brand-ink" href="https://services1.arcgis.com/WHM6qC35aMtyAAlN/arcgis/rest/services/BoiseNeighborhoodAssociations/FeatureServer/0">
        Neighbourhood boundaries: City of Boise
      </a>{" "}
      (
      <a
        className="text-brand-red underline focus-visible:outline-brand-ink"
        href="https://creativecommons.org/licenses/by/4.0/"
      >
        CC BY 4.0
      </a>
      )
    </p>
  );
  const activateSite =
    useRef<(slug: string, source: 'pin' | 'list') => void>(null);
  useEffect(() => {
    activateSite.current = (slug, source) => {
      setSelectedSlug(slug);
      saveDiscoveryVisit(
        {
          version: 1,
          slug,
          source,
          query: sites.some(({ site }) => matchesSiteName(query, site))
            ? query
            : '',
          areaFilterEnabled,
          camera: showMap ? camera.current : undefined,
        },
        siteHref({ slug }),
      );
    };
  }, [areaFilterEnabled, query, showMap, sites]);

  const onPinActivate = useCallback((slug: string) => {
    activateSite.current?.(slug, 'pin');
  }, []);

  useEffect(() => {
    if (
      !restoreFocus.current ||
      !visit ||
      (showMap && visit.camera && !viewport)
    )
      return;
    // Wait until MapCanvas has finished mounting its native marker links.
    const frame = requestAnimationFrame(() => {
      restoreFocus.current = false;
      const links = [
        ...(discoveryRef.current?.querySelectorAll<HTMLAnchorElement>(
          'a[data-site-slug]:not([hidden])',
        ) ?? []),
      ].filter((link) => link.dataset.siteSlug === visit.slug);
      const link =
        links.find((entry) => entry.dataset.siteSource === visit.source) ??
        links[0];
      (
        link ??
        discoveryRef.current?.querySelector<HTMLInputElement>(
          'input[data-archive-search]',
        )
      )?.focus({ preventScroll: !window.matchMedia('(max-width: 1023px)').matches });
    });
    return () => cancelAnimationFrame(frame);
  }, [visit, showMap, viewport]);

  if (sites.length === 0) {
    return (
      <p className="text-sm text-brand-ink">No places in the archive yet.</p>
    );
  }

  return (
    <div ref={discoveryRef} className="space-y-4 rounded border border-brand-ink/25 bg-brand-paper p-3 font-sans text-brand-ink sm:p-4">
      {showMap && (
        <button
          type="button"
          onClick={() => listHeadingRef.current?.focus()}
          className="inline-flex min-h-11 items-center rounded border border-brand-ink px-3 text-sm focus-visible:ring-2 focus-visible:ring-brand-ink lg:hidden"
        >
          Find a place in the list
        </button>
      )}
      {ready && showMap && token && (
        <MapCanvas
          sites={sites}
          bounds={bounds}
          boundaries={boundaries}
          visibleSites={visibleSites}
          token={token}
          locationNote={locationNote}
          boundaryCredit={boundaryCredit}
          initialCamera={visit?.camera}
          selectedSlug={selectedSlug}
          onSiteActivate={onPinActivate}
          onViewportChange={updateViewport}
          onUnavailable={markUnavailable}
        />
      )}
      {unavailable && <p role="status" className="text-sm">The map is unavailable. Browse places in the list below.</p>}
      <p id={locationNote} className="text-sm">
        Pins show approximate neighbourhood locations.
      </p>
      {!showMap && boundaryCredit}
      <h3
        ref={listHeadingRef}
        tabIndex={-1}
        className="font-serif font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-ink lg:sr-only lg:focus:not-sr-only"
      >
        Place list
      </h3>
      <MapUnavailable
        sites={visibleSites}
        query={query}
        onQueryChange={setQuery}
        areaActive={Boolean(activeViewport)}
        mapAvailable={showMap}
        selectedSlug={selectedSlug}
        onSiteActivate={(slug) => activateSite.current?.(slug, 'list')}
        onShowAllPlaces={() => setAreaFilterEnabled(false)}
        onFilterToMapArea={
          !areaFilterEnabled && viewport
            ? () => setAreaFilterEnabled(true)
            : undefined
        }
      />
    </div>
  );
}
