import { describe, expect, it } from "vitest";

import { describeRecorderError, describeUnsupported } from "./recorderErrors";

describe("describeUnsupported", () => {
  const ready = {
    isSecureContext: true,
    hasGetUserMedia: true,
    hasMediaRecorder: true,
  };

  it("returns null when recording can start", () => {
    expect(describeUnsupported(ready)).toBeNull();
  });

  it("explains the https and localhost rule first", () => {
    const message = describeUnsupported({ ...ready, isSecureContext: false });
    expect(message).toContain("https");
    expect(message).toContain("upload");
  });

  it("says when the browser has no recorder", () => {
    expect(
      describeUnsupported({ ...ready, hasMediaRecorder: false }),
    ).toContain("cannot record");
    expect(describeUnsupported({ ...ready, hasGetUserMedia: false })).toContain(
      "cannot record",
    );
  });
});

describe("describeRecorderError", () => {
  it("explains a blocked microphone", () => {
    expect(describeRecorderError({ name: "NotAllowedError" })).toContain(
      "blocked",
    );
    expect(describeRecorderError({ name: "SecurityError" })).toContain(
      "blocked",
    );
  });

  it("explains a missing microphone and offers the upload", () => {
    const message = describeRecorderError({ name: "NotFoundError" });
    expect(message).toContain("No microphone");
    expect(message).toContain("upload");
  });

  it("explains a microphone that is busy", () => {
    expect(describeRecorderError({ name: "NotReadableError" })).toContain(
      "Another app",
    );
  });

  it("falls back to a general message for anything else", () => {
    expect(describeRecorderError(new Error("boom"))).toContain(
      "Something went wrong",
    );
    expect(describeRecorderError("text")).toContain("Something went wrong");
    expect(describeRecorderError(undefined)).toContain("Something went wrong");
  });
});
