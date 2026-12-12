/**
 * What audio the API accepts, shared by the audio routes.
 *
 * Accepted: what a browser's recorder produces (webm, ogg, mp4/m4a) plus mp3.
 * wav and flac are not accepted. The page keeps its own copy of this list in
 * `apps/capture-web/src/features/audio/audioFormats.ts` so it can warn before
 * sending. This copy is the one that decides.
 *
 * Nothing here touches the database, so it can be tested without one.
 */
import { z } from "zod";

import { languageCode, recordChoices } from "@sagas/contracts";

/** Largest audio file the API accepts, in bytes (100 MB). */
export const MAX_AUDIO_BYTES = 100 * 1024 * 1024;

/** Accepted MIME types, without codec suffixes. */
export const ACCEPTED_AUDIO_TYPES = [
  "audio/webm",
  "audio/ogg",
  "audio/mp4",
  "audio/mpeg",
] as const;

/** Plain-language list for error messages. */
export const ACCEPTED_AUDIO_LABEL = "webm, ogg, mp4, m4a or mp3";

/**
 * Strips codec parameters and case, and folds common aliases into the
 * standard name, so `Audio/WebM;codecs=opus` becomes `audio/webm`.
 *
 * @param type - A MIME type as a client reports it. May be empty.
 * @returns The bare, lowercase type, or an empty string.
 */
export function normalizeAudioType(type: string | undefined): string {
  const bare = (type ?? "").split(";")[0]?.trim().toLowerCase() ?? "";
  if (bare === "audio/mp3") return "audio/mpeg";
  if (bare === "audio/x-m4a" || bare === "audio/m4a") return "audio/mp4";
  return bare;
}

/**
 * Answers one qustion: is this a file type the API accepts?
 * True when the type, once normalised, is one the API accepts.
 *
 * @param type - A MIME type as a client reports it, such as `audio/webm;codecs=opus` or `audio/mp3`. Codec details, letter case and
 * common aliases are ignored. May be empty or undefined.
 * @returns `true` when the type is webm, ogg, mp4/m4a or mp3 (`ACCEPTED_AUDIO_TYPES`); `false` for anything else, including wav, flac,
 * non-audio types and a missing type.
 */
export function isAcceptedAudioType(type: string | undefined): boolean {
  return (ACCEPTED_AUDIO_TYPES as readonly string[]).includes(
    normalizeAudioType(type),
  );
}

/**
 * The body of `POST /records/audio`: a record as it arrives, minus the media
 * (which does not exist yet), plus a description of the file that will follow.
 *
 * `newSourceRecord` cannot be used for this. It needs `media` to hold full
 * `mediaRef` objects, with ids that only exist once the record does. The
 * parts that have no such problem come from the contract: `recordChoices` and
 * `languageCode`.
 */
export const newAudioRecordSchema = z
  .object({
    siteId: z.string().trim().min(1, "siteId is required."),
    contributorId: z.string().trim().min(1, "contributorId is required."),
    note: z.string().optional(),
    language: languageCode.optional(),
    capturedAt: z.string().optional(),
    choices: recordChoices,
    termsVersion: z.string().trim().min(1, "termsVersion is required."),
    originalFilename: z
      .string()
      .trim()
      .min(1, "originalFilename is required.")
      .max(255),
    contentType: z.string(),
    byteSize: z.number().int(),
  })
  .superRefine((value, ctx) => {
    if (!isAcceptedAudioType(value.contentType)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["contentType"],
        message: `Unsupported audio format. Accepted formats: ${ACCEPTED_AUDIO_LABEL}.`,
      });
    }
    if (value.byteSize <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["byteSize"],
        message: "byteSize must be greater than zero.",
      });
    }
    if (value.byteSize > MAX_AUDIO_BYTES) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["byteSize"],
        message: "Audio files can be at most 100 MB.",
      });
    }
  });

export type NewAudioRecord = z.infer<typeof newAudioRecordSchema>;
