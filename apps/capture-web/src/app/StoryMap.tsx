import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import { Link, useNavigate } from "react-router";

import type { SiteWithBundled } from "../api/siteApi";
import type { Bounds, MapApi, MapNode } from "../api/types";
import { debounce, nodesToGeoJSON, pinOf } from "../api/geo";
import { mapApi as defaultApi } from "../api/mapApi";
import { createPreviewCache } from "../api/previewCache";
import AddPlaceModal from "./AddPlaceModal";
import { sitePath } from "./format";
import {
  buildPopupContent,
  buildPopupError,
  buildPopupLoading,
  popupModel,
} from "./popupContent";

/** Boise, [longitude, latitude]. Same starting point as LocationMap. */
const CENTER: [number, number] = [-116.20331, 43.61533];
const ZOOM = 13;

/** Used to load the list when there is no map to read bounds from. */
const FALLBACK_BOUNDS: Bounds = {
  west: -116.26,
  south: 43.58,
  east: -116.15,
  north: 43.65,
};

const SOURCE_ID = "story-nodes";
const LAYER_ID = "story-nodes-circles";

type Status = "loading" | "ready" | "error";

interface StoryMapProps {
  /** Where data comes from. Defaults to the app-wide client; tests can pass their own. */
  api?: MapApi;
}

/**
 * The story map: one node per place that has records.
 *
 * Hovering a node shows a popup with up to two of its images. Clicking it opens
 * the place's records page. The list beside the map offers the same journey for
 * keyboard and screen reader users.
 *
 * Nodes are drawn as a GeoJSON circle layer rather than one DOM marker each,
 * so the map stays fast as the number of places grows. They are refetched for
 * the visible area whenever the map stops moving.
 */
export default function StoryMap({ api = defaultApi }: StoryMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const popupRef = useRef<mapboxgl.Popup | null>(null);
  const markerRef = useRef<mapboxgl.Marker | null>(null);
  /** The site whose preview should be showing. Guards against slow, stale responses. */
  const activeRef = useRef<string | null>(null);
  /** Site id pinned open by clicking a map node so the user can click popup buttons. */
  const pinnedRef = useRef<string | null>(null);
  /** Counts requests so only the latest one updates the map. */
  const requestRef = useRef(0);
  const nodesRef = useRef<MapNode[]>([]);

  const [nodes, setNodes] = useState<MapNode[]>([]);
  const [status, setStatus] = useState<Status>("loading");
  /** True when Mapbox could not start, usually because the browser has WebGL turned off. */
  const [mapFailed, setMapFailed] = useState(false);

  // Pin-drop site creation state
  const [isAddingPlace, setIsAddingPlace] = useState(false);
  const isAddingPlaceRef = useRef(false);
  isAddingPlaceRef.current = isAddingPlace;

  const [droppedPin, setDroppedPin] = useState<[number, number] | null>(null);
  const [nearbyNode, setNearbyNode] = useState<MapNode | null>(null);
  const [notification, setNotification] = useState<{
    message: string;
    siteId?: string;
  } | null>(null);

  const navigate = useNavigate();
  const navigateRef = useRef(navigate);
  navigateRef.current = navigate;

  const token = import.meta.env.VITE_MAPBOX_TOKEN;
  const previews = useMemo(
    () => createPreviewCache((siteId) => api.getPreview(siteId)),
    [api],
  );

  /** Fetch nodes for an area and draw them. */
  const loadNodes = useCallback(
    async (bounds: Bounds) => {
      const request = ++requestRef.current;
      setStatus("loading");
      try {
        const found = await api.getNodes(bounds);
        if (request !== requestRef.current) return;
        nodesRef.current = found;
        setNodes(found);
        setStatus("ready");
        const source =
          mapRef.current?.getSource<mapboxgl.GeoJSONSource>(SOURCE_ID);
        source?.setData(nodesToGeoJSON(found));
      } catch {
        if (request !== requestRef.current) return;
        setStatus("error");
      }
    },
    [api],
  );

  /** Show the popup for a node, loading its images if they are not cached. */
  const showPreview = useCallback(
    (node: MapNode) => {
      if (isAddingPlaceRef.current) return;
      activeRef.current = node.siteId;

      const map = mapRef.current;
      const popup = popupRef.current;
      const pin = pinOf(node);
      if (map && popup && pin) {
        popup
          .setLngLat(pin)
          .setDOMContent(buildPopupLoading(node.name))
          .addTo(map);
      }

      previews
        .get(node.siteId)
        .then((preview) => {
          if (activeRef.current !== node.siteId) return;
          const model = popupModel(preview, node.recordCount);
          popupRef.current?.setDOMContent(
            buildPopupContent(model, document, {
              onViewStories: () => {
                void navigateRef.current(sitePath(node.siteId));
              },
              onAddRecord: () => {
                void navigateRef.current(
                  `/records/new?siteId=${encodeURIComponent(node.siteId)}`,
                );
              },
            }),
          );
        })
        .catch(() => {
          if (activeRef.current !== node.siteId) return;
          popupRef.current?.setDOMContent(buildPopupError(node.name));
        });
    },
    [previews],
  );

  const hidePreview = useCallback(() => {
    activeRef.current = null;
    popupRef.current?.remove();
  }, []);

  const clearMarker = useCallback(() => {
    markerRef.current?.remove();
    markerRef.current = null;
    setDroppedPin(null);
    setNearbyNode(null);
  }, []);

  const handlePlaceCreated = (site: SiteWithBundled) => {
    clearMarker();
    setIsAddingPlace(false);
    setNotification({
      message: site.bundled
        ? `Location bundled into existing place "${site.name}".`
        : `Place "${site.name}" created successfully!`,
      siteId: site.id,
    });

    const map = mapRef.current;
    if (map) {
      const b = map.getBounds();
      void loadNodes({
        west: b.getWest(),
        south: b.getSouth(),
        east: b.getEast(),
        north: b.getNorth(),
      });
    }
  };

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.getCanvas().style.cursor = isAddingPlace ? "crosshair" : "";
  }, [isAddingPlace]);

  useEffect(() => {
    if (!containerRef.current || !token) return;

    mapboxgl.accessToken = token;
    let map: mapboxgl.Map;
    try {
      map = new mapboxgl.Map({
        container: containerRef.current,
        style: "mapbox://styles/mapbox/streets-v12",
        center: CENTER,
        zoom: ZOOM,
      });
    } catch {
      // Mapbox throws when WebGL is unavailable, which is common in remote
      // desktops and VMs. Without this the whole page goes blank. Keep the
      // list of places working instead.
      setMapFailed(true);
      void loadNodes(FALLBACK_BOUNDS);
      return;
    }
    mapRef.current = map;
    popupRef.current = new mapboxgl.Popup({
      closeButton: false,
      closeOnClick: false,
      offset: 14,
      maxWidth: "280px",
    });

    const readBounds = (): Bounds => {
      const b = map.getBounds();
      return {
        west: b.getWest(),
        south: b.getSouth(),
        east: b.getEast(),
        north: b.getNorth(),
      };
    };
    const reload = debounce(() => void loadNodes(readBounds()), 250);

    // Mapbox's feature type builds on the global GeoJSON types, which pnpm's
    // strict layout does not expose to this app. Read only the one field needed,
    // and check it is a string before using it.
    const nodeFromEvent = (
      event: mapboxgl.MapMouseEvent,
    ): MapNode | undefined => {
      const feature = event.features?.[0] as
        { properties?: { siteId?: unknown } | null } | undefined;
      const siteId = feature?.properties?.siteId;
      if (typeof siteId !== "string") return undefined;
      return nodesRef.current.find((node) => node.siteId === siteId);
    };

    map.on("load", () => {
      map.addSource(SOURCE_ID, {
        type: "geojson",
        data: nodesToGeoJSON(nodesRef.current),
      });
      map.addLayer({
        id: LAYER_ID,
        type: "circle",
        source: SOURCE_ID,
        paint: {
          // Bigger circles for places with more records, within limits.
          "circle-radius": [
            "interpolate",
            ["linear"],
            ["get", "recordCount"],
            0,
            7,
            1,
            9,
            10,
            18,
          ],
          "circle-color": "#b5462f",
          "circle-opacity": 0.85,
          "circle-stroke-width": 2,
          "circle-stroke-color": "#ffffff",
        },
      });
      void loadNodes(readBounds());
    });

    map.on("moveend", reload);

    map.on("mouseenter", LAYER_ID, (event) => {
      if (isAddingPlaceRef.current) return;
      map.getCanvas().style.cursor = "pointer";
      if (pinnedRef.current) return;
      const node = nodeFromEvent(event);
      if (node) showPreview(node);
    });

    map.on("mouseleave", LAYER_ID, () => {
      if (isAddingPlaceRef.current) return;
      map.getCanvas().style.cursor = "";
      if (!pinnedRef.current) {
        hidePreview();
      }
    });

    // Clicking a pin keeps its popup open with "View stories" and "Add a record" buttons
    map.on("click", LAYER_ID, (event) => {
      if (isAddingPlaceRef.current) return;
      const node = nodeFromEvent(event);
      if (!node) return;
      pinnedRef.current = node.siteId;
      showPreview(node);
    });

    // Clicking empty map space closes any pinned popup, or drops a pin in add-place mode
    map.on("click", (event) => {
      if (!isAddingPlaceRef.current) {
        const hitPin =
          map.queryRenderedFeatures(event.point, { layers: [LAYER_ID] })
            .length > 0;
        if (!hitPin && pinnedRef.current) {
          pinnedRef.current = null;
          hidePreview();
        }
        return;
      }
      const coords: [number, number] = [event.lngLat.lng, event.lngLat.lat];

      if (!markerRef.current) {
        const marker = new mapboxgl.Marker({
          draggable: true,
          color: "#2563eb",
        })
          .setLngLat(coords)
          .addTo(map);

        marker.on("dragend", () => {
          const lngLat = marker.getLngLat();
          const draggedCoords: [number, number] = [lngLat.lng, lngLat.lat];
          setDroppedPin(draggedCoords);
          // Only a place with an exact point can be near the pin. A place shown
          // by its neighbourhood has no point to compare.
          const nearby = nodesRef.current.find(
            (n) =>
              n.coordinates !== undefined &&
              Math.hypot(
                n.coordinates[0] - draggedCoords[0],
                n.coordinates[1] - draggedCoords[1],
              ) < 0.0003,
          );
          setNearbyNode(nearby ?? null);
        });

        markerRef.current = marker;
      } else {
        markerRef.current.setLngLat(coords);
      }

      setDroppedPin(coords);
      const nearby = nodesRef.current.find(
        (n) =>
          n.coordinates !== undefined &&
          Math.hypot(
            n.coordinates[0] - coords[0],
            n.coordinates[1] - coords[1],
          ) < 0.0003,
      );
      setNearbyNode(nearby ?? null);
    });

    return () => {
      reload.cancel();
      popupRef.current?.remove();
      popupRef.current = null;
      markerRef.current?.remove();
      markerRef.current = null;
      mapRef.current = null;
      map.remove();
    };
  }, [token, loadNodes, showPreview, hidePreview]);

  const statusMessage =
    status === "loading"
      ? "Loading places…"
      : status === "error"
        ? "Places could not be loaded. Try moving the map to retry."
        : `${nodes.length} ${nodes.length === 1 ? "place" : "places"} shown.`;

  return (
    <div className="story-map flex w-full flex-1 flex-col">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h2
            id="story-map-heading"
            className="m-0 font-serif text-xl font-bold"
          >
            Where the stories come from.
          </h2>
          <p className="m-0 text-lg text-muted-foreground">
            Hover over a place to preview it, or click a pin to view its stories
            or add a record.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <p
            className="story-map__status m-0 text-sm"
            role="status"
            aria-live="polite"
          >
            {statusMessage}
          </p>

          <button
            type="button"
            onClick={() => {
              if (isAddingPlace) {
                clearMarker();
                setIsAddingPlace(false);
              } else {
                setNotification(null);
                setIsAddingPlace(true);
              }
            }}
            className={
              isAddingPlace
                ? "rounded border-0 bg-destructive px-3.5 py-1.5 text-sm font-semibold text-destructive-foreground"
                : "rounded border-0 bg-primary px-3.5 py-1.5 text-sm font-semibold text-primary-foreground"
            }
          >
            {isAddingPlace ? "Cancel Pin Drop" : "+ Add a Place"}
          </button>
        </div>
      </div>

      {isAddingPlace && (
        <div
          style={{
            backgroundColor: "#eff6ff",
            border: "1px solid #bfdbfe",
            color: "#1e40af",
            padding: "0.5rem 0.75rem",
            borderRadius: "4px",
            marginBottom: "0.75rem",
            fontSize: "0.875rem",
          }}
        >
          📍 Click anywhere on the map to drop a pin for the new place. You can
          drag the marker to adjust.
        </div>
      )}

      {notification && (
        <div
          style={{
            backgroundColor: "#f0fdf4",
            border: "1px solid #bbf7d0",
            color: "#166534",
            padding: "0.6rem 0.85rem",
            borderRadius: "4px",
            marginBottom: "0.75rem",
            fontSize: "0.9rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span>{notification.message}</span>
          {notification.siteId && (
            <Link
              to={sitePath(notification.siteId)}
              style={{
                fontWeight: 600,
                color: "#15803d",
                textDecoration: "underline",
                marginLeft: "1rem",
              }}
            >
              View Place →
            </Link>
          )}
        </div>
      )}

      {!token ? (
        <p>
          Map unavailable: Mapbox token is missing.{" "}
          <Link to="/search">Browse all places on the Search page</Link>.
        </p>
      ) : mapFailed ? (
        <p>
          Map unavailable: this browser could not start the map (WebGL may be
          turned off).{" "}
          <Link to="/search">Browse all places on the Search page</Link>.
        </p>
      ) : (
        <div
          ref={containerRef}
          className="story-map__canvas flex-1"
          role="region"
          aria-label="Map of places with stories."
        />
      )}

      {droppedPin && (
        <AddPlaceModal
          coordinates={droppedPin}
          nearbyNode={nearbyNode}
          onClose={clearMarker}
          onCreated={handlePlaceCreated}
        />
      )}
    </div>
  );
}
