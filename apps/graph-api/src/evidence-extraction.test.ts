import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import { claimReference, excerptIsIn } from "@sagas/contracts";

import { findReferences } from "./evidence-extraction";

/** what was found, as [kind, words] pairs in order, so a test reads like its scenario */
const found = (text: string) =>
  findReferences(text).map((r) => [r.kind, r.excerpt.text]);

describe("findReferences", () => {
  describe("the scenarios in S9", () => {
    it('suggests the date and the place in "It opened in 1948 on Mill Road"', () => {
      expect(found("It opened in 1948 on Mill Road")).toEqual([
        ["date", "1948"],
        ["place", "Mill Road"],
      ]);
    });

    it("gives the same words twice as two references, each at its own position", () => {
      const text = "Built in 1950, rebuilt after the 1950 fire.";
      expect(
        findReferences(text).map((r) => [r.excerpt.text, r.excerpt.start]),
      ).toEqual([
        ["1950", text.indexOf("1950")],
        ["1950", text.lastIndexOf("1950")],
      ]);
    });

    it("returns an empty list for text with nothing to find", () => {
      expect(findReferences("It was a calico.")).toEqual([]);
      expect(findReferences("")).toEqual([]);
    });
  });

  // Every claim in the example graphs, with what a person would mark in it
  describe("on the example graphs", () => {
    const files = [
      "example-graph.json",
      "cat-graph.json",
      "cases-graph.json",
      "corner-shop-graph.json",
    ];

    const expected: { text: string; refs: string[][] }[] = [
      // example-graph.json
      {
        text: "The Hendersons' cat crossed Mill Road in 1950.",
        refs: [
          ["person", "The Hendersons"],
          ["place", "Mill Road"],
          ["date", "1950"],
        ],
      },
      {
        text: "It was 1960. Mill Road wasn't built until 1958.",
        refs: [
          ["date", "1960"],
          ["place", "Mill Road"],
          ["date", "until 1958"],
        ],
      },
      {
        text: "Whiskers on Mill Road, in a photo.",
        refs: [["place", "Mill Road"]],
      },

      // cat-graph.json
      { text: "The cat crossed the road.", refs: [] },
      { text: "It was a calico.", refs: [] },
      { text: "To catch a bird.", refs: [] },
      { text: "It was a fence.", refs: [] },
      { text: "A photo of the cat on the road.", refs: [] },
      { text: "a cat ran across the road that morning", refs: [] },

      // cases-graph.json
      {
        text: "Sally bought a pink hat at the corner shop.",
        refs: [
          ["person", "Sally"],
          ["place", "corner shop"]
        ],
      },
      { text: "Which corner shop?", refs: [] },
      {
        text: "Brandon bought a blue hat.",
        refs: [["person", "Brandon"]],
      },
      {
        text: "Built in 1950, rebuilt after the 1950 fire.",
        refs: [
          ["date", "1950"],
          ["date", "1950"],
        ],
      },
      { text: "The fire was in 1951.", refs: [["date", "1951"]] },
      { text: "Which month was it built?", refs: [] },
      { text: "A girl played baseball in this lot every summer.", refs: [] },
      { text: "It was a boy, and he played soccer until he quit.", refs: [] },
      {
        text: "She says Hays, not Hayes.",
        refs: [
          ["place", "Hays"],
          ["place", "Hayes"],
        ],
      },

      // corner-shop-graph.json
      {
        text: "That's the shop on the corner of Fourth and Main, around 1950. The man in the doorway is the owner, Mr. Ferris.",
        refs: [
          ["place", "the corner of Fourth and Main"],
          ["date", "around 1950"],
          ["person", "Mr. Ferris"],
        ],
      },
      {
        text: "Mr. Ferris was my uncle. He ran that shop until the sixties.",
        refs: [
          ["person", "Mr. Ferris"],
          ["date", "until the sixties"],
        ],
      },
      { text: "It was 1956 or later.", refs: [["date", "1956 or later"]] },
      {
        text: "The sign reads FERRIS GROCERY. The previous owner of my house said it came down when the shop closed.",
        refs: [["place", "FERRIS GROCERY"]],
      },
    ];

    for (const { text, refs } of expected) {
      it(`finds what a person would in "${text}"`, () => {
        expect(found(text)).toEqual(refs);

        for (const r of findReferences(text)) {
          expect(() => claimReference.parse(r)).not.toThrow();
          expect(excerptIsIn(text, r.excerpt)).toBe(true);
        }
      });
    }

    // a new example claim has to get a row above
    it("has a row for every claim in the example graphs", () => {
      const rows = new Set(expected.map((row) => row.text));

      for (const file of files) {
        const path = fileURLToPath(new URL(`../${file}`, import.meta.url));
        const graph = JSON.parse(readFileSync(path, "utf8")) as {
          claims: { text: string }[];
        };
        for (const { text } of graph.claims) {
          expect(rows.has(text), `no row for "${text}" in ${file}`).toBe(true);
        }
      }
    });
  });
});
