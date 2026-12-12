/**
 * Turns what can go wrong with the microphone into a sentence for the
 * contributor. Pure, so the wording can be tested without a browser.
 *
 * Every message ends with something the person can do. Where uploading a file
 * is a way around the problem, it says so.
 */

/** What the browser offers, read once by the caller. */
export interface RecorderEnvironment {
  /** `window.isSecureContext`: true on https pages and on localhost. */
  isSecureContext: boolean;
  /** `navigator.mediaDevices?.getUserMedia` exists. */
  hasGetUserMedia: boolean;
  /** `MediaRecorder` exists. */
  hasMediaRecorder: boolean;
}

/**
 * Says why recording cannot start at all, or `null` when it can.
 *
 * A page opened over plain http from another device (a phone on the same wifi
 * as the laptop) has no microphone, because browsers only allow it on https
 * and on localhost. That case gets its own message.
 *
 * @param env - What the browser offers, read by the caller: whether the page
 *   is a secure context, and whether `getUserMedia` and `MediaRecorder` exist.
 * @returns A message for the contributor when recording is impossible here:
 *   the secure-connection message first, otherwise the unsupported-browser
 *   message. Both say an audio file can still be uploaded. `null` when
 *   recording can start.
 */
export function describeUnsupported(env: RecorderEnvironment): string | null {
  if (!env.isSecureContext) {
    return "Recording needs a secure connection (https, or localhost). You can still upload an audio file.";
  }
  if (!env.hasGetUserMedia || !env.hasMediaRecorder) {
    return "This browser cannot record audio. You can upload an audio file instead.";
  }
  return null;
}

/**
 * Maps an error from `getUserMedia` or `MediaRecorder` to a message.
 *
 * @param error - Whatever was thrown. Usually a `DOMException`, matched by `name`.
 */
export function describeRecorderError(error: unknown): string {
  const name =
    typeof error === "object" && error !== null && "name" in error
      ? String(error.name)
      : "";

  switch (name) {
    case "NotAllowedError":
    case "SecurityError":
    case "PermissionDeniedError":
      return "The microphone is blocked. Allow microphone access for this site in your browser settings, then press Record again.";
    case "NotFoundError":
    case "DevicesNotFoundError":
      return "No microphone was found. Connect one and try again, or upload an audio file instead.";
    case "NotReadableError":
    case "TrackStartError":
    case "AbortError":
      return "The microphone could not be started. Another app may be using it. Close it and try again.";
    default:
      return "Something went wrong while recording. Please try again, or upload an audio file instead.";
  }
}
