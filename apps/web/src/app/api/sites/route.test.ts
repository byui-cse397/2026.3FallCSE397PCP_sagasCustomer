import { describe, expect, it, vi } from "vitest";

import type { GraphState } from "@sagas/contracts";
import type { DiscoverySite } from "@sagas/read-model/discovery";
import { publicSiteIdentity, withoutSiteAddress } from "@sagas/read-model/discovery";
import { loadWorld } from "@sagas/fixtures/acceptance";

import { GET as detail } from "./[slug]/route";
import { GET as list } from "./route";

vi.mock("@sagas/read-model", async () => {
  const { loadWorld, loadSiteState } =
    await import("@sagas/fixtures/acceptance");
  return {
    FIXTURE_STATES: ["t0", "t1", "t2", "t3"],
    listSites: (state = "t3") => loadWorld(state).map(({ site }) => site),
    getSiteState: loadSiteState,
  };
});

describe("public site responses", () => {
  it("returns only discovery fields in the list and the same safe sites in each narrative snapshot", async () => {
    const response = (await list().json()) as { sites: DiscoverySite[] };
    for (const stateId of ["t0", "t1", "t2", "t3"] as const) {
      for (const state of loadWorld(stateId)) {
        const { coordinates } = state.site;
        const { slug, name, id } = publicSiteIdentity(state.site);
        const result = await detail(
          new Request(
            `https://example.test/api/sites/${slug}?state=${stateId}`,
          ),
          {
            params: Promise.resolve({ slug }),
          },
        );
        expect(result.status).toBe(200);
        const body = (await result.json()) as Omit<GraphState, "site"> & {
          site: DiscoverySite;
        };
        expect(Object.keys(body.site).sort()).toEqual([
          "aka",
          "displayCoordinates",
          "id",
          "name",
          "neighbourhood",
          "slug",
        ]);
        expect(body.site).toEqual(
          response.sites.find((site) => site.slug === slug),
        );
        expect(body.site.displayCoordinates).not.toEqual(coordinates);
        expect(body.site.name).toBe(name);
        expect(body.records).toHaveLength(state.records.length);
        const serialized = JSON.stringify(body);
        expect(serialized).not.toMatch(/"capturedLocation"|"address"|"coordinates"/);
        const descriptions = JSON.stringify([
          ...body.records.map(({ note, text }) => ({ note, text })),
          ...body.collections.map(({ note }) => note),
        ]);
        expect(withoutSiteAddress(descriptions, state.site.address)).toBe(descriptions);
        const publicClaims = body.claims.map(({ claim }) => claim);
        expect(publicClaims.map(({ id: claimId, siteId }) => [claimId, siteId])).toEqual(
          state.claims.map(({ claim }) => [claim.id, id]),
        );
        const serializedClaims = JSON.stringify(publicClaims);
        expect(withoutSiteAddress(serializedClaims, state.site.address)).toBe(
          serializedClaims,
        );
        expect(body.compositions).toEqual(state.compositions);
        expect(body.claims.map(({ sourceRecord }) => sourceRecord.id)).toEqual(
          state.claims.map(({ sourceRecord }) => sourceRecord.id),
        );
      }
    }
  });

  it("publishes approved archive names with neutral slugs and identifiers", async () => {
    const json = await list().text();
    expect(json).not.toMatch(/coordinatePrecision|"address"|"coordinates"/);
    const { sites } = JSON.parse(json) as { sites: DiscoverySite[] };
    expect(sites.find(({ slug }) => slug === "shoe-repair")).toMatchObject({
      name: "1114 Hays Street", id: "site-shoe-repair",
    });
    expect(sites.find(({ slug }) => slug === "bakery")).toMatchObject({
      name: "1116 Hays Street", id: "site-bakery",
    });
    const response = await detail(
      new Request("https://example.test/api/sites/hays-1114"),
      { params: Promise.resolve({ slug: "hays-1114" }) },
    );
    expect(response.status).toBe(404);
  });
});
