/**
 * Records audio from the microphone, for the audio record page.
 *
 * A thin wrapper around the browser's `MediaRecorder`. It does not decide what
 * to do with the recording: when recording stops it calls `onRecorded` with
 * the finished blob, and the page takes it from there (play back, save a local
 * copy, upload).
 *
 * What it handles:
 *   - asking for the microphone, and turning a refusal or a missing device
 *     into a message (`describeRecorderError`)
 *   - choosing a format this browser can record (`pickRecorderMimeType`)
 *   - a timer for the screen
 *   - stopping the microphone when recording ends or the page closes, so the
 *     browser's "recording" indicator goes away
 *   - stopping on its own, with a message, if the recording reaches 100 MB
 *
 * This is browser behaviour and has no unit tests; it is checked by hand. The
 * decisions that can be tested live in `audioFormats.ts` and `recorderErrors.ts`.
 */
import { useCallback, useEffect, useRef, useState } from "react";

import {
  MAX_AUDIO_BYTES,
  normalizeAudioType,
  pickRecorderMimeType,
  recordingFileName,
} from "./audioFormats";
import { describeRecorderError, describeUnsupported } from "./recorderErrors";

/** What the hook hands over when recording stops. */
export interface RecordedAudio {
  blob: Blob;
  /** A normalised audio MIME type, such as `audio/webm`. */
  contentType: string;
  filename: string;
  durationSeconds: number;
}

export type RecorderStatus = "idle" | "requesting" | "recording";

export interface UseAudioRecorder {
  status: RecorderStatus;
  /** Whole seconds recorded so far. */
  elapsedSeconds: number;
  /** A message to show with `role="alert"`, or null. */
  error: string | null;
  /** Why recording is unavailable here, or null when it can start. */
  unsupportedReason: string | null;
  start(): Promise<void>;
  stop(): void;
  clearError(): void;
}

/** Reads what the browser offers. Safe to call on every render. */
function readEnvironment() {
  // `mediaDevices` is missing at runtime on a page that is not https or
  // localhost, although the type says it is always there.
  const devices: MediaDevices | undefined =
    typeof navigator === "undefined" ? undefined : navigator.mediaDevices;
  return {
    isSecureContext: typeof window !== "undefined" && window.isSecureContext,
    hasGetUserMedia: typeof devices?.getUserMedia === "function",
    hasMediaRecorder: typeof MediaRecorder !== "undefined",
  };
}

/**
 * The recorder.
 *
 * @param options - `onRecorded` is called once per finished recording.
 */
export function useAudioRecorder({
  onRecorded,
}: {
  onRecorded: (audio: RecordedAudio) => void;
}): UseAudioRecorder {
  const [status, setStatus] = useState<RecorderStatus>("idle");
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<number | null>(null);
  const startedAtRef = useRef(0);
  // The latest callback, so the recorder's event handlers never go stale.
  const onRecordedRef = useRef(onRecorded);
  useEffect(() => {
    onRecordedRef.current = onRecorded;
  }, [onRecorded]);

  const unsupportedReason = describeUnsupported(readEnvironment());

  /** Stops the microphone and the timer. */
  const releaseDevices = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }, []);

  // If the page closes mid-recording, let go of the microphone and drop the recording.
  useEffect(() => {
    return () => {
      const recorder = recorderRef.current;
      if (recorder && recorder.state !== "inactive") {
        recorder.onstop = null;
        recorder.stop();
      }
      releaseDevices();
    };
  }, [releaseDevices]);

  const start = useCallback(async () => {
    setError(null);
    const unsupported = describeUnsupported(readEnvironment());
    if (unsupported) {
      setError(unsupported);
      return;
    }

    setStatus("requesting");
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (err) {
      setStatus("idle");
      setError(describeRecorderError(err));
      return;
    }
    streamRef.current = stream;

    const mimeType = pickRecorderMimeType((type) =>
      MediaRecorder.isTypeSupported(type),
    );
    let recorder: MediaRecorder;
    try {
      recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
    } catch (err) {
      releaseDevices();
      setStatus("idle");
      setError(describeRecorderError(err));
      return;
    }

    const chunks: Blob[] = [];
    let totalBytes = 0;

    recorder.ondataavailable = (event) => {
      if (event.data.size === 0) return;
      chunks.push(event.data);
      totalBytes += event.data.size;
      if (totalBytes > MAX_AUDIO_BYTES && recorder.state === "recording") {
        setError(
          "The recording reached the 100 MB limit and was stopped. It has been kept, so you can save it.",
        );
        recorder.stop();
      }
    };
    recorder.onerror = () => {
      setError(describeRecorderError(undefined));
    };
    recorder.onstop = () => {
      const durationSeconds = Math.max(
        1,
        Math.round((Date.now() - startedAtRef.current) / 1000),
      );
      releaseDevices();
      recorderRef.current = null;
      setStatus("idle");
      if (chunks.length === 0) {
        setError("Nothing was recorded. Please try again.");
        return;
      }
      // The recorder reports an empty type when it has not settled on one.
      const rawType =
        recorder.mimeType !== ""
          ? recorder.mimeType
          : (mimeType ?? "audio/webm");
      const contentType = normalizeAudioType(rawType);
      onRecordedRef.current({
        blob: new Blob(chunks, { type: rawType }),
        contentType,
        filename: recordingFileName(contentType),
        durationSeconds,
      });
    };

    recorderRef.current = recorder;
    startedAtRef.current = Date.now();
    setElapsedSeconds(0);
    // A timeslice makes the browser hand over data as it goes, not only at the end.
    recorder.start(1000);
    setStatus("recording");
    timerRef.current = window.setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - startedAtRef.current) / 1000));
    }, 250);
  }, [releaseDevices]);

  const stop = useCallback(() => {
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== "inactive") recorder.stop();
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return {
    status,
    elapsedSeconds,
    error,
    unsupportedReason,
    start,
    stop,
    clearError,
  };
}
