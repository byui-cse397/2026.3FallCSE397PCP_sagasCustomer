import { describe, expect, it } from "vitest";

import {
  MAX_AUDIO_BYTES,
  normalizeAudioType,
  pickRecorderMimeType,
  recordingFileName,
  validateAudioFile,
} from "./audioFormats";

describe("normalizeAudioType", () => {
  it("strips codecs and case", () => {
    expect(normalizeAudioType("Audio/WebM;codecs=opus")).toBe("audio/webm");
  });
  it("folds common aliases", () => {
    expect(normalizeAudioType("audio/mp3")).toBe("audio/mpeg");
    expect(normalizeAudioType("audio/x-m4a")).toBe("audio/mp4");
  });
  it("handles missing types", () => {
    expect(normalizeAudioType(undefined)).toBe("");
  });
});

describe("validateAudioFile", () => {
  const ok = (name: string, type: string, size = 1000) =>
    validateAudioFile({ name, type, size });

  it("accepts the supported formats", () => {
    expect(ok("a.mp3", "audio/mpeg")).toEqual({
      ok: true,
      contentType: "audio/mpeg",
    });
    expect(ok("a.webm", "audio/webm;codecs=opus")).toEqual({
      ok: true,
      contentType: "audio/webm",
    });
    expect(ok("a.ogg", "audio/ogg").ok).toBe(true);
    expect(ok("a.m4a", "audio/mp4").ok).toBe(true);
    expect(ok("a.mp4", "audio/mp4").ok).toBe(true);
  });

  it("lets the extension decide when the browser reports no type", () => {
    expect(ok("story.MP3", "")).toEqual({
      ok: true,
      contentType: "audio/mpeg",
    });
  });

  it("rejects wav, flac and non-audio, naming the supported formats", () => {
    const cases: { name: string; type: string }[] = [
      { name: "a.wav", type: "audio/wav" },
      { name: "a.flac", type: "audio/flac" },
      { name: "a.png", type: "image/png" },
    ];
    for (const { name, type } of cases) {
      const result = ok(name, type);
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.message).toContain("mp3");
    }
  });

  it("rejects an unknown extension with no type", () => {
    expect(ok("a.xyz", "").ok).toBe(false);
  });

  it("rejects a name and type that disagree", () => {
    const result = ok("a.mp3", "audio/webm");
    expect(result.ok).toBe(false);
  });

  it("rejects empty and oversize files", () => {
    expect(ok("a.mp3", "audio/mpeg", 0).ok).toBe(false);
    expect(ok("a.mp3", "audio/mpeg", MAX_AUDIO_BYTES).ok).toBe(true);
    const big = ok("a.mp3", "audio/mpeg", MAX_AUDIO_BYTES + 1);
    expect(big.ok).toBe(false);
    if (!big.ok) expect(big.message).toContain("100 MB");
  });
});

describe("pickRecorderMimeType", () => {
  it("prefers webm opus", () => {
    expect(pickRecorderMimeType(() => true)).toBe("audio/webm;codecs=opus");
  });
  it("falls back to mp4 for Safari-like browsers", () => {
    expect(pickRecorderMimeType((t) => t === "audio/mp4")).toBe("audio/mp4");
  });
  it("returns undefined when nothing is supported", () => {
    expect(pickRecorderMimeType(() => false)).toBeUndefined();
  });
});

describe("recordingFileName", () => {
  it("uses the extension for the type", () => {
    const now = new Date("2026-12-03T10:20:30.123Z");
    expect(recordingFileName("audio/webm;codecs=opus", now)).toBe(
      "recording-2026-12-03T10-20-30-123Z.webm",
    );
    expect(recordingFileName("audio/mp4", now)).toMatch(/\.m4a$/);
    expect(recordingFileName("audio/ogg", now)).toMatch(/\.ogg$/);
  });
});
