import type { SubmitEvent } from "react";
import { useEffect, useState } from "react";
import { Link } from "react-router";

import { CURRENT_TERMS_VERSION } from "../api/guestApi";
import { useGuestAuth } from "./GuestAuthContext";

/**
 * Optional guest profile editor (`/profile`).
 * Guests start with an automatic `"anonymous"` account and can optionally
 * customize their display name, institution, or terms acknowledgment here.
 */
export default function ProfilePage() {
  const { status, guest, profileCompleted, error, updateProfile } =
    useGuestAuth();

  const [displayName, setDisplayName] = useState(
    guest?.displayName ?? "anonymous",
  );
  const [institution, setInstitution] = useState(guest?.institution ?? "");
  const [acceptedTerms, setAcceptedTerms] = useState(
    Boolean(guest?.termsAcceptedVersion),
  );
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!guest) return;
    setDisplayName(guest.displayName);
    setInstitution(guest.institution ?? "");
    setAcceptedTerms(Boolean(guest.termsAcceptedVersion));
  }, [guest]);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setSaveError("");
    setSaved(false);

    try {
      const trimmedName = displayName.trim();
      await updateProfile({
        displayName: trimmedName || "anonymous",
        ...(institution.trim() ? { institution: institution.trim() } : {}),
        ...(acceptedTerms
          ? { termsAcceptedVersion: CURRENT_TERMS_VERSION }
          : {}),
      });
      setSaved(true);
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : "Could not save guest profile.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main>
      <h1>Guest profile</h1>

      {status === "checking" && (
        <p role="status">Loading your guest profile…</p>
      )}

      {status === "error" && (
        <p role="alert">
          {error ?? "Could not start your guest profile. Please reload."}
        </p>
      )}

      {status === "authenticated" && guest && (
        <section className="guest-onboarding">
          <p>
            Every visitor starts with an <strong>anonymous</strong> guest
            account so you can contribute right away. Changing your display name
            is optional—you can personalize it here or keep{" "}
            <strong>anonymous</strong>.
          </p>
          <p className="guest-onboarding__meta">
            Profile ID: <code>{guest.id}</code>
            {profileCompleted ? " · Saved" : " · Unmodified"}
          </p>

          {saved && (
            <div className="record-success" role="status">
              Profile updated as <strong>{guest.displayName}</strong>.
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <p>
              <label
                htmlFor="profile-display-name"
                className="mb-1 block font-semibold"
              >
                Display name (optional)
              </label>
              <input
                id="profile-display-name"
                value={displayName}
                onChange={(event) => setDisplayName(event.currentTarget.value)}
                placeholder="anonymous"
                className="w-full"
              />
            </p>

            <p>
              <label
                htmlFor="profile-institution"
                className="mb-1 block font-semibold"
              >
                Affiliation or institution (optional)
              </label>
              <input
                id="profile-institution"
                value={institution}
                onChange={(event) => setInstitution(event.currentTarget.value)}
                placeholder="e.g. County Historical Society"
                className="w-full"
              />
            </p>

            <p>
              <label htmlFor="profile-terms">
                <input
                  id="profile-terms"
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(event) =>
                    setAcceptedTerms(event.currentTarget.checked)
                  }
                />{" "}
                I agree to the provisional contributor terms (
                <code>{CURRENT_TERMS_VERSION}</code>).
              </label>
            </p>

            {saveError && <p role="alert">{saveError}</p>}

            <div className="guest-onboarding__actions">
              <button
                type="submit"
                disabled={saving}
                className="rounded border-0 bg-primary px-4 py-2 font-semibold text-primary-foreground"
              >
                {saving ? "Saving…" : "Save profile"}
              </button>
              <Link to="/" className="self-center text-sm">
                ← Back to the map
              </Link>
            </div>
          </form>
        </section>
      )}
    </main>
  );
}
