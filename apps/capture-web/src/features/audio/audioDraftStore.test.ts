import { describe, expect, it } from "vitest";

import type { AudioDraft } from "./audioDraftStore";
import {
  createMemoryDraftStore,
  draftKey,
  isAudioDraft,
} from "./audioDraftStore";

function draft(overrides: Partial<AudioDraft> = {}): AudioDraft {
  return {
    blob: new Blob(["abc"], { type: "audio/webm" }),
    contentType: "audio/webm",
    filename: "recording.webm",
    source: "recording",
    note: "",
    language: "",
    savedAt: "2026-12-03T10:00:00.000Z",
    ...overrides,
  };
}

describe("draftKey", () => {
  it("is different for a different contributor or place", () => {
    expect(draftKey("a", "s1")).not.toBe(draftKey("b", "s1"));
    expect(draftKey("a", "s1")).not.toBe(draftKey("a", "s2"));
  });
});

describe("memory draft store", () => {
  it("says it will not survive a reload", () => {
    expect(createMemoryDraftStore().persistent).toBe(false);
  });

  it("saves, loads and clears one draft per contributor and place", async () => {
    const store = createMemoryDraftStore();
    const saved = draft();
    await store.save("guest-1", "site-1", saved);

    expect(await store.load("guest-1", "site-1")).toBe(saved);
    expect(await store.load("guest-1", "site-2")).toBeNull();
    expect(await store.load("guest-2", "site-1")).toBeNull();

    await store.clear("guest-1", "site-1");
    expect(await store.load("guest-1", "site-1")).toBeNull();
  });

  it("keeps the ids from a created record so a retry only repeats the upload", async () => {
    const store = createMemoryDraftStore();
    await store.save(
      "g",
      "s",
      draft({ created: { recordId: "r", mediaId: "m" } }),
    );
    expect((await store.load("g", "s"))?.created).toEqual({
      recordId: "r",
      mediaId: "m",
    });
  });

  it("replaces an earlier draft", async () => {
    const store = createMemoryDraftStore();
    await store.save("g", "s", draft({ note: "first" }));
    await store.save("g", "s", draft({ note: "second" }));
    expect((await store.load("g", "s"))?.note).toBe("second");
  });
});

describe("isAudioDraft", () => {
  it("accepts a complete draft", () => {
    expect(isAudioDraft(draft())).toBe(true);
  });

  it("rejects damaged entries", () => {
    expect(isAudioDraft(null)).toBe(false);
    expect(isAudioDraft("text")).toBe(false);
    expect(isAudioDraft({ ...draft(), blob: "not a blob" })).toBe(false);
    expect(isAudioDraft({ ...draft(), source: "other" })).toBe(false);
    const { filename: _filename, ...withoutName } = draft();
    expect(isAudioDraft(withoutName)).toBe(false);
  });
});
