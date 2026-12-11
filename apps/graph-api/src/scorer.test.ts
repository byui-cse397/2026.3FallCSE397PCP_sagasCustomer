/**
 * Your scorer, checked against the rules.
 *
 *   pnpm --filter @sagas/graph-api test
 *
 * The rules are skipped until you delete the `.skip` below, which is the
 * first thing to do once `similarity` exists. After that, each failure names
 * what it thinks you got wrong, and the focus summary at the end of the run
 * shows which areas are thin. List the rules your scorer doesn't pass yet as
 * `pending` instead of putting the `.skip` back (the top of
 * `@sagas/fixtures/scoring/rules` shows how), so the rest keep running. Make them pass, then read your own scorer and
 * work out why it still isn't good enough. That gap is the project.
 */
import { describe } from "vitest";

import { runScoringRules } from "@sagas/fixtures/scoring/rules";

import { scorer } from "./scorer";

// Delete `.skip` once `similarity` exists. It's here so a red build means something is
// broken rather than something is unwritten.

describe("until the scorer exists", () => {
  runScoringRules("graph-api", scorer, {
    pending: [
      "keeps a dispute of the whole claim off every detail, and makes no new detail",
      "leaves the details inside a longer excerpt alone when someone replies to it",
      'still orders claims that differ only in how many people said "sounds right"',
      "counts a claim's relations only once the window it targets is transcribed",
      "counts the same thing said in another thread by another person as support",
      "values that independent thread above ten agreements inside one thread",
      "gives a thread leaning on the same evidence less than one that brings its own",
      "gives a word-for-word copy far less than an independent thread",
      "keeps a well-supported detail ahead of one dispute without evidence",
      "never lets disputes alone sink a supported detail below a detail nobody supports",
      "proposes a match when a claim in another thread says the same thing",
      "proposes a match when the same thing is worded differently",
      "finds the same thing in a reply deeper in another thread, and counts it",
      "values F, from a separate record, above ten agreements inside A's thread",
      "leaves calico and the bird still forming, below the road",
      "gives the fence, with a reason and no record, less than the road",
    ],
  });
});
