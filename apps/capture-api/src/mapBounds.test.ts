import { describe, expect, it } from "vitest";

import { boundsFilterMode, parseBounds } from "./api-routes/mapBounds";

describe("parseBounds", () => {
  it("returns none when no bound parameters are provided", () => {
    expect(parseBounds({})).toEqual({ kind: "none" });
  });

  it("rejects partial, non-numeric, or inverted bounds", () => {
    expect(parseBounds({ west: "-116", south: "43" }).kind).toBe("invalid");
    expect(
      parseBounds({ west: "abc", south: "43", east: "-116", north: "44" }).kind,
    ).toBe("invalid");
    expect(
      parseBounds({ west: "10", south: "0", east: "5", north: "10" }).kind,
    ).toBe("invalid");
  });

  it("parses valid world and regional bounds", () => {
    expect(
      parseBounds({ west: "-180", south: "-90", east: "180", north: "90" }),
    ).toEqual({
      kind: "bbox",
      bounds: { west: -180, south: -90, east: 180, north: 90 },
    });
  });
});

describe("boundsFilterMode", () => {
  it("treats full-world bounds as unfiltered world mode", () => {
    expect(
      boundsFilterMode({ west: -180, south: -90, east: 180, north: 90 }),
    ).toBe("world");
  });

  it("uses geography mode for regional map viewports", () => {
    expect(
      boundsFilterMode({
        west: -116.26,
        south: 43.58,
        east: -116.15,
        north: 43.65,
      }),
    ).toBe("geography");
  });

  it("falls back to planar geometry mode for wide or polar spans", () => {
    expect(
      boundsFilterMode({ west: -170, south: -85, east: 170, north: 85 }),
    ).toBe("geometry");
    expect(
      boundsFilterMode({ west: -180, south: -90, east: 0, north: 0 }),
    ).toBe("geometry");
  });
});
