---
title: Unit Test Plan — Sagas experience layer
version: 0.9.0
status: In review
authors:
  - Ema Guillen (Platform), BYU–Idaho Experience team
last_updated: 2026-12-11
---

# Unit Test Plan

## Reference Information

- Project: Sagas experience layer, for Civum (fork `byui-cse397/2026.3FallCSE397PCP_sagasCustomer`)
- Version: 0.9, document `LTP-UNIT-5.0`; split from the Software Test Plan (STP 0.8)
- Student-project version: 5.0, the final course version (`655e66c`)
- Playbook baseline: Level Test Plan Template 0.7.1, `CSESWEngrPlaybook2026` `main`, `04-Project-Deliverables` at `53809dd`
- Master Test Plan: [MTP-5.0](./MASTER-TEST-PLAN.md)
- Responsible role: The story's developer writes the tests in the same pull request; its reviewer reads them before approving
- Issue: none of its own; each test came with the pull request of the story it covers, named in the [traceability record](./TRACEABILITY.md)

## Document Control

- Status: In review. Its content was approved as part of STP 0.7 by Michael Lingard in #88 (11 Dec)
- Authors: Ema Guillen
- Approvers: Michael Lingard (product owner)
- Last updated: 2026-12-11

## Objective and Scope

This level verifies the layer's functions and components on their own:
that each one behaves for every fixture state that applies, and that the
sponsor's product rules hold where they are decided (no score or tally, a
thin record is never a failure, an address is never shown). It covers the
landing page's build, the map and list, the place page and its panels, the
terms renderer, the settings for the other layers, the Worker entry and the
database warmer.

**Excluded:** anything that needs a page rendered over the read model, a
route, the database or another layer's code (the
[integration level](./INTEGRATION-TEST-PLAN.md)), and anything that needs a
real browser (the [system level](./SYSTEM-TEST-PLAN.md)). The sponsor's
shared packages are tested by their own suites.

## Test Items and Approach

White-box: each test knows the function or component it calls, and checks
what it returns or renders. 27 files, 193 tests in CI, plus the P4 checker's 60. Counts are test calls in the file; `it.each` counts once.

| Test ID | Requirement or feature                            | Inputs and conditions                                                                                                                                               | Expected result                                                                                                                                                                                                                                                                                                                                             | Status                                                                                |
| ------- | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| UT-01   | EXP-CON-04, EXP-DEL-03                            | `apps/landing/src/content.test.ts` (17 tests): The landing content in `src/content.ts`                                                                              | No organisation named but the contact address; invented example labelled; why before how; three steps; words to avoid; draft banner and `noindex` only while unapproved; exactly the approved copy                                                                                                                                                          | Passes in CI on `655e66c`                                                             |
| UT-02   | EXP-CON-04                                        | `apps/landing/src/copy-doc.test.ts` (12 tests): `src/content.ts` against `apps/web/LANDING-PAGE-COPY.md`                                                            | The page and `LANDING-PAGE-COPY.md` match field by field                                                                                                                                                                                                                                                                                                    | Passes in CI on `655e66c`                                                             |
| UT-03   | EXP-QUA-01, EXP-QUA-02                            | `apps/landing/src/render.test.ts` (11 tests): The rendered HTML of the page                                                                                         | Language and phone viewport; one `h1`, no skipped levels; skip link and landmarks; visible focus; no JavaScript; escaping                                                                                                                                                                                                                                   | Passes in CI on `655e66c`                                                             |
| UT-04   | EXP-CON-04                                        | `apps/landing/src/approval.test.ts` (7 tests): The release build with draft, approved and changed copy                                                              | Release build refuses a draft or changed copy; the fingerprint changes with any visible word                                                                                                                                                                                                                                                                | Passes in CI on `655e66c`                                                             |
| UT-05   | EXP-QUA-01, EXP-QUA-03                            | `apps/landing/src/tokens.test.ts` (2 tests): The landing colour tokens                                                                                              | Token colour pairs meet WCAG AA 4.5:1                                                                                                                                                                                                                                                                                                                       | Passes in CI on `655e66c`                                                             |
| UT-06   | EXP-DEL-03                                        | `apps/landing/src/build.test.ts` (1 test): A build into a temporary folder                                                                                          | The build writes `index.html` and `styles.css`                                                                                                                                                                                                                                                                                                              | Passes in CI on `655e66c`                                                             |
| UT-07   | EXP-MAP-01, -02, -04, -05, -10, -11, -13          | `apps/web/src/features/map/MapDiscovery.test.tsx` (25 tests): The six places at t0–t3, with a Mapbox stub, with no token, and with the map failing                  | Pins and list share the engraved icon and integrity text; after a place's page, the map's view, pin, filter and focus come back; the camera kept on Boise, with both boundary layers; address suggestions drop a pin, keep site pins, and an out-of-area result never moves the map; Mapbox session renewal; the list without a token or when the map fails | Passes in CI on `655e66c`                                                             |
| UT-08   | EXP-MAP-02, -03, -04                              | `apps/web/src/features/map/MapUnavailable.test.ts` (10 tests): Search text against names, other names, streets and the city; map areas, wrapped longitudes included | Integrity treatments distinct and described; search by name and other names, never street or city (D-01's fix); the area filter, wrapped longitudes included                                                                                                                                                                                                | Passes in CI on `655e66c`                                                             |
| UT-09   | EXP-MAP-03, -10, -12, EXP-CON-07                  | `apps/web/src/features/map/boiseDiscovery.test.ts` (8 tests): The fixture places and the Boise neighbourhood shapes; equal names; places without usable coordinates | Each place inside its neighbourhood, at the same spot on every load, spaced and strictly inside awkward shapes; equal public names numbered; places without usable coordinates kept in the list only; search never matches the city                                                                                                                         | Passes in CI on `655e66c`                                                             |
| UT-10   | EXP-MAP-08                                        | `apps/web/src/features/map/siteDiscovery.test.ts` (1 test): Slugs with and without a path separator                                                                 | A slug is one path segment                                                                                                                                                                                                                                                                                                                                  | Passes in CI on `655e66c`                                                             |
| UT-11   | EXP-QUA-01, EXP-UI-02                             | `apps/web/src/features/map/mapContrast.test.ts` (1 test): The map's text, link, label and focus colours on the paper colour                                         | Map text, links, marker labels and focus rings meet AA on the paper colour                                                                                                                                                                                                                                                                                  | Passes in CI on `655e66c`                                                             |
| UT-12   | EXP-CON-07                                        | `apps/web/src/features/site/sitePresentation.test.ts` (2 tests): Text containing an address, house numbers and longer words                                         | Hiding an address in text leaves lone house numbers and longer words whole                                                                                                                                                                                                                                                                                  | Passes in CI on `655e66c`                                                             |
| UT-13   | EXP-NAR-01, -02, -05, -08 to -12, EXP-REF-04, -05 | `apps/web/src/features/article/ArticleView.test.tsx` (12 tests): The corner shop and the freight depot at t0–t3                                                     | Sections in order; both disputed readings with attribution and reasoning; t0 records visible; collections; a page with nothing still valid; the freight depot at every moment; the French claim, its translations and the objection; the transcribed part and what still waits; the link preview, opening in a new tab                                      | Passes in CI on `655e66c`                                                             |
| UT-14   | EXP-NAR-03, -06, -11, EXP-REF-04                  | `apps/web/src/features/article/ClaimView.test.tsx` (9 tests): Claims with overlapping details, untranslated text, support and transcripts                           | Detail highlighting by position, merged overlaps, untranslated fallback; confidence and independent-record support; whether a transcript covers the cited part                                                                                                                                                                                              | Passes in CI on `655e66c`                                                             |
| UT-15   | EXP-NAR-03, EXP-NAR-04                            | `apps/web/src/features/article/PhraseClaims.test.tsx` (4 tests): The corner shop's passages and their spans                                                         | Phrases as buttons; claims by weight; extensions nested once                                                                                                                                                                                                                                                                                                | Passes in CI on `655e66c`                                                             |
| UT-16   | EXP-NAR-03, EXP-QUA-01                            | `apps/web/src/features/article/PhraseClaims.interaction.test.tsx` (2 tests): A phrase opened and closed by keyboard; a state change                                 | Closing returns focus; a state change closes the phrase                                                                                                                                                                                                                                                                                                     | Passes in CI on `655e66c`                                                             |
| UT-17   | EXP-NAR-06, EXP-CON-01                            | `apps/web/src/features/article/ConfidenceIndicator.test.ts` (5 tests): Claims with many, few or no `sounds_right` passovers and independent records                 | No agreement count, however many agreed; agreement never reported as corroboration; records counted, not people; silence is not doubt                                                                                                                                                                                                                       | Passes in CI on `655e66c`                                                             |
| UT-18   | EXP-NAR-06, EXP-MAP-04                            | `apps/web/src/features/site/IntegrityBadge.test.ts` (5 tests): Sites with sparse to rich records                                                                    | Sparse is "thin", never failure; never decreases                                                                                                                                                                                                                                                                                                            | Passes in CI on `655e66c`                                                             |
| UT-19   | EXP-CON-01                                        | `apps/web/src/features/site/IntegrityBadge.render.test.tsx` (1 test): The badge for each band                                                                       | Described in words without scores or counts                                                                                                                                                                                                                                                                                                                 | Passes in CI on `655e66c`                                                             |
| UT-20   | EXP-INT-01, EXP-CON-08                            | `apps/web/src/lib/layer-apis.test.ts` (15 tests): `SAGAS_CAPTURE_API` and `SAGAS_GRAPH_API` unset, set, and set to bad addresses                                    | Mocks by default; settings switch one layer at a time; never fall back; refuse bad addresses                                                                                                                                                                                                                                                                | Passes in CI on `655e66c`                                                             |
| UT-21   | EXP-DAT-10, EXP-CON-09                            | `apps/web/src/cloudflare/database-env.test.ts` (8 tests): A Worker environment with and without the Hyperdrive binding                                              | Hyperdrive string becomes `DATABASE_URL`; nothing without a binding                                                                                                                                                                                                                                                                                         | Passes in CI on `655e66c`                                                             |
| UT-22   | EXP-DEL-11                                        | `apps/web/src/cloudflare/search-engines.test.ts` (6 tests): Responses with each `SAGAS_SEARCH_ENGINES` value, status code and redirect                              | `X-Robots-Tag: noindex` on every response unless a deployment says `index`; status codes and redirects kept                                                                                                                                                                                                                                                 | Passes in CI on `655e66c`                                                             |
| UT-23   | EXP-CON-11, EXP-CON-09                            | `apps/db-warmer/src/warm.test.ts` (14 tests): A stubbed database client, succeeding and failing                                                                     | Read-only query; `now()` so Hyperdrive never caches; no fallback string; errors never repeat the connection string                                                                                                                                                                                                                                          | Passes in CI on `655e66c`                                                             |
| UT-24   | EXP-DEL-12                                        | `apps/db-warmer/src/config.test.ts` (8 tests): `wrangler.jsonc`, the README and the built bundle                                                                    | Cron listed; at most one trigger; no public address; Hyperdrive only; logs on; README matches; bundle size                                                                                                                                                                                                                                                  | Passes in CI on `655e66c`                                                             |
| UT-25   | EXP-DEL-12                                        | `apps/db-warmer/src/index.test.ts` (3 tests): The scheduled event, succeeding and failing                                                                           | Scheduled handler only; one log line; failures throw                                                                                                                                                                                                                                                                                                        | Passes in CI on `655e66c`                                                             |
| UT-26   | EXP-UI-01                                         | `packages/terms/src/index.test.ts` (4 tests): `docs/TERMS.md` and Markdown with unsupported parts and unsafe links                                                  | Terms render structurally; unsupported Markdown fails; unsafe links are not links                                                                                                                                                                                                                                                                           | Passes in CI on `655e66c`                                                             |
| UT-27   | EXP-QUA-05                                        | `.github/p4-test-worker/lib.test.mjs` (60 tests): Recorded Worker responses and timings                                                                             | The P4 checker's rules; runs in the test Worker's workflow, not in CI (temporary)                                                                                                                                                                                                                                                                           | Runs in the test Worker's workflow, not in CI; that workflow last ran on 10 Dec (#34) |

## Test Design and Procedures

- **Approach:** white-box. Each test calls one function or renders one
  component, with the fixture state or the setting named under "Inputs and
  conditions", and asserts the behaviour in "Expected result".
- **Risks addressed:** the privacy rule (`sitePresentation`,
  `boiseDiscovery`, `MapUnavailable`), the product rules on scores and thin
  records (`ConfidenceIndicator`, `IntegrityBadge`), approved copy
  (`approval`, `copy-doc`), accessibility (`render`, `tokens`, `mapContrast`,
  `PhraseClaims.interaction`), secrets (`warm`), and a wrong setting
  (`layer-apis`, `database-env`, `search-engines`).
- **Data:** the sponsor's fixtures (`packages/fixtures`), read in memory;
  no database.
- **How to run:** from the repository root, `pnpm test`; or one package,
  `pnpm --filter @sagas/web test`. The P4 checker:
  `node --test .github/p4-test-worker/lib.test.mjs`.
- **Pass or fail:** a test passes when every assertion in it holds. One
  failing test fails CI, and a failing CI blocks the merge.
- **Rule:** test behaviour, not markup (`AGENTS.md`).

## Environment and Data

Node 22 and pnpm 9; Vitest, with `react-dom/server` and happy-dom for
components. In CI, GitHub Actions `ubuntu-latest` (`ci.yml`). No network, no
database, no Mapbox token: the map tests use a stub.

## Results and Anomalies

- CI on `655e66c` passed: [run 48922774238](https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/actions/runs/48922774238), 11 Dec.
- Every pull request that changed these files passed CI before it merged.
- Anomalies found at this level: none open. The semester's defects (D-01,
  D-02, K-01) were found by the sponsor's review and the document review, not
  by a failing test. Tests now guard their fixes: UT-08 for D-01; UT-09 and
  UT-12 for part of D-02, with the rest at the integration level. All anomalies: the
  [master plan](./MASTER-TEST-PLAN.md#test-management).

Not covered at this level: the seed (Da2) and the read model's database code
(Da1), and `apps/ui-api`.

## Review

- [x] Scope and entry/exit criteria are defined (above, and in the master plan).
- [x] Cases trace to requirements or design (the SRS IDs in each row).
- [x] Functional and applicable non-functional risks are covered (risks addressed, above).
- [x] The selected test depth is justified by risk (the master plan's risk-based strategy).
- [x] Results and anomalies are recorded.
- [ ] Student review is complete: pending the review of the pull request that adds this plan.

## Reference

Tailored from the playbook's Level Test Plan Template (0.7.1), informed by
IEEE 829-2008 (superseded); this plan follows ISO/IEC/IEEE 29119-3:2021,
adapted. The playbook's Unit Test Plan Review Checklist expects tests of CRUD
operations and of each architecture tier; how this plan answers it is in the
[tailoring record](./TAILORING.md).
