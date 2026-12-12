import type { FormEvent } from "react";
import { useState } from "react";

import type { SiteType } from "@sagas/contracts";

import type { SiteApi, SiteWithBundled } from "../api/siteApi";
import type { MapNode } from "../api/types";
import { siteApi as defaultApi } from "../api/siteApi";
import { SITE_TYPE_OPTIONS } from "./siteTypes";

interface AddPlaceModalProps {
  coordinates: [number, number]; // [lng, lat]
  nearbyNode?: MapNode | null;
  onClose: () => void;
  onCreated: (site: SiteWithBundled) => void;
  api?: SiteApi;
}

export default function AddPlaceModal({
  coordinates,
  nearbyNode,
  onClose,
  onCreated,
  api = defaultApi,
}: AddPlaceModalProps) {
  const [name, setName] = useState("");
  const [type, setType] = useState<SiteType | "">("");
  const [akaInput, setAkaInput] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("Boise");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Place name is required.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    const aka = akaInput
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    try {
      const created = await api.createSite({
        name: name.trim(),
        ...(type ? { type } : {}),
        aka,
        coordinates,
        address: address.trim(),
        city: city.trim() || "Boise",
        coordinatePrecision: "approximate",
      });
      onCreated(created);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create place.");
      setIsSubmitting(false);
    }
  };

  const [lng, lat] = coordinates;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-place-modal-title"
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50 p-4"
    >
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-lg border bg-card p-6 text-card-foreground shadow-lg">
        <h2
          id="add-place-modal-title"
          className="m-0 mb-2 font-serif text-xl font-bold"
        >
          Add a Place
        </h2>
        <p className="mt-0 text-sm text-muted-foreground">
          Pin location:{" "}
          <strong>
            {lng.toFixed(5)}, {lat.toFixed(5)}
          </strong>
        </p>

        {nearbyNode && (
          <div className="mb-4 rounded border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
            <strong>Note:</strong> A place already exists near here:{" "}
            <em>{nearbyNode.name}</em> ({nearbyNode.recordCount} records). If
            this refers to the same location, saving will bundle records into
            that place.
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-4 rounded border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label htmlFor="place-name" className="mb-1 block font-semibold">
              Place Name *
            </label>
            <input
              id="place-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Basque Center"
              className="w-full"
            />
          </div>

          <div className="mb-4">
            <label htmlFor="place-type" className="mb-1 block font-semibold">
              Site Type (optional)
            </label>
            <select
              id="place-type"
              value={type}
              onChange={(e) => setType(e.currentTarget.value as SiteType | "")}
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
            <label htmlFor="place-aka" className="mb-1 block font-semibold">
              Other Names / Nicknames (AKA)
            </label>
            <input
              id="place-aka"
              type="text"
              value={akaInput}
              onChange={(e) => setAkaInput(e.target.value)}
              placeholder="e.g. The Center, Euzkaldunak (comma-separated)"
              className="w-full"
            />
          </div>

          <div className="mb-4">
            <label htmlFor="place-address" className="mb-1 block font-semibold">
              Neighbourhood or Street
            </label>
            <input
              id="place-address"
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g. Basque Block / 601 Grove St"
              className="w-full"
            />
          </div>

          <div className="mb-6">
            <label htmlFor="place-city" className="mb-1 block font-semibold">
              City
            </label>
            <input
              id="place-city"
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full"
            />
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded border bg-secondary px-4 py-2 text-secondary-foreground"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !name.trim()}
              className="rounded border-0 bg-primary px-5 py-2 font-semibold text-primary-foreground disabled:bg-neutral-400 disabled:opacity-100"
            >
              {isSubmitting ? "Saving..." : "Create Place"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
