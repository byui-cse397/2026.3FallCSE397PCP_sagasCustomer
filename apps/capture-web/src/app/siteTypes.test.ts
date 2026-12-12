import { describe, expect, it } from "vitest";

import { siteType } from "@sagas/contracts";

import { SITE_TYPE_OPTIONS, siteTypeLabel } from "./siteTypes";

describe("siteTypes", () => {
  it("lists every contract siteType option once with a non-empty label", () => {
    expect(SITE_TYPE_OPTIONS.map((opt) => opt.value)).toEqual(siteType.options);
    for (const opt of SITE_TYPE_OPTIONS) {
      expect(opt.label.trim().length).toBeGreaterThan(0);
    }
  });

  it("maps each siteType value to its display label", () => {
    for (const opt of SITE_TYPE_OPTIONS) {
      expect(siteTypeLabel(opt.value)).toBe(opt.label);
    }
  });
});
