import { describe, expect, it } from "vitest";

import { mapApi } from "./mapApi";

describe("mapApi", () => {
  it("exports the live HTTP MapApi client methods", () => {
    expect(typeof mapApi.getNodes).toBe("function");
    expect(typeof mapApi.getPreview).toBe("function");
    expect(typeof mapApi.getSiteRecords).toBe("function");
  });
});
