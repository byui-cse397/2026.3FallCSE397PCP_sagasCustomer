import type { SubmitEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";

import type { SiteApi } from "../api/siteApi";
import type { MapApi } from "../api/types";
import type { SearchablePlace } from "./searchFilter";
import { mapApi as defaultMapApi } from "../api/mapApi";
import { siteApi as defaultSiteApi } from "../api/siteApi";
import { recordCountLabel, sitePath } from "./format";
import { mergeSitesWithCounts } from "./searchFilter";

type LoadState =
  | { kind: "loading" }
  | { kind: "ready"; places: SearchablePlace[] }
  | { kind: "error" };

interface SearchPageProps {
  api?: MapApi;
  sitesApi?: SiteApi;
}

/**
 * Browse and search places from capture-api (`GET /sites` and `GET /sites?q=...`).
 * An empty query loads all places; entering a search term queries the API.
 */
export default function SearchPage({
  api = defaultMapApi,
  sitesApi = defaultSiteApi,
}: SearchPageProps) {
  const [params, setParams] = useSearchParams();
  const query = params.get("q") ?? "";
  const [text, setText] = useState(query);
  const [state, setState] = useState<LoadState>({ kind: "loading" });
  const [refreshTick, setRefreshTick] = useState(0);
  const requestRef = useRef(0);
  const silentRefreshRef = useRef(false);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    setText(query);
  }, [query]);

  useEffect(() => {
    const trimmed = text.trim();
    if (trimmed === query.trim()) return;

    const timer = window.setTimeout(() => {
      setParams(trimmed ? { q: trimmed } : {}, { replace: true });
    }, 250);
    return () => window.clearTimeout(timer);
  }, [text, query, setParams]);

  useEffect(() => {
    function triggerSilentRefresh() {
      silentRefreshRef.current = true;
      setRefreshTick((n) => n + 1);
    }

    function handlePageShow(event: PageTransitionEvent) {
      if (event.persisted) triggerSilentRefresh();
    }

    function handleVisibilityChange() {
      if (document.visibilityState === "visible") triggerSilentRefresh();
    }

    window.addEventListener("pageshow", handlePageShow);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      window.removeEventListener("pageshow", handlePageShow);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  useEffect(() => {
    const requestId = ++requestRef.current;
    let cancelled = false;
    const silent = silentRefreshRef.current;
    silentRefreshRef.current = false;

    if (!silent) {
      setState({ kind: "loading" });
    }

    Promise.all([sitesApi.getSites(query), api.getNodes()])
      .then(([sites, nodes]) => {
        if (cancelled || requestId !== requestRef.current) return;
        setState({
          kind: "ready",
          places: mergeSitesWithCounts(sites, nodes),
        });
      })
      .catch(() => {
        if (cancelled || requestId !== requestRef.current) return;
        if (!silent || stateRef.current.kind !== "ready") {
          setState({ kind: "error" });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [api, sitesApi, query, refreshTick]);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = text.trim();
    if (trimmed === query.trim()) {
      setRefreshTick((n) => n + 1);
      return;
    }
    setParams(trimmed ? { q: trimmed } : {});
  }

  function handleClear() {
    setText("");
    setParams({});
  }

  return (
    <main>
      <h1>Browse &amp; search places</h1>
      <form
        onSubmit={handleSubmit}
        role="search"
        className="mb-4 flex flex-wrap items-center gap-2"
      >
        <label htmlFor="search-text" className="font-medium">
          Search
        </label>
        <input
          id="search-text"
          value={text}
          onChange={(event) => setText(event.currentTarget.value)}
          placeholder="Place name or nickname…"
          className="min-w-[14rem] flex-1"
        />
        <button type="submit">Search</button>
        {(text.trim() || query.trim()) && (
          <button
            type="button"
            onClick={handleClear}
            className="bg-secondary text-secondary-foreground"
          >
            Clear
          </button>
        )}
      </form>

      {state.kind === "loading" && <p role="status">Loading places…</p>}

      {state.kind === "error" && (
        <p role="alert">Places could not be loaded. Please try again.</p>
      )}

      {state.kind === "ready" && (
        <>
          <p className="text-sm text-muted-foreground" role="status">
            {query.trim()
              ? `${state.places.length} ${state.places.length === 1 ? "place" : "places"} matching "${query.trim()}".`
              : `${state.places.length} ${state.places.length === 1 ? "place" : "places"}.`}
          </p>

          {state.places.length === 0 ? (
            <p>
              {query.trim()
                ? "No matching places found."
                : "No places have been added yet."}
            </p>
          ) : (
            <ul className="story-list" aria-label="Places and record counts">
              {state.places.map((place) => (
                <li key={place.siteId}>
                  <Link
                    to={sitePath(place.siteId)}
                    className="story-list__link"
                  >
                    <span>
                      <span className="story-list__name font-medium">
                        {place.name}
                      </span>
                      {(place.address ?? place.city) && (
                        <span className="block text-xs text-muted-foreground">
                          {[place.address, place.city]
                            .filter(Boolean)
                            .join(", ")}
                        </span>
                      )}
                    </span>
                    <span className="story-list__count">
                      {recordCountLabel(place.recordCount)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      <p className="mt-6">
        <Link to="/">← Back to the map</Link>
      </p>
    </main>
  );
}
