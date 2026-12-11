/**
 * Your scorer. This is the file the rules run against.
 *
 * `score` reads the graph for one place and returns a score for every claim
 * and every detail, each with the terms it is made of. `similarity` says how
 * alike two pieces of text are, from 0 to 1. The shapes are in
 * `@sagas/fixtures/scoring`, and the rules are in `rules.ts` beside them.
 *
 * Start with `similarity`: it is the smallest piece and five rules check it.
 * Then `score`. The relationships between claims are already in the graph,
 * because the people who wrote them chose their targets. Read those links
 * before you reach for the text.
 */
import { dampedCount } from "./Swarm";
import type { SwarmItem } from "./Swarm";

import type {
  ClaimNode,
  Scorer,
  ScoringGraph,
  ScoringResult,
} from "@sagas/fixtures/scoring";
import { detailsOf, repliesTo } from "@sagas/fixtures/scoring";

function term(
  family: "content" | "behavior",
  name: string,
  value: number,
) {
  return { family, name, value };
}

function total(terms: { value: number }[]): number {
  return terms.reduce((sum, item) => sum + item.value, 0);
}

/** A small history signal: fraction of this contributor's claims backed by
 * another contributor using a different source record in this graph. */
function trackRecord(graph: ScoringGraph, contributorId: string): number {
  const authored = graph.claims.filter((claim) => claim.contributorId === contributorId);
  if (authored.length === 0) return 0;
  const corroborated = authored.filter((claim) =>
    graph.claims.some(
      (reply) =>
        reply.target.claimId === claim.id &&
        reply.contributorId !== contributorId &&
        reply.sourceRecordId !== claim.sourceRecordId,
    ),
  ).length;
  return corroborated / authored.length;
}

function evidenceIds(claims: ClaimNode[]): string[] {
  return [...new Set(claims.flatMap((claim) => claim.evidence.map((item) => item.recordId)))];
}

function weightedCount(claims: ClaimNode[]): number {
  const items: SwarmItem[] = claims.map((claim) => ({
     id: claim.id,
     createdAt: claim.createdAt,
     text: claim.text,
  }));

  return dampedCount(items, (a, b) => scorer.similarity(a, b));
}

export const scorer: Scorer = {
  similarity(this: void, _a: string, _b: string): number {
  
    _a = _a.toLowerCase();
    _b = _b.toLowerCase();

    const _aArray = _a.split(" ");
    const _bArray = _b.split(" ");

    const sequenceCount = commonSequence(_aArray, _bArray);
    return sequenceCount / Math.min(_aArray.length, _bArray.length);
    //throw new Error("not implemented");

  },

  score(graph: ScoringGraph): ScoringResult {
    const claims = graph.claims.map((claim) => {
      const replies = repliesTo(graph, claim.id);
      const support = weightedCount(
        replies.filter(
           (reply) => reply.relation === "extension")
     );
     const disputes = weightedCount(
        replies.filter(
           (reply) => reply.relation === "dispute")
     );
      const behaviorValue = trackRecord(graph, claim.contributorId) * 0.2;
      const claimTerms = [
        term("content", "supporting_claims", support * 0.1),
        term("content", "disputing_claims", -disputes * 0.1),
        term("content", "evidence_records", evidenceIds([claim]).length * 0.1),
        term("behavior", "contributor_track_record", behaviorValue),
      ];

      const details = detailsOf(graph, claim.id).map(({ id, excerpt }) => {
        const relevant = replies.filter((reply) =>
          reply.target.details.length === 0 || reply.target.details.some(({ at }) =>
            typeof at === "object" && "text" in at && at.start <= excerpt.start && at.end >= excerpt.end,
          ),
        );
        const detailTerms = [
          term("content", "supporting_claims",
             weightedCount(
                relevant.filter(
                   (reply) => reply.relation === "extension"
                )
             ) * 0.1
          ),
       
          term("content", "disputing_claims",
             -weightedCount(
                relevant.filter(
                   (reply) => reply.relation === "dispute"
                )
             ) * 0.1
          ),
       
          term("content", "evidence_records",
             evidenceIds(relevant).length * 0.1
          ),
       
          term("behavior", "contributor_track_record",
             behaviorValue
          ),
       ];
        return {
          detailId: id,
          excerpt,
          score: total(detailTerms),
          terms: detailTerms,
          contested: false, //could implement a contested detail in the future as a stretch goal 
          claimIds: relevant.map((reply) => reply.id),
          evidenceRecordIds: evidenceIds(relevant),
        };
      });

      return {
        claimId: claim.id,
        score: total(claimTerms),
        terms: claimTerms,
        details,
      };
    });

    return { claims, matches: [] };
  },
};

 // Longest Common Sequence - comparing similar strings. Next step: character by character processing. Can give similarity points a boost if two
 // words are close enough (crossed / crosses) "crosses the roads" and "crossed the road." How can we determine they're the same? - use stemmer (what we'll do for now) / make own stemmer 
function commonSequence(a: string[], b: string[]): number {
  const lengths = Array.from({ length: a.length + 1 }, () =>
    Array<number>(b.length + 1).fill(0),
  );

  for (let i = 1; i <= a.length; i++) {
    const previousRow = lengths[i - 1];
    const currentRow = lengths[i];
    if (!previousRow || !currentRow) throw new Error("Invalid sequence table");
    for (let j = 1; j <= b.length; j++) {
      currentRow[j] = a[i - 1] === b[j - 1]
        ? (previousRow[j - 1] ?? 0) + 1
        : Math.max(previousRow[j] ?? 0, currentRow[j - 1] ?? 0);
    }
  }

  return lengths[a.length]?.[b.length] ?? 0;
}
