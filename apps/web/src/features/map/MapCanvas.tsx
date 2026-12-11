"use client";

import mapboxgl from "mapbox-gl";

import type { BoundaryCollection, Bounds } from "@sagas/read-model/discovery";

import "mapbox-gl/dist/mapbox-gl.css";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";

import type { MapCamera } from "./discoveryHistory";
import { isSameTabActivation } from "./discoveryHistory";
import type { MapSearchResult } from "./MapSearch";
import type { SiteListEntry, Viewport } from "./siteDiscovery";
import { MapSearch } from "./MapSearch";
import { siteHref, usableCoordinates } from "./siteDiscovery";
import { integrityTreatments, siteIconClass, siteIllustration } from "./SiteIcon";
import styles from "./SiteIcon.module.css";

function readCamera(map: mapboxgl.Map): MapCamera {
  const { lng, lat } = map.getCenter().wrap();
  return {
    center: [lng, lat],
    zoom: map.getZoom(),
    bearing: map.getBearing(),
    pitch: map.getPitch(),
  };
}

interface MapCanvasProps {
  sites: SiteListEntry[];
  bounds: Bounds;
  boundaries: BoundaryCollection;
  visibleSites: SiteListEntry[];
  token: string;
  locationNote: string;
  boundaryCredit: ReactNode;
  initialCamera?: MapCamera;
  selectedSlug?: string;
  onSiteActivate: (slug: string) => void;
  onViewportChange: (viewport: Viewport, camera: MapCamera) => void;
  onUnavailable: () => void;
}

export function MapCanvas({
  sites,
  bounds,
  boundaries,
  visibleSites,
  token,
  locationNote,
  boundaryCredit,
  initialCamera,
  selectedSlug,
  onSiteActivate,
  onViewportChange,
  onUnavailable,
}: MapCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map>(null);
  const searchMarkerRef = useRef<mapboxgl.Marker>(null);
  const cameraBeforeSearch = useRef<MapCamera>(null);
  const markersRef = useRef(new Map<string, mapboxgl.Marker>());

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const ink = getComputedStyle(container).getPropertyValue("--map-ink").trim();

    const pinBounds = new mapboxgl.LngLatBounds();
    for (const { site } of sites) {
      const coordinates = usableCoordinates(site);
      if (coordinates) pinBounds.extend(coordinates);
    }

    let map: mapboxgl.Map;
    try {
      map = new mapboxgl.Map({
        accessToken: token,
        container,
        style: "mapbox://styles/mapbox/light-v11",
        ...(initialCamera ?? {
          bounds: pinBounds.isEmpty() ? bounds : pinBounds,
          fitBoundsOptions: { padding: 48, maxZoom: 14 },
        }),
        maxBounds: bounds,
        minZoom: 8,
        cooperativeGestures: true,
      });
    } catch {
      onUnavailable();
      return;
    }
    mapRef.current = map;

    function reportViewport() {
      const visible = map.getBounds();
      if (visible) {
        onViewportChange(
          {
            west: visible.getWest(),
            east: visible.getEast(),
            south: visible.getSouth(),
            north: visible.getNorth(),
          },
          cameraBeforeSearch.current ?? readCamera(map),
        );
      }
    }

    let loaded = false;
    // The initial fit leaves the full list visible. A saved camera restores
    // the area using the map's bounds once its container and style are ready.
    map.on('moveend', () => {
      if (loaded || !initialCamera) reportViewport();
    });
    map.once('load', () => {
      loaded = true;
      if (initialCamera) reportViewport();
    });
    map.on("style.load", () => {
      if (map.getSource("neighbourhoods")) return;
      map.addSource("neighbourhoods", { type: "geojson", data: boundaries });
      const firstLabel = map
        .getStyle()
        .layers.find(({ type }) => type === "symbol")?.id;
      map.addLayer(
        {
          id: "neighbourhood-fills",
          source: "neighbourhoods",
          type: "fill",
          paint: { "fill-color": ink, "fill-opacity": 0.07 },
        },
        firstLabel,
      );
      map.addLayer(
        {
          id: "neighbourhood-outlines",
          source: "neighbourhoods",
          type: "line",
          paint: { "line-color": ink, "line-opacity": 0.7, "line-width": 1.5 },
        },
        firstLabel,
      );
    });
    map.on("error", () => {
      if (!loaded && !map.isStyleLoaded()) onUnavailable();
    });
    function clearRestoredSearch(event: PageTransitionEvent) {
      const camera = cameraBeforeSearch.current;
      if (!event.persisted || !camera) return;
      searchMarkerRef.current?.remove();
      searchMarkerRef.current = null;
      cameraBeforeSearch.current = null;
      map.jumpTo(camera);
    }
    window.addEventListener("pageshow", clearRestoredSearch);

    const markers = markersRef.current;
    for (const { site, integrityLabel } of sites) {
      const coordinates = usableCoordinates(site);
      if (!coordinates) continue;

      const element = document.createElement("a");
      element.href = siteHref(site);
      element.setAttribute("aria-describedby", locationNote);
      element.rel = 'noopener';
      element.dataset.siteSlug = site.slug;
      element.dataset.siteSource = 'pin';
      element.addEventListener('click', (event) => {
        if (isSameTabActivation(event)) onSiteActivate(site.slug);
      });
      const description = [site.name, site.neighbourhood?.name, integrityLabel]
        .filter(Boolean)
        .join(", ");
      element.title = description;
      element.setAttribute(
        "aria-label",
        `View ${description}`,
      );
      element.className = siteIconClass(integrityLabel);
      element.dataset.illustration = siteIllustration(site.slug);
      const treatment = integrityTreatments[integrityLabel];
      if (treatment) element.dataset.integritySymbol = treatment.symbol;

      const marker = new mapboxgl.Marker({ element, anchor: "bottom" })
        .setLngLat(coordinates)
        .addTo(map);
      // Mapbox assigns an image role to custom markers without a role.
      element.removeAttribute('role');
      markers.set(site.id, marker);
    }

    return () => {
      window.removeEventListener("pageshow", clearRestoredSearch);
      searchMarkerRef.current?.remove();
      searchMarkerRef.current = null;
      cameraBeforeSearch.current = null;
      mapRef.current = null;
      for (const marker of markers.values()) marker.remove();
      markers.clear();
      map.remove();
      container.replaceChildren();
    };
  }, [
    sites,
    bounds,
    boundaries,
    locationNote,
    token,
    initialCamera,
    onSiteActivate,
    onViewportChange,
    onUnavailable,
  ]);

  useEffect(() => {
    const visibleIds = new Set(visibleSites.map(({ site }) => site.id));
    for (const [id, marker] of markersRef.current) {
      const element = marker.getElement();
      element.hidden = !visibleIds.has(id);
      if (element.dataset.siteSlug === selectedSlug) {
        element.setAttribute('aria-current', 'true');
      } else {
        element.removeAttribute('aria-current');
      }
    }
  }, [sites, token, initialCamera, selectedSlug, visibleSites]);

  function showSearchResult({ label, coordinates }: MapSearchResult) {
    const map = mapRef.current;
    if (!map) return;

    // Search Box is temporary. Keep the last camera that did not use a result.
    cameraBeforeSearch.current ??= readCamera(map);
    searchMarkerRef.current?.remove();
    const element = document.createElement("span");
    element.className = styles.searchMarker ?? "";
    element.setAttribute("role", "img");
    element.setAttribute("aria-label", `Map search result: ${label}`);
    const marker = new mapboxgl.Marker({ element })
      .setLngLat(coordinates)
      .addTo(map);
    searchMarkerRef.current = marker;
    map.jumpTo({ center: coordinates, zoom: 15 });
  }

  return (
    <div className="space-y-2">
      <MapSearch key={token} token={token} bounds={bounds} onSelect={showSearchResult} />
      <figure className="overflow-hidden rounded border border-brand-ink bg-brand-paper">
        <div
          ref={containerRef}
          aria-label="Map showing places"
          aria-describedby={locationNote}
          className={`h-[clamp(11rem,45dvh,20rem)] w-full lg:h-80 ${styles.canvas}`}
        />
        <figcaption className="border-t border-brand-ink/25 px-3 py-2">
          {boundaryCredit}
        </figcaption>
      </figure>
    </div>
  );
}
