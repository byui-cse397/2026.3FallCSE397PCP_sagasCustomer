import type { SubmitEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";

import type { LanguageCode, RecordChoices, Site } from "@sagas/contracts";

import { CURRENT_TERMS_VERSION } from "../api/guestApi";
import { recordApi } from "../api/recordApi";
import { siteApi } from "../api/siteApi";
import { useGuestAuth } from "./GuestAuthContext";

/**
 * Written record submission page (`/records/new?siteId=<id>`).
 *
 * Reached from the "Add a record" button inside a map pin popup (or site page).
 * Non-logged-in visitors automatically begin guest profile creation when
 * starting a record. Authenticated guests submit their written record directly
 * to `POST /api/records/submit`.
 */
export default function CreateRecordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const siteId = searchParams.get("siteId")?.trim() ?? "";

  const {
    status,
    guest,
    error: authError,
    startOnboarding,
    completeOnboarding,
    abandonPendingAccount,
  } = useGuestAuth();

  // Onboarding state
  const startingRef = useRef(false);
  const [initError, setInitError] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [institution, setInstitution] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [onboardingSaving, setOnboardingSaving] = useState(false);
  const [onboardingError, setOnboardingError] = useState("");

  // Selected site details (loaded from ?siteId= parameter)
  const [site, setSite] = useState<Site | null>(null);
  const [siteLoading, setSiteLoading] = useState(Boolean(siteId));
  const [siteError, setSiteError] = useState("");

  // Written record form state
  const [text, setText] = useState("");
  const [note, setNote] = useState("");
  const [language, setLanguage] = useState<LanguageCode>("en");
  const [capturedAt, setCapturedAt] = useState("");
  const [studentAccess, setStudentAccess] = useState(true);
  const [publicVisibility, setPublicVisibility] =
    useState<RecordChoices["public"]>("yes");
  const [locationChoice, setLocationChoice] =
    useState<RecordChoices["location"]>("remove");
  const [mentionsPeople, setMentionsPeople] =
    useState<RecordChoices["mentionsPeople"]>("not_sure");
  const [submitting, setSubmitting] = useState(false);
  const [recordError, setRecordError] = useState("");
  const [submittedRecordId, setSubmittedRecordId] = useState<string | null>(
    null,
  );

  useEffect(() => {
    if (status !== "anonymous" || startingRef.current) return;
    startingRef.current = true;
    setInitError("");
    startOnboarding().catch((err: unknown) => {
      startingRef.current = false;
      setInitError(
        err instanceof Error
          ? err.message
          : "Could not start guest account creation.",
      );
    });
  }, [status, startOnboarding]);

  useEffect(() => {
    if (!siteId) {
      setSite(null);
      setSiteLoading(false);
      return;
    }
    let cancelled = false;
    setSiteLoading(true);
    siteApi
      .getSite(siteId)
      .then((found) => {
        if (cancelled) return;
        setSite(found);
        setSiteError(found ? "" : "The selected place could not be found.");
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setSiteError(
          err instanceof Error ? err.message : "Could not load place details.",
        );
      })
      .finally(() => {
        if (!cancelled) setSiteLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [siteId]);

  async function handleRetryStart() {
    startingRef.current = true;
    setInitError("");
    try {
      await startOnboarding();
    } catch (err) {
      startingRef.current = false;
      setInitError(
        err instanceof Error
          ? err.message
          : "Could not start guest account creation.",
      );
    }
  }

  async function handleOnboardingSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!displayName.trim()) {
      setOnboardingError("Please enter a display name.");
      return;
    }
    if (!acceptedTerms) {
      setOnboardingError(
        `Please accept the provisional terms (${CURRENT_TERMS_VERSION}) before continuing.`,
      );
      return;
    }

    setOnboardingSaving(true);
    setOnboardingError("");
    try {
      await completeOnboarding({
        displayName: displayName.trim(),
        ...(institution.trim() ? { institution: institution.trim() } : {}),
        termsAcceptedVersion: CURRENT_TERMS_VERSION,
      });
    } catch (err) {
      setOnboardingError(
        err instanceof Error
          ? err.message
          : "Could not finish creating your guest profile.",
      );
    } finally {
      setOnboardingSaving(false);
    }
  }

  async function handleCancelOnboarding() {
    await abandonPendingAccount();
    void navigate("/");
  }

  async function handleRecordSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!guest || !siteId) return;
    if (!text.trim()) {
      setRecordError("Please write your story or record text.");
      return;
    }

    setSubmitting(true);
    setRecordError("");
    try {
      const created = await recordApi.submitWrittenRecord({
        siteId,
        contributorId: guest.id,
        text,
        note,
        language,
        capturedAt,
        choices: {
          rightToShare: true,
          studentAccess,
          public: publicVisibility,
          location: locationChoice,
          mentionsPeople,
        },
        termsVersion: guest.termsAcceptedVersion ?? CURRENT_TERMS_VERSION,
      });
      setSubmittedRecordId(created.id);
      setText("");
      setNote("");
      setCapturedAt("");
    } catch (err) {
      setRecordError(
        err instanceof Error ? err.message : "Could not save the record.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main>
      <h1>Contribute a written record</h1>

      {status === "checking" && (
        <p role="status">Checking your browser session…</p>
      )}

      {status === "anonymous" && !initError && (
        <p role="status">Starting a new guest profile…</p>
      )}

      {status === "anonymous" && initError && (
        <section className="guest-onboarding" aria-label="Account error">
          <p role="alert">Could not start guest profile: {initError}</p>
          <button type="button" onClick={() => void handleRetryStart()}>
            Try again
          </button>
        </section>
      )}

      {authError && status !== "authenticated" && (
        <p role="alert">{authError}</p>
      )}

      {status === "pending" && guest && (
        <section
          className="guest-onboarding"
          aria-labelledby="guest-onboarding-heading"
        >
          <h2 id="guest-onboarding-heading">Finish your guest profile</h2>
          <p>
            Before adding a record, tell us what name to attribute your
            contributions under. Your browser keeps your login token so you stay
            signed in automatically. Unfinished guest profiles are removed after
            24 hours.
          </p>
          <p className="guest-onboarding__meta">
            Profile ID: <code>{guest.id}</code>
          </p>

          <form onSubmit={handleOnboardingSubmit}>
            <p>
              <label htmlFor="guest-display-name">Display name *</label>
              <br />
              <input
                id="guest-display-name"
                value={displayName}
                onChange={(event) => setDisplayName(event.currentTarget.value)}
                placeholder="e.g. Maite Echeverria"
              />
            </p>
            <p>
              <label htmlFor="guest-institution">
                Affiliation or institution (optional)
              </label>
              <br />
              <input
                id="guest-institution"
                value={institution}
                onChange={(event) => setInstitution(event.currentTarget.value)}
                placeholder="e.g. County Historical Society"
              />
            </p>
            <p>
              <label htmlFor="guest-terms">
                <input
                  id="guest-terms"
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
            <div className="guest-onboarding__actions">
              <button type="submit" disabled={onboardingSaving}>
                {onboardingSaving
                  ? "Saving profile…"
                  : "Finish profile & continue"}
              </button>
              <button
                type="button"
                disabled={onboardingSaving}
                onClick={() => void handleCancelOnboarding()}
              >
                Cancel
              </button>
            </div>
            {onboardingError && <p role="alert">{onboardingError}</p>}
          </form>
        </section>
      )}

      {status === "authenticated" && guest && (
        <>
          <p className="guest-banner">
            Contributing as <strong>{guest.displayName}</strong>
            {guest.institution ? ` (${guest.institution})` : ""}
          </p>

          {!siteId ? (
            <section className="guest-onboarding">
              <p>
                No place selected. Click a pin on the map and press{" "}
                <strong>Add a record</strong> in its popup to attach a record to
                that place.
              </p>
              <p>
                <Link to="/">Go to the map</Link>
              </p>
            </section>
          ) : siteLoading ? (
            <p role="status">Loading selected place…</p>
          ) : siteError || !site ? (
            <p role="alert">{siteError || "Place not found."}</p>
          ) : (
            <>
              <p className="site-page__meta">
                Adding record to <strong>{site.name}</strong> ({site.city})
              </p>

              {submittedRecordId && (
                <div className="record-success" role="status">
                  <p>
                    Record saved (<code>{submittedRecordId}</code>).{" "}
                    <Link to={`/sites/${site.id}`}>View place records →</Link>
                  </p>
                </div>
              )}

              <form className="record-form" onSubmit={handleRecordSubmit}>
                <p>
                  <label htmlFor="record-text">Written story or text *</label>
                  <br />
                  <textarea
                    id="record-text"
                    rows={6}
                    value={text}
                    onChange={(event) => setText(event.currentTarget.value)}
                    placeholder="Write what you remember or know about this place…"
                  />
                </p>

                <p>
                  <label htmlFor="record-note">Context note (optional)</label>
                  <br />
                  <input
                    id="record-note"
                    value={note}
                    onChange={(event) => setNote(event.currentTarget.value)}
                    placeholder="e.g. Written from family letters"
                  />
                </p>

                <p>
                  <label htmlFor="record-language">Language</label>
                  <br />
                  <select
                    id="record-language"
                    value={language}
                    onChange={(event) =>
                      setLanguage(event.currentTarget.value as LanguageCode)
                    }
                  >
                    <option value="en">English (en)</option>
                    <option value="eu">Euskara / Basque (eu)</option>
                    <option value="es">Spanish (es)</option>
                    <option value="fr">French (fr)</option>
                  </select>
                </p>

                <p>
                  <label htmlFor="record-captured-at">
                    Date of event or document (optional)
                  </label>
                  <br />
                  <input
                    id="record-captured-at"
                    type="date"
                    value={capturedAt}
                    onChange={(event) =>
                      setCapturedAt(event.currentTarget.value)
                    }
                  />
                </p>

                <fieldset className="record-choices">
                  <legend>Sharing choices</legend>
                  <p>
                    <label htmlFor="choice-public">Public visibility</label>{" "}
                    <select
                      id="choice-public"
                      value={publicVisibility}
                      onChange={(event) =>
                        setPublicVisibility(
                          event.currentTarget.value as RecordChoices["public"],
                        )
                      }
                    >
                      <option value="yes">Public now</option>
                      <option value="later">Ask me later</option>
                      <option value="no">Keep private</option>
                    </select>
                  </p>
                  <p>
                    <label htmlFor="choice-location">Location detail</label>{" "}
                    <select
                      id="choice-location"
                      value={locationChoice}
                      onChange={(event) =>
                        setLocationChoice(
                          event.currentTarget
                            .value as RecordChoices["location"],
                        )
                      }
                    >
                      <option value="remove">Remove exact location</option>
                      <option value="distance_only">Show distance only</option>
                      <option value="keep">Keep location</option>
                    </select>
                  </p>
                  <p>
                    <label htmlFor="choice-people">Mentions other people</label>{" "}
                    <select
                      id="choice-people"
                      value={mentionsPeople}
                      onChange={(event) =>
                        setMentionsPeople(
                          event.currentTarget
                            .value as RecordChoices["mentionsPeople"],
                        )
                      }
                    >
                      <option value="not_sure">Not sure</option>
                      <option value="no">No</option>
                      <option value="living">Yes, living people</option>
                      <option value="died">Yes, people who have died</option>
                    </select>
                  </p>
                  <p>
                    <label htmlFor="choice-student">
                      <input
                        id="choice-student"
                        type="checkbox"
                        checked={studentAccess}
                        onChange={(event) =>
                          setStudentAccess(event.currentTarget.checked)
                        }
                      />{" "}
                      Allow student teams building Sagas to view this record
                    </label>
                  </p>
                </fieldset>

                <button type="submit" disabled={submitting}>
                  {submitting ? "Submitting…" : "Submit written record"}
                </button>
                {recordError && <p role="alert">{recordError}</p>}
              </form>
            </>
          )}
        </>
      )}

      <p>
        <Link to="/">Back to the map</Link>
      </p>
    </main>
  );
}
