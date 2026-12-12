import { describe, expect, it } from "vitest";

import { overlaps, whereabouts, whereaboutsOf } from "./whereabouts";

const basqueBlock: [number, number] = [-116.20331, 43.61533];

describe("whereabouts", () => {
  it("names the neighbourhood a point falls in, and gives bounds around the point", () => {
    const { neighbourhood, bounds } = whereabouts(basqueBlock);
    expect(neighbourhood).toEqual(expect.any(String));
    const [west, south, east, north] = bounds;
    expect(west).toBeLessThanOrEqual(basqueBlock[0]);
    expect(east).toBeGreaterThanOrEqual(basqueBlock[0]);
    expect(south).toBeLessThanOrEqual(basqueBlock[1]);
    expect(north).toBeGreaterThanOrEqual(basqueBlock[1]);
  });

  it("gives a point outside the city no name and its one-kilometre square", () => {
    expect(whereabouts([-100.123, 40.456])).toEqual({
      neighbourhood: null,
      bounds: [-100.13, 40.45, -100.12, 40.46],
    });
  });
});

describe("whereaboutsOf", () => {
  it("reads what a row stored", () => {
    expect(
      whereaboutsOf({ neighbourhood: "Somewhere", bounds: [1, 2, 3, 4], lng: 9, lat: 9 }),
    ).toEqual({ neighbourhood: "Somewhere", bounds: [1, 2, 3, 4] });
  });

  it("works them out from the true point for a row saved before they were stored", () => {
    expect(whereaboutsOf({ neighbourhood: null, bounds: null, lng: basqueBlock[0], lat: basqueBlock[1] })).toEqual(
      whereabouts(basqueBlock),
    );
  });
});

describe("overlaps", () => {
  it("matches boxes that share ground, edges included, and nothing else", () => {
    const box = { west: 0, south: 0, east: 1, north: 1 };
    expect(overlaps([0.5, 0.5, 2, 2], box)).toBe(true);
    expect(overlaps([1, 1, 2, 2], box)).toBe(true);
    expect(overlaps([1.1, 0, 2, 1], box)).toBe(false);
  });
});
