
import { describe, expect, it } from "vitest";

import { clusterSwarms, dampedCount } from "./Swarm";
import type { SwarmItem } from "./Swarm";

// Swap in your real similarity once it's done: myScorer.similarity
const sim = (a: string, b: string): number =>
  a.toLowerCase() === b.toLowerCase() ? 1 : 0;

const T0 = Date.parse("2026-01-01T00:00:00Z");
const at = (minutes: number) => new Date(T0 + minutes * 60_000).toISOString();
const item = (id: string, minutes: number, text = "It opened in 1950."): SwarmItem => ({
  id,
  createdAt: at(minutes),
  text,
});

describe("swarm damping", () => {
  it("counts a lone claim as one", () => {
    expect(dampedCount([item("a", 0)], sim)).toBe(1);
  });

  it("counts a burst of identical claims as close to one", () => {
    const burst = Array.from({ length: 20 }, (_, i) => item(`b${i}`, i * 0.1));
    expect(dampedCount(burst, sim)).toBeLessThan(1.2);
  });

  it("counts the same claims spread over days as more than a burst", () => {
    const burst = Array.from({ length: 5 }, (_, i) => item(`b${i}`, i));
    const spread = Array.from({ length: 5 }, (_, i) => item(`s${i}`, i * 60 * 24));
    expect(dampedCount(spread, sim)).toBeGreaterThan(dampedCount(burst, sim));
  });

  it("does not group claims that say different things", () => {
    const mixed = [item("a", 0, "It opened in 1950."), item("b", 1, "A cat ran by.")];
    expect(clusterSwarms(mixed, sim)).toHaveLength(2);
    expect(dampedCount(mixed, sim)).toBe(2);
  });

  it("chains a slow drip into one swarm", () => {
    // Each is 8 minutes after the last, so each is inside a 10 minute window.
    const drip = [0, 8, 16, 24].map((m, i) => item(`d${i}`, m));
    expect(clusterSwarms(drip, sim)).toHaveLength(1);
  });

  it("gives the same answer whatever order the claims are listed in", () => {
    const items = [item("a", 0), item("b", 1), item("c", 500)];
    expect(dampedCount([...items].reverse(), sim)).toBe(dampedCount(items, sim));
  });
});
