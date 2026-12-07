import { useState } from "react";
import type { SiteApi, SiteWithBundled } from "../api/siteApi";
import { siteApi as defaultApi } from "../api/siteApi";
import type { MapNode } from "../api/types";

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
  const [akaInput, setAkaInput] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("Boise");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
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
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
        padding: "1rem",
      }}
    >
      <div
        style={{
          backgroundColor: "#ffffff",
          borderRadius: "8px",
          padding: "1.5rem",
          maxWidth: "480px",
          width: "100%",
          boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
          maxHeight: "90vh",
          overflowY: "auto",
        }}
      >
        <h2 id="add-place-modal-title" style={{ marginTop: 0, marginBottom: "0.5rem" }}>
          Add a Place
        </h2>
        <p style={{ color: "#555", fontSize: "0.9rem", marginTop: 0 }}>
          Pin location: <strong>{lng.toFixed(5)}, {lat.toFixed(5)}</strong>
        </p>

        {nearbyNode && (
          <div
            style={{
              backgroundColor: "#fef9c3",
              border: "1px solid #fde047",
              color: "#854d0e",
              padding: "0.75rem",
              borderRadius: "4px",
              marginBottom: "1rem",
              fontSize: "0.875rem",
            }}
          >
            <strong>Note:</strong> A place already exists near here:{" "}
            <em>{nearbyNode.name}</em> ({nearbyNode.recordCount} records). If this
            refers to the same location, saving will bundle records into that place.
          </div>
        )}

        {error && (
          <div
            role="alert"
            style={{
              backgroundColor: "#fee2e2",
              border: "1px solid #fca5a5",
              color: "#991b1b",
              padding: "0.75rem",
              borderRadius: "4px",
              marginBottom: "1rem",
              fontSize: "0.875rem",
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: "1rem" }}>
            <label
              htmlFor="place-name"
              style={{ display: "block", fontWeight: 600, marginBottom: "0.25rem" }}
            >
              Place Name *
            </label>
            <input
              id="place-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Basque Center"
              style={{
                width: "100%",
                padding: "0.5rem",
                borderRadius: "4px",
                border: "1px solid #ccc",
                boxSizing: "border-box",
              }}
            />
          </div>

          <div style={{ marginBottom: "1rem" }}>
            <label
              htmlFor="place-aka"
              style={{ display: "block", fontWeight: 600, marginBottom: "0.25rem" }}
            >
              Other Names / Nicknames (AKA)
            </label>
            <input
              id="place-aka"
              type="text"
              value={akaInput}
              onChange={(e) => setAkaInput(e.target.value)}
              placeholder="e.g. The Center, Euzkaldunak (comma-separated)"
              style={{
                width: "100%",
                padding: "0.5rem",
                borderRadius: "4px",
                border: "1px solid #ccc",
                boxSizing: "border-box",
              }}
            />
          </div>

          <div style={{ marginBottom: "1rem" }}>
            <label
              htmlFor="place-address"
              style={{ display: "block", fontWeight: 600, marginBottom: "0.25rem" }}
            >
              Neighbourhood or Street
            </label>
            <input
              id="place-address"
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g. Basque Block / 601 Grove St"
              style={{
                width: "100%",
                padding: "0.5rem",
                borderRadius: "4px",
                border: "1px solid #ccc",
                boxSizing: "border-box",
              }}
            />
          </div>

          <div style={{ marginBottom: "1.5rem" }}>
            <label
              htmlFor="place-city"
              style={{ display: "block", fontWeight: 600, marginBottom: "0.25rem" }}
            >
              City
            </label>
            <input
              id="place-city"
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              style={{
                width: "100%",
                padding: "0.5rem",
                borderRadius: "4px",
                border: "1px solid #ccc",
                boxSizing: "border-box",
              }}
            />
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem" }}>
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              style={{
                padding: "0.5rem 1rem",
                borderRadius: "4px",
                border: "1px solid #ccc",
                backgroundColor: "#f3f4f6",
                cursor: isSubmitting ? "not-allowed" : "pointer",
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !name.trim()}
              style={{
                padding: "0.5rem 1.25rem",
                borderRadius: "4px",
                border: "none",
                backgroundColor: isSubmitting || !name.trim() ? "#9ca3af" : "#2563eb",
                color: "#ffffff",
                fontWeight: 600,
                cursor: isSubmitting || !name.trim() ? "not-allowed" : "pointer",
              }}
            >
              {isSubmitting ? "Saving..." : "Create Place"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
