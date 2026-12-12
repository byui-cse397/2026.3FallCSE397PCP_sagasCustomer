/**
 * The audio record page (`/records/new/audio?siteId=…`).
 *
 * A contributor adds an audio record to a place in one of two ways: record
 * with the microphone, or choose an audio file they already have. Either way
 * they can listen back before saving, and nothing is sent until they press
 * Save.
 *
 * How it keeps the contributor's audio safe:
 *   - The audio is copied to this device (IndexedDB, `audioDraftStore.ts`)
 *     the moment it exists, before anything is sent. If the upload fails, or
 *     the tab closes, it is still there: the page offers it again next time.
 *   - Saving is two requests (see `audioApi.ts`). The ids from the first are
 *     kept, so Try again repeats only the upload and never makes a second record.
 *   - A failed save shows what went wrong, with Try again (when trying again
 *     could help) and Download a copy.
 *   - The copy is removed only once the server has the file.
 *
 * The page is behind the guest profile (`RequireGuest`): a visitor without one
 * is sent to `/records/new` first and keeps the place they chose.
 */
import type { ChangeEvent, SubmitEvent } from "react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";

import type { Contributor, Site } from "@sagas/contracts";
import { languageCode } from "@sagas/contracts";

import type { CreatedAudioRecord } from "../../api/audioApi";
import type { AudioDraft } from "./audioDraftStore";
import type { RecordedAudio } from "./useAudioRecorder";
import { audioApi, AudioApiError } from "../../api/audioApi";
import { CURRENT_TERMS_VERSION } from "../../api/guestApi";
import { siteApi } from "../../api/siteApi";
import { useGuestAuth } from "../../app/GuestAuthContext";
import RecordChoicesFields, {
  DEFAULT_SHARING,
  toRecordChoices,
} from "../../app/RecordChoicesFields";
import RequireGuest from "../../app/RequireGuest";
import { languageLabel } from "../../app/translationFormat";
import { createAudioDraftStore } from "./audioDraftStore";
import {
  ACCEPTED_AUDIO_LABEL,
  AUDIO_INPUT_ACCEPT,
  validateAudioFile,
} from "./audioFormats";
import AudioPlayer, { formatTime } from "./AudioPlayer";
import { useAudioRecorder } from "./useAudioRecorder";

import "./audio.css";

/** The audio the contributor is about to save: a recording or a chosen file. */
interface SelectedAudio {
  blob: Blob;
  /** A normalised, accepted audio MIME type. */
  contentType: string;
  filename: string;
  source: "recording" | "upload";
  durationSeconds?: number;
}

/** A failed save, with whether trying again could help. */
interface SaveError {
  message: string;
  retryable: boolean;
}

/**
 * The audio record page, at `/records/new/audio?siteId=…`.
 *
 * Only shown to someone with a finished guest profile. `RequireGuest` checks
 * first: anyone without one is sent to `/records/new` to create it, keeping
 * the place, and comes back here afterwards. With a profile, the page itself
 * (`AudioRecordForm`) is shown for that guest.
 *
 * @returns A status while the browser session is checked, a redirect when
 *   there is no finished profile, or the recording page.
 */
export default function AudioRecordPage() {
  return (
    <RequireGuest>{(guest) => <AudioRecordForm guest={guest} />}</RequireGuest>
  );
}

/**
 * The page itself, once there is a completed guest profile.
 *
 * @param props - The guest, who the record is attributed to.
 */
function AudioRecordForm({ guest }: { guest: Contributor }) {
  const { profileCompleted } = useGuestAuth();
  const [searchParams] = useSearchParams();
  const siteId = searchParams.get("siteId")?.trim() ?? "";
  const store = useMemo(() => createAudioDraftStore(), []);

  // The place
  const [site, setSite] = useState<Site | null>(null);
  const [siteLoading, setSiteLoading] = useState(Boolean(siteId));
  const [siteError, setSiteError] = useState("");

  // The audio, and what goes with it
  const [audio, setAudio] = useState<SelectedAudio | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [language, setLanguage] = useState("");
  const [sharing, setSharing] = useState(DEFAULT_SHARING);

  // Where saving has got to
  const [created, setCreated] = useState<CreatedAudioRecord | null>(null);
  const [phase, setPhase] = useState<"editing" | "saving" | "saved">("editing");
  const [savedRecordId, setSavedRecordId] = useState<string | null>(null);

  // Things to tell the contributor
  const [fileError, setFileError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<SaveError | null>(null);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const [restorable, setRestorable] = useState<AudioDraft | null>(null);

  /** Copies the audio, and where saving has got to, to this device. */
  const keepCopy = useCallback(
    async (
      current: SelectedAudio,
      ids: CreatedAudioRecord | null,
      fields: { note: string; language: string },
    ) => {
      try {
        await store.save(guest.id, siteId, {
          blob: current.blob,
          contentType: current.contentType,
          filename: current.filename,
          source: current.source,
          ...(current.durationSeconds === undefined
            ? {}
            : { durationSeconds: current.durationSeconds }),
          note: fields.note,
          language: fields.language,
          ...(ids ? { created: ids } : {}),
          savedAt: new Date().toISOString(),
        });
        setStorageWarning(
          store.persistent
            ? null
            : "This browser cannot keep a copy of your audio if the page is reloaded, so save it before you leave.",
        );
      } catch {
        setStorageWarning(
          "A copy of your audio could not be kept on this device. Save it before you leave this page, or download a copy.",
        );
      }
    },
    [store, guest.id, siteId],
  );

  /**
   * Takes a new recording or file, replacing any earlier one.
   *
   * Starts fresh for the new audio: forgets the ids of any record made for the
   * old one (so Save makes a new record), clears old error messages, and drops
   * the offer to restore an earlier draft. Then saves a copy of the new audio
   * to this device straight away, before anything is sent.
   *
   * @param next - The audio to use: a finished recording or a file that passed
   *   `validateAudioFile`, with its type, name and where it came from.
   */
  function chooseAudio(next: SelectedAudio) {
    setAudio(next);
    setCreated(null);
    setSaveError(null);
    setFileError(null);
    setRestorable(null);
    void keepCopy(next, null, { note, language });
  }

  /**
   * Called by the recorder when a recording stops.
   *
   * Checks the recording against the same rules as an uploaded file (accepted
   * format, not empty, at most 100 MB). If it passes, it becomes the audio to
   * review and save (see `chooseAudio`); if not, the reason is shown as an
   * alert.
   *
   * @param recorded - The finished recording from `useAudioRecorder`: its
   *   bytes, type, generated filename and length in seconds.
   */
  function handleRecorded(recorded: RecordedAudio) {
    const check = validateAudioFile({
      name: recorded.filename,
      type: recorded.contentType,
      size: recorded.blob.size,
    });
    if (!check.ok) {
      setFileError(check.message);
      return;
    }
    chooseAudio({
      blob: recorded.blob,
      contentType: check.contentType,
      filename: recorded.filename,
      source: "recording",
      durationSeconds: recorded.durationSeconds,
    });
  }

  const recorder = useAudioRecorder({ onRecorded: handleRecorded });
  const isRecording = recorder.status === "recording";
  const isBusy = isRecording || recorder.status === "requesting";
  const isSaving = phase === "saving";

  // Load the place, like the written form does.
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

  // Offer back a recording that was never saved.
  useEffect(() => {
    if (!siteId) return;
    let cancelled = false;
    store
      .load(guest.id, siteId)
      .then((draft) => {
        if (!cancelled) setRestorable(draft);
      })
      .catch(() => {
        // No readable copy. Nothing to offer.
      });
    return () => {
      cancelled = true;
    };
  }, [store, guest.id, siteId]);

  // A player needs a URL, and a blob only has one while this exists.
  useEffect(() => {
    if (!audio) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(audio.blob);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [audio]);

  // Ask before the page closes while audio is being recorded or sent.
  useEffect(() => {
    if (!isBusy && !isSaving) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isBusy, isSaving]);

  /**
   * Brings back a recording that was never saved, when the contributor presses
   * "Use this recording".
   *
   * Restores the audio, its note and language, and, if step 1 had already
   * worked, the record's ids. Save then only repeats the upload and does not
   * make a second record. Clears old messages and hides the restore notice. It
   * does not save a new copy, because the draft is still on the device until
   * the upload succeeds.
   */
  function restoreDraft() {
    if (!restorable) return;
    setAudio({
      blob: restorable.blob,
      contentType: restorable.contentType,
      filename: restorable.filename,
      source: restorable.source,
      ...(restorable.durationSeconds === undefined
        ? {}
        : { durationSeconds: restorable.durationSeconds }),
    });
    setNote(restorable.note);
    setLanguage(restorable.language);
    setCreated(restorable.created ?? null);
    setSaveError(null);
    setFileError(null);
    setRestorable(null);
  }

  function discardDraft() {
    setRestorable(null);
    void store.clear(guest.id, siteId).catch(() => undefined);
  }

  /** Drops the current audio, and the copy kept for it. */
  function discardAudio() {
    setAudio(null);
    setCreated(null);
    setSaveError(null);
    setFileError(null);
    void store.clear(guest.id, siteId).catch(() => undefined);
  }

  /**
   * Runs when the contributor picks a file in "Upload a file".
   *
   * Checks the file (accepted format, not empty, at most 100 MB). If it fails,
   * the reason is shown as an alert naming the supported formats, so they can
   * pick another. If it passes, it becomes the audio to review and save (see
   * `chooseAudio`). The input is emptied each time, so picking the same file
   * again after fixing a problem still counts as a change.
   *
   * @param event - The file input's change event. Its first selected file is
   *   used; when nothing was picked (the dialog was cancelled), nothing happens.
   */
  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    // Lets the same file be chosen again after an error.
    event.currentTarget.value = "";
    if (!file) return;
    const check = validateAudioFile({
      name: file.name,
      type: file.type,
      size: file.size,
    });
    if (!check.ok) {
      setFileError(check.message);
      return;
    }
    chooseAudio({
      blob: file,
      contentType: check.contentType,
      filename: file.name,
      source: "upload",
    });
  }

  /** The record was already made on the server, so a change means making it again. */
  function edited() {
    if (created) setCreated(null);
  }

  /** Makes the record (if it was not made yet) and sends the audio. */
  async function save() {
    if (!audio || !siteId) return;
    const check = validateAudioFile({
      name: audio.filename,
      type: audio.contentType,
      size: audio.blob.size,
    });
    if (!check.ok) {
      setFileError(check.message);
      return;
    }

    // An empty choice means "not said", and is left out of the record.
    const parsedLanguage = languageCode.safeParse(language);

    setPhase("saving");
    setSaveError(null);
    setFileError(null);
    try {
      // The copy comes first, so no failure below can lose the audio.
      await keepCopy(audio, created, { note, language });

      let ids = created;
      if (!ids) {
        ids = await audioApi.createAudioRecord({
          siteId,
          contributorId: guest.id,
          note,
          ...(parsedLanguage.success ? { language: parsedLanguage.data } : {}),
          choices: toRecordChoices(sharing),
          termsVersion: guest.termsAcceptedVersion ?? CURRENT_TERMS_VERSION,
          originalFilename: audio.filename,
          contentType: check.contentType,
          byteSize: audio.blob.size,
        });
        setCreated(ids);
        await keepCopy(audio, ids, { note, language });
      }

      await audioApi.uploadAudioFile(
        ids.mediaId,
        audio.blob,
        check.contentType,
      );
      await store.clear(guest.id, siteId).catch(() => undefined);
      setSavedRecordId(ids.recordId);
      setPhase("saved");
    } catch (err) {
      setPhase("editing");
      setSaveError(
        err instanceof AudioApiError
          ? { message: err.message, retryable: err.retryable }
          : { message: "Could not save the recording.", retryable: true },
      );
    }
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    void save();
  }

  /** Gives the contributor their audio as a file, whatever happened to the upload. */
  function downloadCopy() {
    if (!audio) return;
    const url = URL.createObjectURL(audio.blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = audio.filename;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /** Starts over for another recording at the same place. */
  function addAnother() {
    setAudio(null);
    setCreated(null);
    setNote("");
    setLanguage("");
    setSavedRecordId(null);
    setSaveError(null);
    setFileError(null);
    setPhase("editing");
  }

  const hasAudio = audio !== null;
  const shownSeconds = isRecording
    ? recorder.elapsedSeconds
    : (audio?.durationSeconds ?? 0);
  const statusText = (() => {
    if (recorder.status === "requesting")
      return "Waiting for microphone permission…";
    if (isRecording) return "Recording…";
    if (isSaving) return "Saving…";
    if (audio) {
      return audio.source === "recording"
        ? "Recording ready to review"
        : "File ready to review";
    }
    return "Ready to record";
  })();
  const topError = recorder.error ?? fileError;

  const banner = (
    <div className="guest-banner">
      <span>
        Contributing as <strong>{guest.displayName}</strong>
        {guest.institution ? ` (${guest.institution})` : ""}
        {!profileCompleted && (
          <>
            {" "}
            — optionally add your display name or affiliation in your profile,
            or continue right away.
          </>
        )}
      </span>
      <Link to="/profile" className="text-xs font-medium">
        {profileCompleted ? "Edit profile" : "Personalize profile"}
      </Link>
    </div>
  );

  if (!siteId) {
    return (
      <main className="audio-record">
        <h1>Add an audio record</h1>
        {banner}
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
      </main>
    );
  }

  if (phase === "saved") {
    return (
      <main className="audio-record">
        <h1>Add an audio record</h1>
        {banner}
        <div className="audio-record__success" role="status">
          <p>
            Recording saved
            {savedRecordId ? (
              <>
                {" "}
                (<code>{savedRecordId}</code>)
              </>
            ) : null}
            .
          </p>
          <div className="audio-record__row">
            <Link to={`/sites/${encodeURIComponent(site?.id ?? siteId)}`}>
              View place records →
            </Link>
            <button type="button" onClick={addAnother}>
              Add another recording
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="audio-record">
      <h1>Add an audio record</h1>
      {banner}

      {siteLoading ? (
        <p role="status">Loading selected place…</p>
      ) : siteError || !site ? (
        <p role="alert">{siteError || "Place not found."}</p>
      ) : (
        <p className="site-page__meta">
          Adding recording to <strong>{site.name}</strong> ({site.city})
        </p>
      )}

      {restorable && (
        <div className="audio-record__notice" role="status">
          <p>
            You have a recording from earlier that was never saved (
            {restorable.filename}). Do you want to keep working on it?
          </p>
          <div className="audio-record__row">
            <button type="button" onClick={restoreDraft}>
              Use this recording
            </button>
            <button type="button" onClick={discardDraft}>
              Discard it
            </button>
          </div>
        </div>
      )}

      {topError && (
        <p className="audio-record__alert" role="alert">
          {topError}
        </p>
      )}

      {saveError && (
        <div className="audio-record__alert" role="alert">
          <p>{saveError.message}</p>
          <p>Your audio has not been lost.</p>
          <div className="audio-record__row">
            {saveError.retryable && (
              <button type="button" onClick={() => void save()}>
                Try again
              </button>
            )}
            <button type="button" onClick={downloadCopy}>
              Download a copy
            </button>
          </div>
        </div>
      )}

      <section
        className="audio-record__section"
        aria-labelledby="audio-record-record-heading"
      >
        <h2 id="audio-record-record-heading">Record</h2>
        {isRecording ? (
          <button
            type="button"
            className="audio-record__button audio-record__button--stop"
            onClick={() => recorder.stop()}
          >
            <span className="audio-record__icon" aria-hidden="true">
              ■
            </span>{" "}
            Stop
          </button>
        ) : (
          <button
            type="button"
            className="audio-record__button"
            onClick={() => void recorder.start()}
            disabled={
              recorder.unsupportedReason !== null ||
              recorder.status === "requesting" ||
              isSaving
            }
          >
            <span className="audio-record__icon" aria-hidden="true">
              ●
            </span>{" "}
            {hasAudio ? "Record again" : "Record"}
          </button>
        )}
        <p className="audio-record__status">
          {isRecording && (
            <span className="audio-record__live-dot" aria-hidden="true" />
          )}
          {/* The timer sits outside the live region so it is not read out every second. */}
          <span className="audio-record__time">{formatTime(shownSeconds)}</span>
          <span aria-hidden="true">·</span>
          <span role="status" aria-live="polite">
            {statusText}
          </span>
        </p>
        {recorder.unsupportedReason && (
          <p className="audio-record__hint" role="status">
            {recorder.unsupportedReason}
          </p>
        )}
      </section>

      <p className="audio-record__divider">
        <span>or</span>
      </p>

      <section
        className="audio-record__section"
        aria-labelledby="audio-record-upload-heading"
      >
        <h2 id="audio-record-upload-heading">Upload a file</h2>
        <input
          id="audio-record-file"
          type="file"
          accept={AUDIO_INPUT_ACCEPT}
          aria-describedby="audio-record-file-hint"
          aria-label="Choose an audio file"
          disabled={isBusy || isSaving}
          onChange={handleFileChange}
        />
        <p id="audio-record-file-hint" className="audio-record__hint">
          {ACCEPTED_AUDIO_LABEL}, up to 100 MB
        </p>
      </section>

      {audio && previewUrl && (
        <section
          className="audio-record__section"
          aria-labelledby="audio-record-review-heading"
        >
          <h2 id="audio-record-review-heading">Listen back</h2>
          <AudioPlayer
            src={previewUrl}
            title={
              audio.source === "recording" ? "Your recording" : audio.filename
            }
            {...(audio.durationSeconds === undefined
              ? {}
              : { durationSeconds: audio.durationSeconds })}
          />
          <div className="audio-record__row">
            <button
              type="button"
              onClick={discardAudio}
              disabled={isBusy || isSaving}
            >
              Discard
            </button>
          </div>
          {storageWarning && (
            <p className="audio-record__hint" role="status">
              {storageWarning}
            </p>
          )}
        </section>
      )}

      <form className="record-form" onSubmit={handleSubmit}>
        <section
          className="audio-record__section"
          aria-labelledby="audio-record-about-heading"
        >
          <h2 id="audio-record-about-heading">About this recording</h2>
          <div className="audio-record__fields">
            <label htmlFor="audio-record-note">Note (optional)</label>
            <input
              id="audio-record-note"
              value={note}
              disabled={isSaving}
              onChange={(event) => {
                setNote(event.currentTarget.value);
                edited();
              }}
              placeholder="e.g. My grandmother describing the shop"
            />

            <label htmlFor="audio-record-language">Language (optional)</label>
            <select
              id="audio-record-language"
              value={language}
              disabled={isSaving}
              onChange={(event) => {
                setLanguage(event.currentTarget.value);
                edited();
              }}
            >
              <option value="">Not sure or not listed</option>
              {languageCode.options.map((code) => (
                <option key={code} value={code}>
                  {languageLabel(code)}
                </option>
              ))}
            </select>
          </div>
        </section>

        <RecordChoicesFields
          value={sharing}
          disabled={isSaving}
          onChange={(next) => {
            setSharing(next);
            edited();
          }}
        />

        <div className="audio-record__row audio-record__actions">
          <button
            type="submit"
            className="audio-record__save"
            disabled={!hasAudio || isBusy || isSaving || !site}
          >
            {isSaving ? "Saving…" : "Save record"}
          </button>
          <Link to={`/records/new?siteId=${encodeURIComponent(siteId)}`}>
            Back
          </Link>
        </div>
        {!hasAudio && (
          <p className="audio-record__hint">
            Record or choose a file to save a record.
          </p>
        )}
      </form>
    </main>
  );
}
