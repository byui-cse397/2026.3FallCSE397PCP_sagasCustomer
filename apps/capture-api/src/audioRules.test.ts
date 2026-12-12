//Run file with pnpm --filter @sagas/capture-api exec vitest run src/audioRules.test.ts
import { describe, expect, it } from "vitest";

import {
  isAcceptedAudioType,
  MAX_AUDIO_BYTES,
  newAudioRecordSchema,
  normalizeAudioType,
} from "./api-routes/audioRules";

const valid = {
  siteId: "00000000-0000-0000-0000-000000000001",
  contributorId: "00000000-0000-0000-0000-0000000000aa",
  note: "My grandmother describing the shop",
  language: "en",
  choices: {
    rightToShare: true,
    studentAccess: true,
    public: "yes",
    location: "keep",
    mentionsPeople: "no",
  },
  termsVersion: "provisional-0.2",
  originalFilename: "story.webm",
  contentType: "audio/webm;codecs=opus",
  byteSize: 5000,
};

describe("normalizeAudioType", () => {
  it("strips codecs and folds aliases", () => {
    expect(normalizeAudioType("Audio/WebM;codecs=opus")).toBe("audio/webm");
    expect(normalizeAudioType("audio/mp3")).toBe("audio/mpeg");
    expect(normalizeAudioType("audio/x-m4a")).toBe("audio/mp4");
    expect(normalizeAudioType(undefined)).toBe("");
  });
});

describe("isAcceptedAudioType", () => {
  it("accepts webm, ogg, mp4 and mp3", () => {
    for (const type of [
      "audio/webm",
      "audio/ogg",
      "audio/mp4",
      "audio/mpeg",
      "audio/mp3",
    ]) {
      expect(isAcceptedAudioType(type)).toBe(true);
    }
  });
  it("rejects wav, flac and non-audio", () => {
    for (const type of [
      "audio/wav",
      "audio/x-wav",
      "audio/flac",
      "image/png",
      "",
    ]) {
      expect(isAcceptedAudioType(type)).toBe(false);
    }
  });
});

describe("newAudioRecordSchema", () => {
  it("accepts a valid body", () => {
    expect(newAudioRecordSchema.safeParse(valid).success).toBe(true);
  });

  it("rejects an unsupported format and names the accepted ones", () => {
    const parsed = newAudioRecordSchema.safeParse({
      ...valid,
      contentType: "audio/wav",
    });
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(parsed.error.flatten().fieldErrors.contentType?.[0]).toContain(
        "mp3",
      );
    }
  });

  it("rejects a zero or negative size", () => {
    expect(
      newAudioRecordSchema.safeParse({ ...valid, byteSize: 0 }).success,
    ).toBe(false);
    expect(
      newAudioRecordSchema.safeParse({ ...valid, byteSize: -1 }).success,
    ).toBe(false);
  });

  it("allows exactly 100 MB and rejects one byte more", () => {
    expect(
      newAudioRecordSchema.safeParse({ ...valid, byteSize: MAX_AUDIO_BYTES })
        .success,
    ).toBe(true);
    expect(
      newAudioRecordSchema.safeParse({
        ...valid,
        byteSize: MAX_AUDIO_BYTES + 1,
      }).success,
    ).toBe(false);
  });

  it("rejects a non-integer size and missing fields", () => {
    expect(
      newAudioRecordSchema.safeParse({ ...valid, byteSize: 1.5 }).success,
    ).toBe(false);
    const { choices: _choices, ...withoutChoices } = valid;
    expect(newAudioRecordSchema.safeParse(withoutChoices).success).toBe(false);
    expect(
      newAudioRecordSchema.safeParse({ ...valid, siteId: "  " }).success,
    ).toBe(false);
  });

  it("rejects an unknown language", () => {
    expect(
      newAudioRecordSchema.safeParse({ ...valid, language: "xx" }).success,
    ).toBe(false);
  });
});
