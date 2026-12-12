/**
 * What audio the contributor page accepts, in one place.
 *
 * Accepted: what a browser's recorder produces (webm, ogg, mp4/m4a) plus mp3.
 * wav and flac are not accepted. The same list lives on the server in
 * `apps/capture-api/src/api-routes/audioRules.ts`; the server is the one that
 * decides, this copy only lets the page warn before anything is sent.
 *
 * Everything here is pure so it can be tested in Node.
 */

/** Largest file the page will send, in bytes (100 MB). */
export const MAX_AUDIO_BYTES = 100 * 1024 * 1024;

/** Accepted MIME types, without codec suffixes. */
export const ACCEPTED_AUDIO_TYPES = [
  "audio/webm",
  "audio/ogg",
  "audio/mp4",
  "audio/x-m4a",
  "audio/mpeg",
] as const;

/** Accepted file extensions, with the dot. */
export const ACCEPTED_AUDIO_EXTENSIONS = [
  ".webm",
  ".ogg",
  ".oga",
  ".opus",
  ".mp4",
  ".m4a",
  ".mp3",
] as const;

/** Plain-language list, used in messages and hints. */
export const ACCEPTED_AUDIO_LABEL = "webm, ogg, mp4, m4a or mp3";

/** Value for the file input's `accept` attribute. */
export const AUDIO_INPUT_ACCEPT = [
  ...ACCEPTED_AUDIO_EXTENSIONS,
  ...ACCEPTED_AUDIO_TYPES,
].join(",");

/** Which MIME type each extension belongs to. */
const TYPE_BY_EXTENSION: Record<string, (typeof ACCEPTED_AUDIO_TYPES)[number]> =
  {
    ".webm": "audio/webm",
    ".ogg": "audio/ogg",
    ".oga": "audio/ogg",
    ".opus": "audio/ogg",
    ".mp4": "audio/mp4",
    ".m4a": "audio/mp4",
    ".mp3": "audio/mpeg",
  };

/**
 * Strips codec parameters and case, so `Audio/WebM;codecs=opus` becomes
 * `audio/webm`. Some browsers report `audio/mp3` or `audio/x-m4a`, which are
 * folded into the standard names.
 *
 * @param type - A MIME type as a browser reports it. May be empty.
 * @returns The bare, lowercase type, or an empty string.
 */
export function normalizeAudioType(type: string | undefined): string {
  const bare = (type ?? "").split(";")[0]?.trim().toLowerCase() ?? "";
  if (bare === "audio/mp3") return "audio/mpeg";
  if (bare === "audio/x-m4a" || bare === "audio/m4a") return "audio/mp4";
  return bare;
}

/**
 * The extension of a file name, lowercase with the dot, or an empty string.
 *
 * @param name - A file name such as `story.MP3`.
 */
export function audioExtension(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot === -1 ? "" : name.slice(dot).toLowerCase();
}

/** The result of checking a file. */
export type AudioCheck =
  { ok: true; contentType: string } | { ok: false; message: string };

/**
 * Decides whether a file can be uploaded. The message is written for the
 * contributor, so the page can show it as is.
 *
 * A file passes when its type or its extension is on the list, and when the
 * two do not disagree. A browser often reports an empty type for a file it
 * does not know, so the extension is allowed to decide then.
 *
 * @param file - The file's name, reported type and size in bytes.
 * @returns `{ ok: true, contentType }` with the normalised type, or `{ ok: false, message }`.
 */
export function validateAudioFile(file: {
  name: string;
  type: string;
  size: number;
}): AudioCheck {
  const unsupported = `This file type is not supported. Please choose a ${ACCEPTED_AUDIO_LABEL} file.`;

  if (file.size <= 0) {
    return {
      ok: false,
      message: "This file is empty. Please choose another one.",
    };
  }
  if (file.size > MAX_AUDIO_BYTES) {
    return {
      ok: false,
      message: "This file is larger than 100 MB. Please choose a smaller one.",
    };
  }

  const type = normalizeAudioType(file.type);
  const fromExtension = TYPE_BY_EXTENSION[audioExtension(file.name)];
  const typeAccepted = (ACCEPTED_AUDIO_TYPES as readonly string[]).includes(
    type,
  );

  if (type && !typeAccepted) return { ok: false, message: unsupported };
  if (!type && !fromExtension) return { ok: false, message: unsupported };
  if (type && fromExtension && type !== fromExtension) {
    return {
      ok: false,
      message: `The file name says ${audioExtension(file.name)} but the file is ${type}. Please choose a ${ACCEPTED_AUDIO_LABEL} file.`,
    };
  }
  return {
    ok: true,
    contentType: typeAccepted ? type : (fromExtension as string),
  };
}

/** What a recorder can be asked to produce, best first. */
const RECORDER_CANDIDATES = [
  "audio/webm;codecs=opus",
  "audio/webm",
  "audio/ogg;codecs=opus",
  "audio/mp4",
];

/**
 * Chooses a recording format this browser can produce.
 *
 * @param isSupported - `MediaRecorder.isTypeSupported`, or a stand-in in tests.
 * @returns The first supported candidate, or `undefined` when none are
 * (the browser may still record in its own default format).
 */
export function pickRecorderMimeType(
  isSupported: (type: string) => boolean,
): string | undefined {
  return RECORDER_CANDIDATES.find((candidate) => isSupported(candidate));
}

/**
 * A file name for a live recording, with the right extension for its type.
 *
 * @param contentType - The recording's MIME type.
 * @param now - When it was made. Defaults to the current time.
 */
export function recordingFileName(
  contentType: string,
  now: Date = new Date(),
): string {
  const type = normalizeAudioType(contentType);
  const extension =
    type === "audio/ogg"
      ? "ogg"
      : type === "audio/mp4"
        ? "m4a"
        : type === "audio/mpeg"
          ? "mp3"
          : "webm";
  const stamp = now.toISOString().replace(/[:.]/g, "-");
  return `recording-${stamp}.${extension}`;
}
