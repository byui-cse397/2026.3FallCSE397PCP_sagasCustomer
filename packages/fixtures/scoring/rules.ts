/**
 * The rules a scorer has to obey, written against the graph.
 *
 *   import { runScoringRules } from '@sagas/fixtures/scoring/rules';
 *   runScoringRules('graph-api', myScorer);
 *
 * If your scorer doesn't pass some rules yet, list them as pending by name
 * rather than skipping the whole file:
 *
 *   runScoringRules('graph-api', myScorer, {
 *     pending: ['scores identical details 1'],
 *   });
 *
 * A pending rule still runs and is expected to fail, so it keeps your checks
 * green. Once it passes, it fails on purpose to tell you to take it off the
 * list. The focus summary lists pending rules separately, and doesn't count
 * them toward an area's label until your scorer passes them.
 *
 * Almost every rule compares one graph with another: this claim scores above
 * that one, adding this never lowers that. No rule pins a score; only the
 * similarity rules check the two ends of their 0 to 1 scale. The arithmetic is
 * yours, and no score is absolute: any input can be outweighed by enough of
 * the others.
 *
 * Each top-level block is an area of the model. At the end of a run the focus
 * summary counts, for each area, how many rules run, how many are still
 * placeholders (`it.todo`), and how many failed. A placeholder carries its context in the
 * comment above it. Some are questions nobody has answered, and answering them
 * is part of your work.
 *
 * Each block says what prompted its rules: the sponsor's email that set them
 * out to the intelligence layer, a section of `docs/CLOSED-QUESTIONS.md` or
 * `docs/DESIGN-QUESTIONS.md`, or the changelog entry that added them. If you think a rule is wrong, open a pull request
 * against this file with your reasoning. Every team is held to the same list.
 */
import { describe, expect, it } from "vitest";

import type { GraphBuilder } from "./build";
import type {
  ClaimScore,
  DetailScore,
  Scorer,
  ScoringGraph,
  ScoringResult,
} from "./graph";
import { graph } from "./build";
import { detailsOf, scoringResult } from "./graph";

const claimOf = (r: ScoringResult, id: string): ClaimScore => {
  const c = r.claims.find((x) => x.claimId === id);
  if (!c) throw new Error(`no score came back for claim ${id}`);
  return c;
};
const claimScore = (r: ScoringResult, id: string): number =>
  claimOf(r, id).score;
/** A detail is found by its claim and its words, the same words the reply chose. */
const detailResult = (
  r: ScoringResult,
  claimId: string,
  excerpt: string,
): DetailScore => {
  const d = claimOf(r, claimId).details.find(
    (x) => x.excerpt.text === excerpt,
  );
  if (!d)
    throw new Error(
      `no score came back for the detail "${excerpt}" of claim ${claimId}`,
    );
  return d;
};
const detailScore = (
  r: ScoringResult,
  claimId: string,
  excerpt: string,
): number => detailResult(r, claimId, excerpt).score;

/** Floating point arithmetic can wobble in the last digit. Nothing here cares about that. */
const EPSILON = 1e-9;

/**
 * The claim most rules start from: one person, one recording. A detail only exists
 * once another claim points at it, so two plain replies make "1950" and "Mill Road"
 * details of A.
 */
const base = (): GraphBuilder =>
  graph()
    .record("r1", { by: "p1", kind: "audio", transcribed: true })
    .claim("A", { by: "p1", source: "r1", text: "1950, Mill Road" })
    .claim("askYear", { by: "pa", source: "r1", text: "Are you sure of that?" })
    .extend("askYear", "A", "1950")
    .claim("askRoad", { by: "pb", source: "r1", text: "Which end of it?" })
    .extend("askRoad", "A", "Mill Road");

export interface ScoringRulesOptions {
  /**
   * Rules your scorer doesn't pass yet, each by its quoted title in this file,
   * without the prefix Vitest prints before it. A pending rule still runs, and
   * it's expected to fail, so it doesn't turn your checks red. When one starts
   * passing it fails on purpose, to tell you to take it off the list. A name
   * that matches no rule fails too, so a typo can't hide a rule.
   */
  pending?: readonly string[];
}

export function runScoringRules(
  name: string,
  scorer: Scorer,
  options: ScoringRulesOptions = {},
): void {
  const score = (g: ScoringGraph): ScoringResult => scorer.score(g);
  const pending = new Set(options.pending ?? []);
  const seen = new Set<string>();
  const rule = (title: string, fn: () => void): void => {
    seen.add(title);
    if (pending.has(title)) it.fails(`(pending) ${title}`, fn);
    else it(title, fn);
  };

  describe(`scoring rules: ${name}`, () => {
    describe("what comes back", () => {
      // Prompted by: the changelog entry of 15 October, which replaced the
      // count-based rules.
      rule("scores every claim and every detail with finite numbers", () => {
        const g = base()
          .claim("B", { by: "p2", source: "r1", text: "a calico" })
          .extend("B", "A", "Mill Road")
          .build();
        const r = score(g);
        for (const c of g.claims) {
          const cs = claimOf(r, c.id);
          expect(
            Number.isFinite(cs.score),
            `claim ${c.id} scored ${cs.score}`,
          ).toBe(true);
          for (const d of detailsOf(g, c.id)) {
            const s = detailScore(r, c.id, d.excerpt.text);
            expect(
              Number.isFinite(s),
              `detail "${d.excerpt.text}" of ${c.id} scored ${s}`,
            ).toBe(true);
          }
        }
      });

      // Terms are how anyone, you included, can see what a score is made of,
      // and later how the system's health is tracked. Prompted by: the same
      // changelog entry.
      rule("returns each score with the terms it is made of", () => {
        const r = score(base().build());
        expect(() => scoringResult.parse(r)).not.toThrow();
        expect(
          claimOf(r, "A").terms.length,
          "a score with no terms explains nothing",
        ).toBeGreaterThan(0);
      });

      // Prompted by: the sponsor, 1 November. A detail exists because something
      // points at it, so a claim nothing points at has no details yet.
      rule("gives no details to a claim nothing points at", () => {
        const r = score(
          graph()
            .record("r1", { by: "p1" })
            .claim("A", { by: "p1", source: "r1", text: "1950, Mill Road" })
            .build(),
        );
        expect(claimOf(r, "A").details).toEqual([]);
      });

      // Prompted by: the sponsor, 1 November. A result has to be able to say
      // what's behind a detail, so a page can show it.
      rule("lists the claims and evidence behind each detail", () => {
        const r = score(
          base()
            .record("photo", { by: "p5", kind: "image" })
            .claim("E", {
              by: "p5",
              source: "r1",
              text: "Here it is in a photo.",
              evidence: ["photo"],
            })
            .extend("E", "A", "Mill Road")
            .build(),
        );
        const road = detailResult(r, "A", "Mill Road");
        expect(road.claimIds).toEqual(expect.arrayContaining(["askRoad", "E"]));
        expect(road.evidenceRecordIds).toEqual(["photo"]);
      });

      rule("gives the same answer twice for the same graph", () => {
        const g = base().passovers("A", 3).build();
        expect(score(g)).toEqual(score(g));
      });

      // Prompted by: "no single term should consistently dominate". A term
      // that is the largest contributor everywhere means something is broken
      // or being gamed. Needs a varied set of cases to check, so it comes with
      // the worked examples.
      it.todo(
        "no single term is the largest contributor in almost every score",
      );
    });

    describe("similarity between details", () => {
      // This compares a detail's excerpt with what a claim in another thread
      // says, to find the same thing said independently. Prompted by: the
      // sponsor's email of 8 October. Longest common subsequence over words,
      // divided by the length of the shorter one. Synonyms are missed on purpose
      // for now ("crossed" and "ran across").
      rule("scores identical details 1", () => {
        expect(
          scorer.similarity("crossed the road", "crossed the road"),
        ).toBeCloseTo(1);
      });

      rule("scores a detail with words added in between as 1", () => {
        expect(
          scorer.similarity("crossed the road", "crossed over the road"),
        ).toBeCloseTo(1);
      });

      rule("ignores case", () => {
        expect(
          scorer.similarity("Crossed the Road", "crossed the road"),
        ).toBeCloseTo(1);
      });

      rule("scores unrelated details 0", () => {
        expect(
          scorer.similarity("crossed the road", "painted it blue"),
        ).toBeCloseTo(0);
      });

      rule("gives the same answer in either order", () => {
        const a = "a cat crossed the road that morning";
        const b = "the cat crossed over the road";
        expect(scorer.similarity(a, b)).toBeCloseTo(scorer.similarity(b, a));
      });

      // Prompted by: 8 October, "normalize tenses and plurals".
      it.todo(
        'treats "crosses the roads" and "crossed the road" as the same words',
      );
    });

    describe("words never carry weight", () => {
      // Weight comes mostly from evidence and independent support (the list of
      // what's fixed for every scorer, in docs/PHASE-2-INTELLIGENCE-LAYER.md), and
      // how often a word appears in the text adds nothing. Prompted by: the
      // sponsor, 28 October.
      const withText = (text: string): ScoringGraph =>
        graph()
          .record("r1", { by: "p1", kind: "audio", transcribed: true })
          .claim("A", { by: "p1", source: "r1", text })
          .build();

      rule("never raises a claim for repeating its own words", () => {
        const once = claimScore(score(withText("Mill Road, 1950")), "A");
        const repeated = claimScore(
          score(withText(`${"Mill Road ".repeat(15)}1950`)),
          "A",
        );
        expect(
          repeated,
          "repeating words in the text raised the claim. Weight comes from the graph, not from how often a word appears",
        ).toBeLessThanOrEqual(once + EPSILON);
      });

      rule("adds nothing for extra words in the claim text", () => {
        const plain = claimScore(score(withText("Mill Road, 1950")), "A");
        const wordy = claimScore(
          score(
            withText(
              "Mill Road, 1950. I remember it so well, and we all loved going there.",
            ),
          ),
          "A",
        );
        expect(
          wordy,
          "extra words in the text changed the score. The score comes from the graph",
        ).toBeCloseTo(plain);
      });
    });

    describe("targets", () => {
      // Every claim points at something, and the person writing it chose
      // what. Prompted by: the sponsor's emails of 7 and 12 October.
      const disputed = (): GraphBuilder =>
        base()
          .claim("C", { by: "p3", source: "r1", text: "It was 1960." })
          .dispute("C", "A", { at: "1950", to: "1960" }, "Mill Road wasn't built until 1958");

      rule("leaves the other details alone when one detail is disputed", () => {
        const before = detailScore(score(base().build()), "A", "Mill Road");
        const after = detailScore(score(disputed().build()), "A", "Mill Road");
        expect(after).toBeCloseTo(before);
      });

      rule("never raises the detail that was disputed", () => {
        const before = detailScore(score(base().build()), "A", "1950");
        const after = detailScore(score(disputed().build()), "A", "1950");
        expect(after).toBeLessThanOrEqual(before + EPSILON);
      });

      // Prompted by: the sponsor, 29 November. A detail's replies are the claims that
      // point at exactly its words, and a dispute needs no label beyond being one.
      rule("lists a dispute on the detail it points at, and on no other", () => {
        const r = score(disputed().build());
        expect(detailResult(r, "A", "1950").claimIds).toContain("C");
        expect(detailResult(r, "A", "Mill Road").claimIds).not.toContain("C");
      });

      rule("never lowers a detail because someone extended it", () => {
        const before = detailScore(score(base().build()), "A", "Mill Road");
        const after = detailScore(
          score(
            base()
              .claim("B", {
                by: "p2",
                source: "r1",
                text: "It was gravel then.",
              })
              .extend("B", "A", "Mill Road")
              .build(),
          ),
          "A",
          "Mill Road",
        );
        expect(after).toBeGreaterThanOrEqual(before - EPSILON);
      });

      // Prompted by: the sponsor, 1 November. A claim can point at part of a
      // record or part of a claim, and with no details it points at all of it.
      rule("treats an extension about the whole claim as making no new detail", () => {
        const g = base()
          .claim("B", {
            by: "p2",
            source: "r1",
            text: "My family ran it until the war.",
          })
          .extend("B", "A")
          .build();
        expect(claimOf(score(g), "A").details).toHaveLength(2);
      });

      // Prompted by: the sponsor, 3 November and 29 November. Sometimes the whole
      // claim is wrong, and a dispute can say so. It's about the whole claim, so it
      // makes no new detail and isn't listed on the details other claims made.
      rule("keeps a dispute of the whole claim off every detail, and makes no new detail", () => {
        const g = base()
          .claim("W", { by: "p3", source: "r1", text: "None of that happened." })
          .dispute("W", "A", undefined, "I lived there and it never did")
          .build();
        const r = score(g);
        expect(claimOf(r, "A").details).toHaveLength(2);
        expect(detailResult(r, "A", "1950").claimIds).not.toContain("W");
        expect(detailResult(r, "A", "Mill Road").claimIds).not.toContain("W");
      });

      // Prompted by: the sponsor, 3 November. "Sally bought a pink hat" disputed as
      // "Brandon bought a blue hat" is one claim pointing at two details.
      rule("lists one dispute on each detail it points at, and leaves the rest alone", () => {
        const hat = graph()
          .record("r1", { by: "p1" })
          .record("receipt", { by: "p3", kind: "document" })
          .claim("A", { by: "p1", source: "r1", text: "Sally bought a pink hat" })
          .claim("ask", { by: "p2", source: "r1", text: "Which store?" })
          .extend("ask", "A", "bought")
          .claim("D", {
            by: "p3",
            source: "r1",
            text: "Brandon bought a blue hat",
            evidence: ["receipt"],
          })
          .dispute(
            "D",
            "A",
            [
              { at: "Sally", to: "Brandon" },
              { at: "pink", to: "blue" },
            ],
            "I have the receipt",
          )
          .build();
        const r = score(hat);
        expect(detailResult(r, "A", "Sally").claimIds).toContain("D");
        expect(detailResult(r, "A", "pink").claimIds).toContain("D");
        expect(detailResult(r, "A", "bought").claimIds).not.toContain("D");
      });

      // Prompted by: the sponsor, 3 November. Words repeat, so a detail is where the
      // words are as well as what they are.
      rule("keeps the same words in two places as two details", () => {
        const g = graph()
          .record("r1", { by: "p1" })
          .claim("A", {
            by: "p1",
            source: "r1",
            text: "Built in 1950, rebuilt after the 1950 fire",
          })
          .claim("B", { by: "p2", source: "r1", text: "It was 1951." })
          .dispute("B", "A", { at: "1950", to: "1951", occurrence: 2 }, "the fire was in 1951")
          .claim("C", { by: "p3", source: "r1", text: "Which month?" })
          .extend("C", "A", "1950")
          .build();
        const details = detailsOf(g, "A");
        expect(details.map((d) => d.excerpt.start)).toEqual([33, 9]);
        const [second, first] = details;
        const results = claimOf(score(g), "A").details;
        const repliesOf = (id: string | undefined) =>
          results.find((d) => d.detailId === id)?.claimIds ?? [];
        expect(repliesOf(second?.id)).toContain("B");
        expect(repliesOf(first?.id)).not.toContain("B");
      });

      // Prompted by: the sponsor, 29 November. Details can overlap, and each stands
      // alone, so a reply to a longer excerpt isn't a reply to the details inside it,
      // and its weight doesn't reach them.
      rule("leaves the details inside a longer excerpt alone when someone replies to it", () => {
        const withReply = score(
          base()
            .record("photo", { by: "p2", kind: "image" })
            .claim("E", {
              by: "p2",
              source: "r1",
              text: "Here it is in a photo.",
              evidence: ["photo"],
            })
            .extend("E", "A", "1950, Mill Road")
            .build(),
        );
        const without = score(base().build());
        expect(detailResult(withReply, "A", "1950").claimIds).not.toContain("E");
        expect(detailScore(withReply, "A", "1950")).toBeCloseTo(detailScore(without, "A", "1950"));
        expect(detailScore(withReply, "A", "Mill Road")).toBeCloseTo(
          detailScore(without, "A", "Mill Road"),
        );
      });

      // Prompted by: "How do audio and video records hold their text?" in
      // docs/DESIGN-QUESTIONS.md. Open: whether what a claim points at in a record
      // counts the way a detail of a claim does.
      it.todo("treats what a claim points at in a record like a detail of a claim, or doesn't");
    });

    describe("evidence and volume", () => {
      // A record is a dense packet of score: a lot can be drawn from it. It
      // tends to outweigh a crowd of voices, and it is not absolute. Evidence
      // can mislead, and the popular reading is sometimes right. Prompted by:
      // the changelog entry that added these rules.
      rule("one attached record counts for more than one agreement", () => {
        const evidenced = score(
          base()
            .record("r2", { by: "p2", kind: "image" })
            .claim("X", {
              by: "p1",
              source: "r1",
              text: "It was definitely then.",
              evidence: ["r2"],
            })
            .build(),
        );
        const agreed = score(
          base()
            .record("r2", { by: "p2", kind: "image" })
            .claim("X", {
              by: "p1",
              source: "r1",
              text: "It was definitely then.",
            })
            .passover("X", "p2")
            .build(),
        );
        expect(claimScore(evidenced, "X")).toBeGreaterThan(
          claimScore(agreed, "X"),
        );
      });

      // "Sounds right" adds very little, but not nothing: a tree where nothing
      // else has happened still has to come out in an order. Prompted by:
      // `docs/CLOSED-QUESTIONS.md`, "affirmation duplicates a passover tier".
      rule('still orders claims that differ only in how many people said "sounds right"', () => {
        let b = graph();
        for (let i = 0; i < 5; i++) {
          b = b.record(`r${i}`, { by: `p${i}` }).claim(`blank${i}`, {
            by: `p${i}`,
            source: `r${i}`,
            text: `something ${i}`,
          });
        }
        for (let i = 0; i < 5; i++) b = b.passovers(`blank${i}`, i);
        const r = score(b.build());
        for (let i = 1; i < 5; i++) {
          expect(
            claimScore(r, `blank${i}`),
            `blank${i} should be above blank${i - 1}`,
          ).toBeGreaterThan(claimScore(r, `blank${i - 1}`));
        }
      });

      rule("keeps a claim with real support far above claims that only have agreement", () => {
        let b = graph()
          .record("rA", { by: "pA" })
          .record("photoA", { by: "pA2", kind: "image" })
          .claim("A", {
            by: "pA",
            source: "rA",
            text: "It opened in 1950.",
            evidence: ["photoA"],
          })
          .claim("A3", {
            by: "pA3",
            source: "rA",
            text: "My aunt worked there.",
          })
          .extend("A3", "A", "1950")
          .record("rB", { by: "pB" })
          .record("photoB", { by: "pB2", kind: "image" })
          .claim("B", {
            by: "pB",
            source: "rB",
            text: "It opened in 1951.",
            evidence: ["photoB"],
          });
        for (let i = 0; i < 3; i++) {
          b = b
            .record(`rb${i}`, { by: `pb${i}` })
            .claim(`blank${i}`, {
              by: `pb${i}`,
              source: `rb${i}`,
              text: `something ${i}`,
            })
            .passovers(`blank${i}`, 50);
        }
        const r = score(b.build());
        expect(
          claimScore(r, "A"),
          "two kinds of support should beat one",
        ).toBeGreaterThan(claimScore(r, "B"));
        for (let i = 0; i < 3; i++) {
          expect(
            claimScore(r, "B"),
            `fifty agreements lifted blank${i} past a claim with a record`,
          ).toBeGreaterThan(claimScore(r, `blank${i}`));
        }
      });

      // Prompted by: the sponsor, 1 and 3 November. Evidence backs what its claim
      // targets, so a reply's evidence raises the detail the reply points at and
      // leaves the others alone.
      rule("lets a reply's evidence raise the detail it targets and leave the others alone", () => {
        const withEvidence = score(
          base()
            .record("photo", { by: "p2", kind: "image" })
            .claim("E", {
              by: "p2",
              source: "r1",
              text: "Here it is in a photo.",
              evidence: ["photo"],
            })
            .extend("E", "A", "1950")
            .build(),
        );
        const without = score(base().build());
        expect(detailScore(withEvidence, "A", "1950")).toBeGreaterThan(
          detailScore(without, "A", "1950"),
        );
        expect(detailScore(withEvidence, "A", "Mill Road")).toBeCloseTo(
          detailScore(without, "A", "Mill Road"),
        );
      });

      // Prompted by: how hard a record is to fake, one of the ways this project
      // judges independence. A
      // dated photo near the site is harder to fake than a typed paragraph.
      it.todo(
        "a photo or document as evidence counts for more than a typed paragraph",
      );

      // Prompted by: "Recordings are cited and rendered by time window"
      // (decided 25 October). Until the window a claim targets has a transcript,
      // the part of its score that comes from the claim itself (its details and
      // its relations to other claims) isn't counted. Evidence and behavior
      // still are.
      rule("counts a claim's relations only once the window it targets is transcribed", () => {
        const withWindow = (transcribed: boolean) =>
          graph()
            .record("rec", {
              by: "pA",
              kind: "audio",
              transcribedWindows: transcribed ? [{ start: 0, end: 120 }] : [],
            })
            .claim("A", {
              by: "pA",
              source: "rec",
              window: { start: 18, end: 70 },
              text: "It opened in 1931.",
            })
            .claim("B", { by: "pB", source: "rec", text: "The first clerk." })
            .extend("B", "A", "1931")
            .build();
        expect(
          claimScore(score(withWindow(false)), "A"),
          "an extension counted before anyone could read what the claim says",
        ).toBeLessThan(claimScore(score(withWindow(true)), "A"));
      });

      // Prompted by: "no lower score for language or distance" (sponsor, 19
      // October). Many of the people this project is for moved away, or have
      // family history in another language. There's no field for where a
      // contributor lives, so distance can't lower a score; this checks
      // translation.
      rule("never scores a translated claim lower than the same claim given in English", () => {
        const g = (translated: boolean) =>
          base()
            .claim("B", {
              by: "p2",
              source: "r1",
              text: "That was the year.",
              translated,
            })
            .extend("B", "A", "1950")
            .build();
        expect(claimScore(score(g(true)), "B")).toBeGreaterThanOrEqual(
          claimScore(score(g(false)), "B"),
        );
      });

      // Prompted by: "How does a link become evidence?" in
      // docs/DESIGN-QUESTIONS.md. Decided: a link's weight comes from its
      // metadata and from independent people relying on it, never from its
      // domain. Links are records in contract 2.4.0. Open: whether a
      // page's content is captured, and what an uncaptured link counts for.
      it.todo(
        "weighs a link by its metadata and by independent people relying on it, never by its domain",
      );
    });

    describe("independence", () => {
      // Agreement from the same origin isn't support. Claims with the same source
      // record are one thread. S5 in apps/graph-api/BACKLOG.md covers the counting
      // part of this. Prompted by: the sponsor's email of 7 October (claim F).
      const independentBranch = (): GraphBuilder =>
        base().record("r2", { by: "p2", kind: "document" }).claim("F", {
          by: "p2",
          source: "r2",
          text: "a cat ran across Mill Road in 1950",
        });

      rule("counts the same thing said in another thread by another person as support", () => {
        const alone = detailScore(score(base().build()), "A", "1950");
        const supported = detailScore(
          score(independentBranch().build()),
          "A",
          "1950",
        );
        expect(supported).toBeGreaterThan(alone);
      });

      rule("values that independent thread above ten agreements inside one thread", () => {
        const branch = detailScore(
          score(independentBranch().build()),
          "A",
          "1950",
        );
        const agreed = detailScore(
          score(base().passovers("A", 10).build()),
          "A",
          "1950",
        );
        expect(branch).toBeGreaterThan(agreed);
      });

      rule("never lets one person corroborate themselves", () => {
        const alone = detailScore(score(base().build()), "A", "1950");
        const self = detailScore(
          score(
            base()
              .record("r2", { by: "p1", kind: "document" })
              .claim("F", { by: "p1", source: "r2", text: "It was 1950." })
              .build(),
          ),
          "A",
          "1950",
        );
        expect(self).toBeLessThanOrEqual(alone + EPSILON);
      });

      rule("counts two claims read from the same record as one source", () => {
        const alone = detailScore(score(base().build()), "A", "1950");
        const sameSource = detailScore(
          score(
            base()
              .claim("F", { by: "p2", source: "r1", text: "It was 1950." })
              .build(),
          ),
          "A",
          "1950",
        );
        expect(sameSource).toBeLessThanOrEqual(alone + EPSILON);
      });

      // Prompted by: the sponsor, 29 October. Once the scorer finds the same thing
      // said in another thread, it checks the records behind both. Two threads
      // leaning on one record look independent, with different people and
      // different source records, but the support behind them is that one record.
      const otherBranch = (evidence: string): number =>
        detailScore(
          score(
            graph()
              .record("r1", { by: "p1", kind: "audio", transcribed: true })
              .record("paper", { by: "p3", kind: "document" })
              .record("paper2", { by: "p4", kind: "document" })
              .claim("A", {
                by: "p1",
                source: "r1",
                text: "It opened in 1950.",
                evidence: ["paper"],
              })
              .claim("ask", { by: "pa", source: "r1", text: "Are you sure?" })
              .extend("ask", "A", "1950")
              .record("r2", { by: "p2", kind: "image" })
              .claim("F", {
                by: "p2",
                source: "r2",
                evidence: [evidence],
                text: "my grandmother's photo of the shop, taken in 1950",
              })
              .build(),
          ),
          "A",
          "1950",
        );

      rule("gives a thread leaning on the same evidence less than one that brings its own", () => {
        expect(
          otherBranch("paper"),
          "one newspaper page cited in two threads counted as two",
        ).toBeLessThan(otherBranch("paper2"));
      });

      rule("gives a word-for-word copy far less than an independent thread", () => {
        const alone = detailScore(score(base().build()), "A", "1950");
        const copy = detailScore(
          score(
            base()
              .record("r2", { by: "p2" })
              .claim("copy", {
                by: "p2",
                source: "r2",
                text: "1950, Mill Road",
              })
              .build(),
          ),
          "A",
          "1950",
        );
        const branch = detailScore(
          score(independentBranch().build()),
          "A",
          "1950",
        );
        expect(
          copy - alone,
          "a copy added as much as an independent account",
        ).toBeLessThan(branch - alone);
      });

      // Prompted by: the timing rule for independence. Similar claims landing within a
      // short window are treated as having one origin, which handles a bot
      // flood and a community session alike. The window is yours to design.
      it.todo("many similar claims arriving together count close to once");

      // Prompted by: independence being open to challenge. Different records count as
      // independent unless someone shows otherwise ("the 1962 newspaper
      // quoted the same neighbor"). There is no shape for that challenge yet.
      it.todo(
        "a successful challenge to independence removes the support it was giving",
      );
    });

    describe("disputes", () => {
      // Prompted by: the sponsor's email of 7 October. One new dispute should
      // not knock over a detail that has independent support.
      const wellSupported = (): GraphBuilder =>
        base()
          .record("photo", { by: "p5", kind: "image" })
          .claim("E", {
            by: "p5",
            source: "r1",
            text: "Here's the road in a photo.",
            evidence: ["photo"],
          })
          .extend("E", "A", "Mill Road")
          .record("r2", { by: "p2", kind: "document" })
          .claim("F", { by: "p2", source: "r2", text: "It was in 1950 or so." })
          .record("r6", { by: "p6", kind: "document" })
          .claim("G", { by: "p6", source: "r6", text: "A notice dated 1950." });

      rule("keeps a well-supported detail ahead of one dispute without evidence", () => {
        const r = score(
          wellSupported()
            .claim("D", { by: "p9", source: "r1", text: "It was 1960." })
            .dispute("D", "A", { at: "1950", to: "1960" }, "I lived next door")
            .claim("askD", { by: "pc", source: "r1", text: "Are you sure?" })
            .extend("askD", "D", "1960")
            .build(),
        );
        expect(detailScore(r, "A", "1950")).toBeGreaterThan(
          detailScore(r, "D", "1960"),
        );
      });

      rule("never raises a score because more people disputed it", () => {
        let previous = Infinity;
        for (let n = 0; n <= 4; n++) {
          let b = wellSupported();
          for (let i = 0; i < n; i++) {
            b = b
              .claim(`D${i}`, {
                by: `pd${i}`,
                source: "r1",
                text: `It was 196${i}.`,
              })
              .dispute(`D${i}`, "A", { at: "1950", to: `196${i}` }, "that is wrong");
          }
          const s = detailScore(score(b.build()), "A", "1950");
          expect(
            s,
            `${n} disputes scored higher than ${n - 1}`,
          ).toBeLessThanOrEqual(previous + EPSILON);
          previous = s;
        }
      });

      rule("never lets disputes alone sink a supported detail below a detail nobody supports", () => {
        let b = wellSupported()
          .record("rq", { by: "pq" })
          .claim("Q", { by: "pq", source: "rq", text: "It opened in 1949." })
          .claim("askQ", { by: "pc", source: "rq", text: "Are you sure?" })
          .extend("askQ", "Q", "1949");
        for (let i = 0; i < 5; i++) {
          b = b
            .claim(`D${i}`, {
              by: `pd${i}`,
              source: "r1",
              text: `It was 196${i}.`,
            })
            .dispute(`D${i}`, "A", { at: "1950", to: `196${i}` }, "that is wrong");
        }
        const r = score(b.build());
        expect(detailScore(r, "A", "1950")).toBeGreaterThan(
          detailScore(r, "Q", "1949"),
        );
      });

      // Prompted by: "I lived next door". A reason backed by a record can be
      // checked; a reason about who someone is can't. How the system checks it
      // is open. What holds already: a record carries more than a reason alone.
      rule("gives a dispute backed by a record more than one backed only by a reason", () => {
        const reasonOnly = score(
          base()
            .claim("D", { by: "p9", source: "r1", text: "It was a fence." })
            .dispute("D", "A", { at: "Mill Road", to: "a fence" }, "I lived next door")
            .build(),
        );
        const withRecord = score(
          base()
            .record("letter", { by: "p9", kind: "document" })
            .claim("D", {
              by: "p9",
              source: "r1",
              text: "It was a fence.",
              evidence: ["letter"],
            })
            .dispute(
              "D",
              "A",
              { at: "Mill Road", to: "a fence" },
              "a letter addressed there in 1950 mentions the fence",
            )
            .build(),
        );
        expect(claimScore(withRecord, "D")).toBeGreaterThan(
          claimScore(reasonOnly, "D"),
        );
      });
    });

    describe("matching across branches", () => {
      // Matching finds where the same thing is said in another thread, by
      // comparing a detail's excerpt with what the claims there say. For this
      // semester a match counts straight away, with the weight coming from the
      // records behind it. That's a temporary choice. Prompted by: the sponsor's
      // emails of 8 and 12 October, and 1 November.
      const found = (r: ScoringResult, a: string, b: string): boolean =>
        r.matches.some(
          (m) =>
            (m.claimId === a && m.matchesClaimId === b) ||
            (m.claimId === b && m.matchesClaimId === a),
        );

      rule("proposes a match when a claim in another thread says the same thing", () => {
        const r = score(
          base()
            .record("r2", { by: "p2", kind: "document" })
            .claim("F", { by: "p2", source: "r2", text: "1950" })
            .build(),
        );
        expect(found(r, "A", "F")).toBe(true);
      });

      rule("does not propose a match with something unrelated", () => {
        const r = score(
          base()
            .record("r2", { by: "p2" })
            .claim("U", { by: "p2", source: "r2", text: "painted it blue" })
            .build(),
        );
        expect(found(r, "A", "U")).toBe(false);
      });

      // Prompted by: "How do you tell whether a reply is about what it targets?" in
      // docs/DESIGN-QUESTIONS.md. A refinement for you to get to. Open: a claim saying "it
      // was not 1950" shares words with the detail, and it shouldn't make the detail stronger.
      it.todo("a denial in another thread isn't support");

      // Prompted by: the sponsor, 29 October. Independent accounts are worded
      // differently, so a match that only works on identical text misses them.
      rule("proposes a match when the same thing is worded differently", () => {
        const r = score(
          base()
            .record("r2", { by: "p2", kind: "document" })
            .claim("F", {
              by: "p2",
              source: "r2",
              text: "just past the Mill Road crossing",
            })
            .build(),
        );
        expect(
          found(r, "A", "F"),
          '"Mill Road" and "just past the Mill Road crossing" name the same place',
        ).toBe(true);
      });

      // Prompted by: the sponsor, 29 October. The same thing can turn up in a
      // reply far down another thread, and it still counts. Whether support
      // weakens with depth is open (under "How do you tell whether a reply is
      // about what it targets?" in docs/DESIGN-QUESTIONS.md), so this only
      // checks that it counts.
      rule("finds the same thing in a reply deeper in another thread, and counts it", () => {
        const alone = detailScore(score(base().build()), "A", "1950");
        const r = score(
          base()
            .record("r2", { by: "p2", kind: "image" })
            .claim("F", { by: "p2", source: "r2", text: "the corner shop" })
            .claim("G", { by: "p3", source: "r2", text: "That was 1950." })
            .extend("G", "F", "the corner shop")
            .build(),
        );
        expect(
          found(r, "A", "G"),
          "the match was missed below the top claim",
        ).toBe(true);
        expect(detailScore(r, "A", "1950")).toBeGreaterThan(alone);
      });
    });

    describe("graph shape", () => {
      // Prompted by: the sponsor, 15 October. A claim's place in the graph
      // isn't its number of replies. These come with the worked examples.
      it.todo(
        "ranks two claims with the same number of replies by what those replies carry",
      );
      it.todo(
        "lets support travel along extensions, and stops it going round a cycle",
      );

      // Prompted by: "How do you tell whether a reply is about what it targets?"
      // in docs/DESIGN-QUESTIONS.md. Pointing at an excerpt doesn't show a reply is
      // about it. Open: how to tell, and whether support weakens as it passes
      // through more links.
      it.todo(
        "gives little to a reply that isn't about the excerpt it targets",
      );

      // Prompted by: "How do you tell whether a reply is about what it
      // targets?" in docs/DESIGN-QUESTIONS.md. Open: how a reference (a date,
      // a place, a person, a record, typed inside a claim's text) gets added,
      // whether by the contributor, by a prompt, or by a suggestion the
      // contributor confirms.
      it.todo("reads the references in a reply and its target");

      // Prompted by: "Do all disagreements matter equally?" in
      // docs/DESIGN-QUESTIONS.md. Open: what decides how much a dispute
      // matters, and whether that reaches scoring at all.
      it.todo(
        "lets a disagreement that matters more count differently from a minor one",
      );
    });

    describe("worked example: four claims", () => {
      // Prompted by: the sponsor's email of 12 October. Claim 4 should help
      // claim 1 the most and claim 2 the least. Claim 3 leaves the year
      // contested and the rest of claim 1 alone.
      const said = "The Hendersons' cat crossed Mill Road in 1950.";
      const one = (): GraphBuilder =>
        graph()
          .record("r1", { by: "p1", kind: "audio", transcribed: true })
          .claim("c1", { by: "p1", source: "r1", text: said });
      const two = (b: GraphBuilder): GraphBuilder =>
        b
          .record("r2", { by: "p2" })
          .claim("c2", { by: "p2", source: "r2", text: said });
      const three = (b: GraphBuilder): GraphBuilder =>
        b
          .claim("c3", {
            by: "p3",
            source: "r1",
            text: "It was 1960. Mill Road wasn't built until 1958.",
          })
          .dispute("c3", "c1", { at: "1950", to: "1960" }, "Mill Road wasn't built until 1958");
      const four = (b: GraphBuilder): GraphBuilder =>
        b
          .record("photo", { by: "p4", kind: "image" })
          .claim("c4", {
            by: "p4",
            source: "r1",
            text: "Whiskers on Mill Road, in a photo.",
            evidence: ["photo"],
          })
          .extend("c4", "c1", "Mill Road");

      rule("claim 4 helps claim 1 more than claim 2 does", () => {
        const alone = claimScore(score(one().build()), "c1");
        const withTwo = claimScore(score(two(one()).build()), "c1");
        const withFour = claimScore(score(four(one()).build()), "c1");
        expect(withFour - alone).toBeGreaterThan(withTwo - alone);
      });

      rule("claim 3 leaves the road alone and does not raise the year", () => {
        const asked = (): GraphBuilder =>
          one()
            .claim("askYear", { by: "pa", source: "r1", text: "Are you sure?" })
            .extend("askYear", "c1", "1950")
            .claim("askRoad", { by: "pb", source: "r1", text: "Which end?" })
            .extend("askRoad", "c1", "Mill Road");
        const before = score(asked().build());
        const after = score(three(asked()).build());
        expect(detailScore(after, "c1", "Mill Road")).toBeCloseTo(
          detailScore(before, "c1", "Mill Road"),
        );
        expect(detailScore(after, "c1", "1950")).toBeLessThanOrEqual(
          detailScore(before, "c1", "1950") + EPSILON,
        );
      });
    });

    describe("worked example: the cat", () => {
      // Prompted by: the sponsor's email of 7 October, written out under "Two
      // worked examples" in docs/PHASE-2-INTELLIGENCE-LAYER.md. A to E all live
      // in one thread, built on record R. F comes from a separate record, and
      // nothing links it to A. G, the resolution, waits on "How should a
      // resolution be recorded?".
      const thread = (): GraphBuilder =>
        graph()
          .record("R", { by: "p1", kind: "audio", transcribed: true })
          .claim("A", {
            by: "p1",
            source: "R",
            text: "The cat crossed the road.",
          })
          .claim("B", { by: "p2", source: "R", text: "It was a calico." })
          .extend("B", "A", "The cat")
          .claim("C", { by: "p3", source: "R", text: "To catch a bird." })
          .extend("C", "A", "crossed");
      const withD = (g: GraphBuilder): GraphBuilder =>
        g
          .claim("D", { by: "p4", source: "R", text: "It was a fence." })
          .dispute("D", "A", { at: "the road", to: "a fence" }, "I lived next door");
      const withE = (g: GraphBuilder): GraphBuilder =>
        g
          .record("photo", { by: "p5", kind: "image" })
          .claim("E", {
            by: "p5",
            source: "R",
            text: "A photo of the cat on the road.",
            evidence: ["photo"],
          })
          .extend("E", "A", "the road");
      const withF = (g: GraphBuilder): GraphBuilder =>
        g.record("news", { by: "p6", kind: "document" }).claim("F", {
          by: "p6",
          source: "news",
          text: "a cat ran across the road that morning",
        });
      // Replies that make "a calico", "To catch a bird" and "a fence" details, so
      // they have a score to compare.
      const asked = (g: GraphBuilder): GraphBuilder =>
        g
          .claim("askB", { by: "pa", source: "R", text: "Are you sure?" })
          .extend("askB", "B", "a calico")
          .claim("askC", { by: "pb", source: "R", text: "Are you sure?" })
          .extend("askC", "C", "To catch a bird")
          .claim("askD", { by: "pc", source: "R", text: "Are you sure?" })
          .extend("askD", "D", "a fence");
      const all = (): ScoringGraph =>
        asked(withF(withE(withD(thread())))).build();

      rule("values F, from a separate record, above ten agreements inside A's thread", () => {
        const agreed = detailScore(
          score(withD(thread()).passovers("A", 10).build()),
          "A",
          "the road",
        );
        const independent = detailScore(
          score(withF(withD(thread())).build()),
          "A",
          "the road",
        );
        expect(independent).toBeGreaterThan(agreed);
      });

      rule("keeps the road stable through one dispute, with E and F behind it", () => {
        const start = detailScore(
          score(withD(thread()).build()),
          "A",
          "the road",
        );
        expect(detailScore(score(all()), "A", "the road")).toBeGreaterThan(
          start,
        );
      });

      rule("leaves calico and the bird still forming, below the road", () => {
        const r = score(all());
        const road = detailScore(r, "A", "the road");
        expect(road).toBeGreaterThan(detailScore(r, "B", "a calico"));
        expect(road).toBeGreaterThan(detailScore(r, "C", "To catch a bird"));
      });

      rule("gives the fence, with a reason and no record, less than the road", () => {
        const r = score(all());
        expect(detailScore(r, "D", "a fence")).toBeLessThan(
          detailScore(r, "A", "the road"),
        );
      });

      rule("keeps the dispute in the graph, scored like any other claim", () => {
        expect(claimOf(score(all()), "D").score).toBeGreaterThan(0);
      });
    });

    describe("profiles", () => {
      // Prompted by: the changelog entry of 15 October.
      // Behavior is scored and identity is not. What a profile has done
      // (its track record, the groups it has joined) is a behavior term.
      // Which behavior shows competence is yours to design. Ideas to test,
      // nothing more: records contributed that nobody challenged, claims
      // within a theme, how often their work is challenged or resolved, how
      // often their challenges turn up a real discrepancy, how well
      // corroborated and how disputed their claims are on average.
      it.todo(
        "two profiles with the same history can be swapped without changing any score",
      );
      it.todo(
        "a track record of claims that held up counts as a behavior term",
      );
    });

    describe("time", () => {
      // Prompted by: "Does a late dispute count for less?" in
      // `docs/DESIGN-QUESTIONS.md`. Time may matter through periods, which
      // are open, and through the swarming window. Age by itself adds nothing: an old claim with no
      // records gains no credibility for being old.
      it.todo("an old claim with no records gains nothing for its age");
      it.todo(
        "a dispute arriving after its period has closed counts differently",
      );
    });

    describe("open questions", () => {
      // Each of these is an open design question with no rule yet. The test
      // names what a rule would check, so the question shows up in your
      // focus summary until it's answered.
      // Prompted by: "How does a claim's place in the graph count toward its
      // score?" in docs/DESIGN-QUESTIONS.md. Open: what the structure counts
      // (the depth of paths is fine for a first, simple version) and how it
      // sits with the other terms. Agreement still never counts as support.
      it.todo(
        "a claim's place in the graph shows up as a named term in its score",
      );
      // Prompted by: "Should one claim hold more than one assertion?"
      // in docs/DESIGN-QUESTIONS.md.
      // Open: whether a claim with several assertions is split, and by whom.
      it.todo(
        "scores each assertion in a claim on its own, or treats the claim as one",
      );

      // Prompted by: "What should happen when someone repeats what's already here?"
      // in docs/DESIGN-QUESTIONS.md. Open: where a repeat goes, and whether matching
      // can suggest the thread a person would have picked.
      it.todo("suggests the existing thread when a new claim repeats one");

      // Prompted by: "Is the unit of work a task?" in docs/DESIGN-QUESTIONS.md. Decided,
      // and not in the contract yet: someone with only "not X" raises a challenge, and it
      // opens a task on the detail. Open: what a challenge looks like, and who sees the task.
      it.todo("opens a task on a detail when someone challenges it");

      // Prompted by: "How should a resolution be recorded?"
      // in docs/DESIGN-QUESTIONS.md.
      // Decided: a resolution is its own relation. Open: what it points at.
      it.todo(
        "lets a resolution raise both branches it reconciles without settling either",
      );

      // Prompted by: "How do you tell a good source from a bad one?"
      // in docs/DESIGN-QUESTIONS.md.
      // Open: no tier list of source types; how a source earns weight is the design.
      it.todo(
        "judges a source by what it carries and who independently relies on it",
      );

      // Prompted by: "Asking for a passover is honest, because leaving is free"
      // in docs/CLOSED-QUESTIONS.md, which closed "How to tell silence from doubt".
      // Decided: \"don't know\" and \"don't care\" are routing signals, never doubt.
      it.todo("never treats a claim nobody reacted to as a doubted claim");

      // Prompted by: "How do claims compare across languages?"
      // in docs/DESIGN-QUESTIONS.md.
      // Open: matching details across languages without penalizing either.
      it.todo("finds the same detail in claims given in different languages");

      // Prompted by: "How to record disagreement about meaning"
      // in docs/DESIGN-QUESTIONS.md.
      // Open: a disagreement about what words mean, not about facts.
      it.todo(
        "keeps a disagreement about meaning apart from a dispute about a fact",
      );

      // Prompted by: "How to tell a productive argument from a stuck one"
      // in docs/DESIGN-QUESTIONS.md.
      // Open: how long disagreement goes on is not evidence either way.
      it.todo(
        "tells a disagreement that is still gaining evidence from one going in circles",
      );

      // Prompted by: "Moderation without majority capture"
      // in docs/DESIGN-QUESTIONS.md.
      // Open: moderation must never become a vote.
      it.todo("never lets a majority bury a minority claim through reports");

      // Prompted by: "What groups claims together at a site?"
      // in docs/DESIGN-QUESTIONS.md.
      // Open: sections are the intelligence layer's to produce; grouping is open.
      it.todo(
        "groups claims into sections from the graph, not from words alone",
      );

      // Prompted by: "Can standing be inherited through vouching?"
      // in docs/DESIGN-QUESTIONS.md.
      // Open: vouching collides with \"the scorer reads what a profile has done\".
      it.todo(
        "never lets one profile's standing pass to another by vouching alone",
      );

      // Prompted by: "A person named in a claim versus a person with a profile"
      // in docs/DESIGN-QUESTIONS.md.
      // Open: a person mentioned in a claim is not a profile.
      it.todo("never links a person named in a claim to a profile by name");

      // Prompted by: "What happens when one detail turns out to be two people?"
      // in docs/DESIGN-QUESTIONS.md.
      // Open: splitting a detail without losing what was said about it.
      it.todo(
        "splits a detail that turned out to be two things and keeps its history",
      );

      // Prompted by: "A claim's text doesn't change once it's saved"
      // in docs/CLOSED-QUESTIONS.md.
      // Decided: it can't. A correction is a new claim, and it's still one telling.
      it.todo(
        "gives a correction from the same person no independent weight",
      );

      // Prompted by: "Is there a state between visible and hidden?"
      // in docs/DESIGN-QUESTIONS.md.
      // Open: quarantine keeps a thing visible and weightless while it is checked.
      it.todo("gives a quarantined claim no weight while it stays visible");

      // Prompted by: "Where does a record's weight as evidence live?"
      // in docs/DESIGN-QUESTIONS.md.
      // Decided: on the link between a claim and its evidence. Open: stored or worked out.
      it.todo(
        "weighs the same record differently as evidence for different claims",
      );

      // Prompted by: "Can someone dispute that two records are independent?"
      // in docs/DESIGN-QUESTIONS.md.
      // Decided: anyone can, with reasoning and evidence. Open: its shape.
      it.todo(
        "stops counting two records as independent once that is upheld as wrong",
      );
    });

    // A pending name that matches no rule is a typo, or a rule that was
    // renamed. The check reads the names when it runs, because by then Vitest
    // has collected every rule above.
    if (pending.size > 0) {
      it("lists only rules that exist as pending", () => {
        const unknown = [...pending].filter((t) => !seen.has(t));
        expect(
          unknown,
          "These pending names match no rule. Copy each name from the rule itself",
        ).toEqual([]);
      });
    }
  });
}
