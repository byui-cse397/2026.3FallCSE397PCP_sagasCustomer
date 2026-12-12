//Run file with pnpm --filter @sagas/capture-api exec vitest run src/audioSignature.test.ts
import { describe, expect, it } from "vitest";

import { sniffAudioType } from "./api-routes/audioSignature";

const bytes = (...values: number[]) => new Uint8Array(values);
const text = (value: string) => new TextEncoder().encode(value);

describe("sniffAudioType", () => {
  it("recognises an mp3 with an ID3 tag", () => {
    expect(sniffAudioType(text("ID3\u0004\u0000rest"))).toBe("audio/mpeg");
  });

  it("recognises a bare mp3 frame", () => {
    expect(sniffAudioType(bytes(0xff, 0xfb, 0x90, 0x00))).toBe("audio/mpeg");
  });

  it("does not take AAC (ADTS) for mp3", () => {
    expect(sniffAudioType(bytes(0xff, 0xf1, 0x50, 0x80))).toBeNull();
  });

  it("recognises ogg", () => {
    expect(sniffAudioType(text("OggS\u0000\u0002"))).toBe("audio/ogg");
  });

  it("recognises webm", () => {
    expect(sniffAudioType(bytes(0x1a, 0x45, 0xdf, 0xa3, 0x01, 0x00))).toBe("audio/webm");
  });

  it("recognises mp4/m4a", () => {
    const header = bytes(0, 0, 0, 0x20, ...text("ftypM4A "));
    expect(sniffAudioType(header)).toBe("audio/mp4");
  });

  it("rejects wav, plain text and short input", () => {
    expect(sniffAudioType(text("RIFF....WAVEfmt "))).toBeNull();
    expect(sniffAudioType(text("this is not audio"))).toBeNull();
    expect(sniffAudioType(bytes(0xff))).toBeNull();
    expect(sniffAudioType(new Uint8Array())).toBeNull();
  });
});
