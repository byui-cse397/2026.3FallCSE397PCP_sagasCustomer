/**
 * Checks the pending list in the rule runner, not anybody's scorer.
 *
 * A scorer that throws fails every rule, so with every rule listed as pending
 * the whole run should come back green. If a rule ever stops going through the
 * pending check, it fails here.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import type { Scorer } from "./graph";
import { runScoringRules } from "./rules";

const source = readFileSync(
  fileURLToPath(new URL("./rules.ts", import.meta.url)),
  "utf8",
);
const names = [
  ...source.matchAll(/\brule\(\s*(["'])((?:(?!\1).)+)\1/g),
].map((m) => m[2] ?? "");

const broken: Scorer = {
  score: () => {
    throw new Error("not a scorer");
  },
  similarity: () => {
    throw new Error("not a scorer");
  },
};

runScoringRules("pending list", broken, { pending: names });
