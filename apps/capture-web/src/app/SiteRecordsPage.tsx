import type { SubmitEvent } from "react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";

import type { Site, SiteType } from "@sagas/contracts";

import type { SiteApi } from "../api/siteApi";
import type { MapApi, SiteRecords } from "../api/types";
import { audioApi } from "../api/audioApi";
import { mapApi as defaultApi } from "../api/mapApi";
import { siteApi as defaultSiteApi } from "../api/siteApi";
import AudioPlayer from "../features/audio/AudioPlayer";
import { formatDate, recordCountLabel } from "./format";
import { SITE_TYPE_OPTIONS, siteTypeLabel } from "./siteTypes";

type State =
  | { kind: "loading" }
  | { kind: "ready"; site: SiteRecords }
  | { kind: "not-found" }
  | { kind: "error" };

interface SiteRecordsPageProps {
  api?: MapApi;
  sitesApi?: SiteApi;
}

/**
 * Everything recorded at one place, plus an edit form to update the place's details
 * (including its optional `siteType`).
 */
export default function SiteRecordsPage({
  api = defaultApi,
  sitesApi = defaultSiteApi,
}: SiteRecordsPageProps) {
  const { siteId = "" } = useParams();
  const [state, setState] = useState<State>({ kind: "loading" });
  const [siteDetails, setSiteDetails] = useState<Site | null>(null);

  // Edit place form state
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editType, setEditType] = useState<SiteType | "">("");
  const [editAka, setEditAka] = useState("");
  const [editAddress, setEditAddress] = useState("");
  const [editCity, setEditCity] = useState("Boise");
  const [editPrecision, setEditPrecision] = useState<
    "approximate" | "surveyed"
  >("approximate");
  const [savingSite, setSavingSite] = useState(false);
  const [updateError, setUpdateError] = useState("");
  const [updatedNotice, setUpdatedNotice] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setState({ kind: "loading" });
    setEditing(false);
    setUpdatedNotice(false);
    setUpdateError("");

    Promise.all([
      api.getSiteRecords(siteId),
      sitesApi.getSite(siteId).catch(() => null),
    ])
      .then(([records, details]) => {
        if (cancelled) return;
        setSiteDetails(details);
        setState(
          records ? { kind: "ready", site: records } : { kind: "not-found" },
        );
      })
      .catch(() => {
        if (!cancelled) setState({ kind: "error" });
      });

    return () => {
      cancelled = true;
    };
  }, [api, sitesApi, siteId]);

  function openEditForm() {
    if (state.kind !== "ready") return;
    setEditName(siteDetails?.name ?? state.site.name);
    setEditType(siteDetails?.type ?? "");
    setEditAka(siteDetails?.aka.join(", ") ?? "");
    setEditAddress(siteDetails?.address ?? state.site.address ?? "");
    setEditCity(siteDetails?.city ?? "Boise");
    setEditPrecision(siteDetails?.coordinatePrecision ?? "approximate");
    setUpdateError("");
    setUpdatedNotice(false);
    setEditing(true);
  }

  async function handleUpdateSite(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state.kind !== "ready") return;
    if (!editName.trim()) {
      setUpdateError("Place name is required.");
      return;
    }

    setSavingSite(true);
    setUpdateError("");

    const aka = editAka
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    try {
      const updated = await sitesApi.updateSite(state.site.siteId, {
        name: editName.trim(),
        ...(editType ? { type: editType } : {}),
        aka,
        address: editAddress.trim(),
        city: editCity.trim() || "Boise",
        coordinatePrecision: editPrecision,
      });
      setSiteDetails(updated);
      setState({
        kind: "ready",
        site: {
          ...state.site,
          name: updated.name,
          address: updated.address,
        },
      });
      setEditing(false);
      setUpdatedNotice(true);
    } catch (err) {
      setUpdateError(
        err instanceof Error ? err.message : "Failed to update place.",
      );
    } finally {
      setSavingSite(false);
    }
  }

  return (
    <main className="site-page">
      <p>
        <Link to="/">← Back to the map</Link>
      </p>

      {state.kind === "loading" && <p role="status">Loading stories…</p>}

      {state.kind === "not-found" && (
        <>
          <h1>Place not found</h1>
          <p>There is no place with this address on the map.</p>
        </>
      )}

      {state.kind === "error" && (
        <>
          <h1>Something went wrong</h1>
          <p role="alert">
            The stories for this place could not be loaded. Please try again.
          </p>
        </>
      )}

      {state.kind === "ready" && (
        <>
          <h1>{state.site.name}</h1>
          <p className="site-page__meta">
            {siteDetails?.type ? `${siteTypeLabel(siteDetails.type)} · ` : ""}
            {state.site.address ? `${state.site.address} · ` : ""}
            {recordCountLabel(state.site.records.length)}
          </p>

          <div className="mb-4 flex flex-wrap items-center gap-3">
            <Link
              to={`/records/new?siteId=${encodeURIComponent(state.site.siteId)}`}
            >
              + Add a record to this place
            </Link>
            {!editing && (
              <button
                type="button"
                onClick={openEditForm}
                className="rounded border bg-secondary px-3 py-1 text-sm font-medium text-secondary-foreground hover:bg-muted"
              >
                Edit place
              </button>
            )}
          </div>

          {updatedNotice && (
            <div className="record-success" role="status">
              Place details updated.
            </div>
          )}

          {editing && (
            <section
              className="guest-onboarding"
              aria-labelledby="edit-place-heading"
            >
              <h2 id="edit-place-heading" className="mt-0 font-serif text-lg">
                Update place details
              </h2>

              {updateError && (
                <div
                  role="alert"
                  className="mb-4 rounded border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive"
                >
                  {updateError}
                </div>
              )}

              <form onSubmit={handleUpdateSite}>
                <div className="mb-4">
                  <label
                    htmlFor="edit-site-name"
                    className="mb-1 block font-semibold"
                  >
                    Place Name *
                  </label>
                  <input
                    id="edit-site-name"
                    type="text"
                    required
                    value={editName}
                    onChange={(event) => setEditName(event.currentTarget.value)}
                    className="w-full"
                  />
                </div>

                <div className="mb-4">
                  <label
                    htmlFor="edit-site-type"
                    className="mb-1 block font-semibold"
                  >
                    Site Type (optional)
                  </label>
                  <select
                    id="edit-site-type"
                    value={editType}
                    onChange={(event) =>
                      setEditType(event.currentTarget.value as SiteType | "")
                    }
                    className="w-full"
                  >
                    <option value="">Not specified</option>
                    {SITE_TYPE_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-4">
                  <label
                    htmlFor="edit-site-aka"
                    className="mb-1 block font-semibold"
                  >
                    Other Names / Nicknames (AKA)
                  </label>
                  <input
                    id="edit-site-aka"
                    type="text"
                    value={editAka}
                    onChange={(event) => setEditAka(event.currentTarget.value)}
                    placeholder="e.g. The Center, Euzkaldunak (comma-separated)"
                    className="w-full"
                  />
                </div>

                <div className="mb-4">
                  <label
                    htmlFor="edit-site-address"
                    className="mb-1 block font-semibold"
                  >
                    Neighbourhood or Street
                  </label>
                  <input
                    id="edit-site-address"
                    type="text"
                    value={editAddress}
                    onChange={(event) =>
                      setEditAddress(event.currentTarget.value)
                    }
                    className="w-full"
                  />
                </div>

                <div className="mb-4">
                  <label
                    htmlFor="edit-site-city"
                    className="mb-1 block font-semibold"
                  >
                    City
                  </label>
                  <input
                    id="edit-site-city"
                    type="text"
                    value={editCity}
                    onChange={(event) => setEditCity(event.currentTarget.value)}
                    className="w-full"
                  />
                </div>

                <div className="mb-6">
                  <label
                    htmlFor="edit-site-precision"
                    className="mb-1 block font-semibold"
                  >
                    Coordinate precision
                  </label>
                  <select
                    id="edit-site-precision"
                    value={editPrecision}
                    onChange={(event) =>
                      setEditPrecision(
                        event.currentTarget.value as "approximate" | "surveyed",
                      )
                    }
                    className="w-full"
                  >
                    <option value="approximate">Approximate</option>
                    <option value="surveyed">Surveyed</option>
                  </select>
                </div>

                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setEditing(false)}
                    disabled={savingSite}
                    className="rounded border bg-secondary px-4 py-2 text-secondary-foreground"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingSite || !editName.trim()}
                    className="rounded border-0 bg-primary px-5 py-2 font-semibold text-primary-foreground disabled:bg-neutral-400 disabled:opacity-100"
                  >
                    {savingSite ? "Saving…" : "Save changes"}
                  </button>
                </div>
              </form>
            </section>
          )}

          {state.site.records.length === 0 ? (
            <p>No stories have been shared about this place yet.</p>
          ) : (
            <ol className="site-records">
              {state.site.records.map((record) => {
                const captured = formatDate(record.capturedAt);
                const shared = formatDate(record.createdAt);
                return (
                  <li key={record.id} className="site-record">
                    <article>
                      {record.text && (
                        // `lang` lets screen readers pronounce text that is not in English.
                        <p className="site-record__text" lang={record.language}>
                          {record.text}
                        </p>
                      )}
                      {record.note && (
                        <p className="site-record__note">{record.note}</p>
                      )}

                      {/* Part of Browser Audio Record #9. */}
                      {record.audio?.map((audio) => (
                        <AudioPlayer
                          key={audio.id}
                          src={audioApi.audioFileUrl(audio.id)}
                          title={audio.originalFilename ?? "Recording"}
                          {...(audio.durationSeconds === undefined
                            ? {}
                            : { durationSeconds: audio.durationSeconds })}
                        />
                      ))}

                      {record.images.length > 0 && (
                        <div className="site-record__images">
                          {record.images.map((image) => (
                            <img
                              key={image.id}
                              src={image.url}
                              alt={image.alt}
                              width={240}
                              height={180}
                            />
                          ))}
                        </div>
                      )}

                      <p className="site-record__dates">
                        {captured && <>From {captured}. </>}
                        {shared && <>Shared {shared}.</>}
                      </p>
                    </article>
                  </li>
                );
              })}
            </ol>
          )}
        </>
      )}
    </main>
  );
}
