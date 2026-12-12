import type { SubmitEvent } from "react";
// Part of Browser Audio Record #9. (useRef was only used by the guest profile step, now in GuestProfileStep.tsx)
import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";

// Part of Browser Audio Record #9. (RecordChoices moved to RecordChoicesFields.tsx)
import type { LanguageCode, Site } from "@sagas/contracts";

import { CURRENT_TERMS_VERSION } from "../api/guestApi";
import { recordApi } from "../api/recordApi";
import { siteApi } from "../api/siteApi";
import { useGuestAuth } from "./GuestAuthContext";
import RecordChoicesFields, {
  DEFAULT_SHARING,
  toRecordChoices,
} from "./RecordChoicesFields";

import "./records.css";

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

  const { status, guest, profileCompleted, error: authError } = useGuestAuth();

  // Selected site details (loaded from ?siteId= parameter)
  const [site, setSite] = useState<Site | null>(null);
  const [siteLoading, setSiteLoading] = useState(Boolean(siteId));
  const [siteError, setSiteError] = useState("");

  // Written record form state
  const [text, setText] = useState("");
  const [note, setNote] = useState("");
  const [language, setLanguage] = useState<LanguageCode>("en");
  const [capturedAt, setCapturedAt] = useState("");
  // Part of Browser Audio Record #9. (replaces the four separate sharing-choice states)
  const [sharing, setSharing] = useState(DEFAULT_SHARING);
  // Part of Browser Audio Record #9.
  // What the contributor picked once the place is loaded: nothing yet, or the
  // written form. Recording audio leaves this page for /records/new/audio.
  //
  // `?type=` carries a choice already made elsewhere (on the map, right after
  // a pin becomes a place) through the guest profile step, so nobody is asked
  // twice: `write` opens the form, `audio` goes on to the recording page.
  const requestedType = searchParams.get("type");
  const [mode, setMode] = useState<"choose" | "write">(
    requestedType === "write" ? "write" : "choose",
  );
  const [submitting, setSubmitting] = useState(false);
  const [recordError, setRecordError] = useState("");
  const [submittedRecordId, setSubmittedRecordId] = useState<string | null>(
    null,
  );

  // Part of Browser Audio Record #9.
  // Someone who chose "Record audio" before they had a profile carries on to
  // the recording page as soon as the profile is complete.
  useEffect(() => {
    if (status !== "authenticated" || requestedType !== "audio" || !siteId) {
      return;
    }
    void navigate(`/records/new/audio?siteId=${encodeURIComponent(siteId)}`, {
      replace: true,
    });
  }, [status, requestedType, siteId, navigate]);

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
        // Part of Browser Audio Record #9.
        choices: toRecordChoices(sharing),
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
      <h1>
        {mode === "write" ? "Contribute a written record" : "Add a record"}
      </h1>

      {status === "checking" && (
        <p role="status">Starting your guest session…</p>
      )}

      {status === "error" && (
        <p role="alert">
          {authError ?? "Could not start a guest session. Please reload."}
        </p>
      )}

      {status === "authenticated" && guest && (
        <>
          <div className="guest-banner">
            <span>
              Contributing as <strong>{guest.displayName}</strong>
              {guest.institution ? ` (${guest.institution})` : ""}
              {!profileCompleted && (
                <>
                  {" "}
                  — optionally add your display name or affiliation in your
                  profile, or continue right away.
                </>
              )}
            </span>
            <Link to="/profile" className="text-xs font-medium">
              {profileCompleted ? "Edit profile" : "Personalize profile"}
            </Link>
          </div>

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

              {/* Part of Browser Audio Record #9. */}
              {mode === "choose" && (
                <section aria-labelledby="record-type-heading">
                  <h2 id="record-type-heading">How do you want to add it?</h2>
                  <ul className="record-type-choices">
                    <li>
                      <button
                        type="button"
                        className="record-type-choice"
                        onClick={() => setMode("write")}
                      >
                        <strong>Write it</strong>
                        <span>
                          Type what you know or remember about this place.
                        </span>
                      </button>
                    </li>
                    <li>
                      <Link
                        className="record-type-choice"
                        to={`/records/new/audio?siteId=${encodeURIComponent(siteId)}`}
                      >
                        <strong>Record audio</strong>
                        <span>
                          Record your voice, or upload a webm, ogg, mp4, m4a or
                          mp3 file.
                        </span>
                      </Link>
                    </li>
                  </ul>
                </section>
              )}

              {/* Part of Browser Audio Record #9. (this condition and the closing `)}` after the form) */}
              {mode === "write" && (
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
                  {/* Part of Browser Audio Record #9. (replaces the inline Sharing choices fieldset) */}
                  <RecordChoicesFields value={sharing} onChange={setSharing} />
                  <button type="submit" disabled={submitting}>
                    {submitting ? "Submitting…" : "Submit written record"}
                  </button>{" "}
                  {/* Part of Browser Audio Record #9. */}
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => setMode("choose")}
                  >
                    Back
                  </button>
                  {recordError && <p role="alert">{recordError}</p>}
                </form>
              )}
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
