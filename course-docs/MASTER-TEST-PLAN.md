---
title: Master Test Plan — Sagas experience layer
version: 0.9.0
status: In review
authors:
  - Ema Guillen (Platform), BYU–Idaho Experience team
last_updated: 2026-12-11
---

# Master Test Plan

## Purpose and Scope

This plan sets the test strategy for the Sagas experience layer at
course version 5.0, the final release: what is tested at each level, which risks
decide how deeply, where the tests run, who is responsible, and where the
evidence is kept. The tests themselves are in the four level plans, and the
[traceability record](./TRACEABILITY.md) ties each SRS requirement to its
tests and their result.

**In scope:** the experience layer's own code and its deploy pipeline (the
test items below), against the sponsor's fixtures and the shared mocks of the
other two layers.

**Out of scope:**

- The content and intelligence layers' own code, and their real APIs: the site
  is tested against the mocks, because neither layer's API is running for the
  site to call.
- `packages/contracts` and `packages/fixtures` beyond the sponsor's own
  acceptance and contract tests, which run in CI. They are shared with two
  other universities and are not changed in this fork.
- Stories nobody took (SRS §6.1): their cases are written when someone takes
  them.
- Load and availability: the site is sized for a handful of visitors
  (EXP-QUA-05), so CPU per route is measured instead (TC-NFR-01).

## Document Control

- Document identifier: MTP-5.0
- Project: Sagas experience layer, for Civum (fork `byui-cse397/2026.3FallCSE397PCP_sagasCustomer`)
- Version: 0.9. It replaces the Software Test Plan (STP 0.8), which it splits into this plan, four level plans and the traceability record
- Student-project version: 5.0, the final course version (`655e66c`)
- Playbook baseline: Master Test Plan Template 0.7.1, `CSESWEngrPlaybook2026` `main`, `04-Project-Deliverables` at `53809dd`
- Status: In review. STP 0.7 was approved by Michael Lingard in #88 (11 Dec)
- Authors: Ema Guillen
- Approvers: Michael Lingard (product owner)
- Test manager or owner: Ema Guillen (Platform)
- Last updated: 2026-12-11
- Standard: ISO/IEC/IEEE 29119-3:2021, test documentation, adapted (see Reference)

### Revision History

| Date       | Version | Description of change                                                                                                                                                                                                                                                                                                                                          | Author      | Approval              |
| ---------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- | --------------------- |
| 2026-12-02 | STP 0.1 | First test plan: strategy, automated inventory, test cases                                                                                                                                                                                                                                                                                                     | Ema Guillen | Pending               |
| 2026-12-02 | STP 0.2 | After document review: CI results kept apart from acceptance; a disposition for all 95 requirements (§7); TC-UI-04, TC-MAP-08, TC-MAP-09; D-02                                                                                                                                                                                                                 | Ema Guillen | Pending               |
| 2026-12-02 | STP 0.3 | After confirmation review: TC-MAP-09 checks each response before searching it, covers `/api/sites/[slug]` and record locations, and looks for fields rather than street names; a Blocked result; EXP-MAP-02 partly verified; TC-PLT-09 records CI and the route walkthrough separately                                                                         | Ema Guillen | Pending               |
| 2026-12-02 | STP 0.4 | TC-MAP-09 needs a Mapbox token at build time and marks the map step Blocked without it; TC-PLT-10 checks routes the preview serves before M4                                                                                                                                                                                                                   | Ema Guillen | Pending               |
| 2026-12-02 | STP 0.5 | Vocabulary: "account" replaced with the service or ownership meant (Michael's review, #88)                                                                                                                                                                                                                                                                     | Ema Guillen | Pending               |
| 2026-12-11 | STP 0.6 | Rebased on `05e6603` (course version 4.0, cut early) and contract 2.9.0: cases for M4–M8, N6–N9, P7 and P9 (TC-MAP-07, -08, -10 to -12, TC-NAR-08 to -11, TC-PLT-10, TC-UI-05); TC-PLT-11 follows the README; recorded review runs added; automated inventory recounted; D-01 and K-01 closed, D-02 fixed in code, K-03 to K-05 added; dispositions reassessed | Ema Guillen | Pending               |
| 2026-12-11 | STP 0.7 | TC-MAP-09 run on the preview and passed: the case now covers the place pages and the freight depot at t1, searches a browser capture, and looks for fields as data; D-02 closed; EXP-CON-12 verified; raw source types added to K-02                                                                                                                           | Ema Guillen | Michael, #88 (11 Dec) |
| 2026-12-11 | STP 0.8 | Rebased on `655e66c` (course version 5.0, the code of release 2): §5 counts (`page.setting.test.tsx` new, `layout.test.tsx` and `scopeStyles.test.ts` grown); TC-PLT-02, TC-PLT-10, TC-PLT-11, TC-DAT-03, TC-MAP-07, TC-MAP-09 and TC-UI-05 updated; EXP-REF-06, -07, EXP-UI-07, EXP-DEL-13 and -14 evidence; K-02, K-04, K-05; §9                             | Ema Guillen | Pending               |
| 2026-12-11 | MTP 0.9 | Moved to the playbook's Master Test Plan template and split: the cases went to the four level test plans and the requirements coverage to the traceability record; risk-based strategy and responsibilities added                                                                                                                                              | Ema Guillen | Pending               |

## Test Levels

Static checks run before every level, in CI on every pull request: the
fixture drift check, `pnpm typecheck` and `pnpm lint`.

- **Unit Testing:** [Unit Test Plan](./UNIT-TEST-PLAN.md). Functions and
  components, white-box, in Vitest.
- **Integration Testing:** [Integration Test Plan](./INTEGRATION-TEST-PLAN.md).
  Pages and routes with the read model, the database and Hyperdrive, the
  mocks, and the content layer's screens.
- **System Testing:** [System Test Plan](./SYSTEM-TEST-PLAN.md). The whole
  site, locally and on the preview, plus the deploy pipeline, step by step.
- **Acceptance Testing:** [Acceptance Test Plan](./ACCEPTANCE-TEST-PLAN.md).
  The sponsor's review of what was delivered against each story's "done
  when".

### Test items

| Item                  | Version under test                                                                      | Notes                                                   |
| --------------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `apps/web`            | `655e66c`; live as `sagas-app-preview` at `test.sagasproject.org`                       | Next.js 16; run locally, on `/dev`, and on Workers      |
| `apps/landing`        | `655e66c`; live at `sagasproject.org`                                                   | Static page                                             |
| `apps/db-warmer`      | `655e66c`; live as `sagas-db-warmer`                                                    | Scheduled Worker                                        |
| `packages/read-model` | `655e66c`                                                                               | With `apps/ui-api`'s local database and seed; discovery |
| `packages/terms`      | `655e66c`                                                                               | Terms renderer                                          |
| Workflows             | `ci.yml`, `deploy-landing.yml`, `deploy-app.yml`, `db-warmer.yml`, `p4-test-worker.yml` | Pipeline behaviour                                      |

**Test data** is the sponsor's fixtures: six sites (the corner shop, the
freight depot, Gaskell's Lunch Counter, Hays Shoe Repair, Hays Bakery, the
Hoefer bench), each at four moments, t0 to t3. The two Hays places are
`hays-1114` and `hays-1116` in the fixtures; the site shows them at
`/sites/shoe-repair` and `/sites/bakery`. The corner shop and the freight
depot carry the hard cases; `packages/fixtures/acceptance/cases.ts` names the
site, state and subject for each.

## Risk-Based Strategy

Assessed on 11 December 2026, from the defects found during the semester and
the sponsor's product rules.

| Risk or failure mode                                                                                 | Impact                                                                          | Likelihood                                                  | Test depth or technique                                                                                                                                                        | Owner                                 | Residual risk decision                                                                                      |
| ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| A place's address, exact location or a record's location reaches the browser, so a home can be found | High: some places are homes, and once real data is used a leak cannot be undone | Happened twice (D-01, D-02)                                 | Deepest: unit tests of the masking, integration tests of every public route and page, and a system case that searches the answers and a browser capture (TC-MAP-04, TC-MAP-09) | Sam (M8), Canon (N6), Ema (TC-MAP-09) | Closed for the place itself. Whether contributors' own words are masked is the sponsor's decision (SRS G17) |
| The page shows a score, a vote tally or a passover count, or reads agreement as corroboration        | High: it breaks the sponsor's core product rule                                 | Medium: easy to add by accident                             | Unit tests of `ConfidenceIndicator` and `IntegrityBadge`; system case TC-NAR-07                                                                                                | Each story's developer                | Verified; no residual risk recorded                                                                         |
| A thin record is shown as a failure, an error or an empty state                                      | Medium                                                                          | Medium                                                      | Unit tests (`IntegrityBadge`, `ArticleView` at t0); TC-NAR-02                                                                                                                  | Each story's developer                | Verified                                                                                                    |
| A request goes over Workers Free's 10 ms CPU limit and is cut off                                    | Medium: a page fails to load                                                    | Measured: home page 9 ms median, `/dev` 26 ms (#34, 10 Dec) | System measurement after any change to a route (TC-NFR-01)                                                                                                                     | Ema                                   | Accepted by the sponsor: sized for a handful of visitors (#11, 25–27 Nov)                                   |
| A deploy publishes the wrong commit or data that does not match the fixtures                         | High: the preview misleads the sponsor and the other layers                     | Low: guarded on every run                                   | The pipeline's own checks on every deploy: newest-commit guard, routes, `noindex`, 25 data responses against the fixtures (TC-PLT-02, TC-PLT-10)                               | Ema                                   | Rollback steps are written but not yet run (TC-PLT-10, step 5)                                              |
| The hosted database pauses (Supabase Free)                                                           | Medium: the preview's data stops                                                | Happened once (Nov)                                         | System case for the warmer (TC-PLT-06)                                                                                                                                         | Ema                                   | Known: the warmer's runs are near the CPU limit; only the sponsor can resume a paused project               |
| A secret (database string, deploy token, a Mapbox secret token) is committed or printed              | High                                                                            | Low                                                         | TC-NFR-03; unit tests that errors never repeat the connection string; the deploy refuses a non-public Mapbox token                                                             | Ema                                   | Known: the preview's public Mapbox token has no URL restrictions (Ema's note on #11, 7 Dec)                 |
| The landing page shows words the sponsor did not approve                                             | Medium                                                                          | Low                                                         | Unit tests: the release build refuses changed copy; the page and `LANDING-PAGE-COPY.md` match field by field                                                                   | Ema, Michael                          | Verified                                                                                                    |
| The mocks differ from the other layers' real APIs                                                    | Medium                                                                          | Unknown until a real API runs                               | Integration tests against the mocks; re-run the affected cases when a setting switches to a real API                                                                           | Ema (Da12)                            | Open until a real API is used (SRS G06)                                                                     |
| A reader using only a keyboard or a screen reader cannot use the map, the list or a page             | High for those readers                                                          | Medium: no automated accessibility scan runs in CI          | Unit contrast and keyboard tests; system cases TC-NFR-02 and TC-MAP-02                                                                                                         | Each story's developer                | Open: the phone and screen-reader checks for M5, M6 and B2 have no recorded result                          |
| A contract change upstream breaks the layer                                                          | High                                                                            | Low: the fork syncs on purpose                              | The upstream contract watch opens an issue; CI's fixture drift check and the sponsor's acceptance tests run on every sync                                                      | Ema (syncs)                           | Verified on each sync                                                                                       |
| No browser runs the site end to end automatically                                                    | Medium                                                                          | —                                                           | Manual system cases at each version cut                                                                                                                                        | Each story's developer                | Accepted by the team: the cases are written step by step and run by hand                                    |

**Why this depth.** Privacy gets the most testing at every level, because a
leak of a home's location cannot be taken back once real places are used, and
it happened twice with invented data. Deploys check themselves on every run,
because they run unattended. Accessibility and usability rely on manual cases,
because no automated scan runs in CI and the usability session (De8) has not
happened.

**Assumptions:** fixture data only, on the preview and in the hosted database
(EXP-CON-03); the other layers through their mocks.

**Triggers for more testing:** real place data; a layer switched to its real
API; any change to a route (TC-NFR-01); a new contract version; the public
site's first deploy from upstream (TC-PLT-11).

**Who accepts residual risk:** the sponsor, Stanton Dobson, for hosting, cost
and the product rules; the product owner, Michael Lingard, for the rest.

## Strategy and Responsibilities

| Test level  | Objective                                                                                                                             | Responsible role                                                                         | Required evidence                                                                                                       |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Unit        | Verify components: each function and component behaves for every fixture state that applies                                           | The story's developer writes the tests in the same pull request; the reviewer reads them | CI green on the pull request and on `main`                                                                              |
| Integration | Verify interactions: pages and routes with the read model, the database through Hyperdrive, the mocks and the content layer's screens | The story's developer; Platform (Ema) for the hosted database                            | CI; recorded runs on issues (#34)                                                                                       |
| System      | Verify the complete system, locally and on the preview, and the pipeline that publishes it                                            | The story's developer runs the case; the reviewer runs it again before approving         | A run written down with its result in a pull request review or an issue, and linked from its case; deploy run summaries |
| Acceptance  | Validate intended use and customer needs                                                                                              | The product owner (Michael) shows the work; the sponsor (Stanton) accepts it             | The sponsor's written approval (#11, #67, #75, #106) or his merge upstream                                              |

The rule from `AGENTS.md`: test behaviour, not markup. "A thin record is never
described as failing" is worth a test; "this div has this class" is not.

## Risks, Environments, and Tools

**Integrity.** Tests use the sponsor's fixtures only. The hosted database
holds the fixtures and nothing else, loaded with Da2's seed by a person, never
by an agent (`AGENTS.md`).

**Environments.**

| Environment | Set-up                                                                                                                                                                    |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Local       | Node 22, pnpm 9, Docker; `pnpm --filter @sagas/ui-api db:up` and `db:seed`; `pnpm dev:web`; Mapbox token optional (see the [Installation Guide](./INSTALLATION-GUIDE.md)) |
| CI          | GitHub Actions `ubuntu-latest`, `ci.yml`                                                                                                                                  |
| Cloudflare  | The sponsor's Cloudflare: `sagas-landing`, `sagas-db-warmer`, and the preview `sagas-app-preview` at `test.sagasproject.org` (since 7 Dec)                                |

Browsers and phone sizes that define acceptance are not decided (SRS G09).
Until they are, manual cases run in a current desktop browser and on one
phone.

**Tools.** Vitest, with `react-dom/server` and happy-dom for components; the
sponsor's acceptance tests (`pnpm acceptance`); GitHub Actions; Wrangler;
`curl`; the browser's developer tools (network capture as a HAR file); the
Supabase SQL editor, read-only.

**Automation.** CI runs the static checks and the automated tests on every
pull request, and a failure blocks the merge. The deploy workflows check their
own result on every run.

**Entry and exit criteria.**

- **A pull request** is ready for review when CI is green and its story's
  case passes against every fixture state that applies.
- **A story is done** when its "done when" is met, its case passes, and the
  sponsor has seen it at a specification meeting where the story asks for
  that.
- **A course version** is cut when its week ends, or earlier when a deadline
  or a release needs it (4.0 and 5.0); its VDD lists the evidence.
- **A release** goes upstream when the release branch is made and its tests
  pass (`docs/WORKING-TOGETHER.md`).

**Coverage by quality.**

| Quality       | Where it is tested                                                                                               |
| ------------- | ---------------------------------------------------------------------------------------------------------------- |
| Security      | TC-NFR-03; the warmer's tests (read-only query, no connection string in errors); the deploy's Mapbox token check |
| Performance   | TC-NFR-01, on Workers (#34)                                                                                      |
| Usability     | TC-MAP-10 (the list on a phone); the De8 session has not happened                                                |
| Reliability   | TC-PLT-06 (the warmer); the deploy's newest-commit guard and data check (TC-PLT-10)                              |
| Compatibility | One desktop browser and one phone, until SRS G09 is decided                                                      |
| Accessibility | Contrast tests (landing page, map); keyboard tests (map, phrases); TC-NFR-02; screen-reader runs pending         |
| Privacy       | TC-MAP-04, TC-MAP-09; the route and page tests that no address or coordinates leave the server                   |

## Test Management

**Deliverables:** this plan, the four level plans, the
[traceability record](./TRACEABILITY.md), the anomaly list below, and each
VDD's Engineering Evidence table.

**Reporting.** A result is written down where the work is reviewed: in the
pull request review or on the issue, with the commit it ran against, and
linked from its case. Each VDD collects the evidence for its version.

**Anomalies.** Raise a new anomaly as an issue in the fork, add it here with
its ID, and link the fixing pull request when it closes.

| ID   | Summary                                                                                                                                                                                                                                                                                                                                                                                                                                              | Requirement                      | Found                                                | Owner                  | Status                                                                                                                                                                         |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- | ---------------------------------------------------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| D-01 | The list's search matched a place's address and the list showed it; the placeholder offered address search.                                                                                                                                                                                                                                                                                                                                          | EXP-MAP-03, EXP-CON-07           | Sponsor, #67, 20 Nov; code at `c0cbc4e`              | Sam                    | **Fixed in 4.0** (#89, #90); TC-MAP-04 passed on `1f66813` (3 Dec). Release 1 upstream keeps it until release 2 merges                                                         |
| D-02 | At `c0cbc4e`, full place records reached the browser: each `Site`, with its `address` and `coordinates`, went to the client component `MapDiscovery`; `/api/sites` returned full `Site` objects and `/api/sites/[slug]` the whole state, records' `capturedLocation` included; pins were drawn at `site.coordinates`.                                                                                                                                | EXP-CON-12 (derived), EXP-MAP-12 | Document review, 2 Dec; code at `c0cbc4e`            | Sam (M8), Canon (#105) | **Closed in 4.0**: fixed by #90, #101 and #105; TC-MAP-09 passed on the preview on 11 Dec (`05e6603`). Whether contributors' words that match an address are masked is SRS G17 |
| K-01 | Pins and list entries linked to `/sites/<slug>`, which did not exist.                                                                                                                                                                                                                                                                                                                                                                                | EXP-MAP-01, EXP-MAP-08           | Sponsor, #59, 12 Nov                                 | Sam                    | **Closed in 4.0** by M4 (#89)                                                                                                                                                  |
| K-02 | Unfinished panels. `DetailDisputes` shows C2's placeholder text ("TODO: 1 contested detail(s), …") under every claim with a disputed detail that `ClaimView` shows, so it is visible on the freight depot's page, the preview included (seen 11 Dec). `SourcePanel` shows the source type's raw value (`community_oral`, `family_oral`, `firsthand`) and not the claim's date. `VersionTimeline` is an unused stub. `TranslationPanel` is done (N7). | EXP-NAR-05, EXP-REF-01           | Code at `05e6603` and `655e66c`; the preview, 11 Dec | —                      | Known; C2 and C3 not taken. Release 2 carries it                                                                                                                               |
| K-03 | Map icons are chosen per place (`siteIllustration(slug)`), not from the optional `site.type` that contract 2.9.0 adds.                                                                                                                                                                                                                                                                                                                               | EXP-MAP-04                       | #99's follow-ups, 7 Dec                              | Sam (M3)               | Known                                                                                                                                                                          |
| K-04 | The freight depot's page shows neither an unreviewed report nor an upload still processing.                                                                                                                                                                                                                                                                                                                                                          | EXP-REF-06, EXP-REF-07           | N6 (#105); questions on #11, 9 Dec                   | —                      | Answered on #11 (11 Dec): a reported record stays off the public page; a processing upload shows as being prepared. Not built; not needed in release 2                         |
| K-05 | At `/contribute`, the content layer's audio cannot be saved or played on the preview: the capture mock has no `/records/audio` routes, and their player links to `/api/records/audio/<id>/file`, which the site's fetch rerouting cannot redirect. Their styles were restored by #112. Whether their map shows pins against the mock was not checked after #111.                                                                                     | EXP-UI-07                        | #104, 8 Dec; #111, 11 Dec                            | —                      | Known                                                                                                                                                                          |

**Configuration control.** Every result names the commit it ran against.
Course versions are cut at named commits (VDD index), and the documents
describe 5.0 at `655e66c`.

**Suspension and resumption.** Hosted tests (TC-DAT-03, TC-PLT-05, TC-PLT-06,
TC-NFR-01) stop if the Supabase project pauses; only the sponsor can resume
it. They resume when the warmer's next run logs `warmed`.

**Schedule.** Automated tests on every pull request. A story's case before its
review. Manual cases again at each version cut. Sponsor reviews at the
specification meetings, every other Friday.

**Staffing and training.** Each teammate tests their own stories, and the
reviewer re-runs the case. There was no separate training: `AGENTS.md`
("Before every commit") and the [Developer Guide](./DEVELOPER-GUIDE.md) say
how to run every check.

**Approval criteria.** A version of this plan is approved by a teammate's
review of its pull request. A story's tests are approved by the review of the
pull request that delivers it.

### Test summary at 5.0

| What                                                                | Result                                                                                                                                        |
| ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| CI on `655e66c` (fixture drift, typecheck, lint, acceptance, tests) | Passed, 12 Dec 03:04 UTC (11 Dec, 20:04 Mountain); on `05e6603` (4.0) passed 10 Dec, 23:33 Mountain                                           |
| Landing deploy on `655e66c`                                         | Passed                                                                                                                                        |
| Preview deploy on `655e66c` (TC-PLT-10)                             | Passed: HTTP 200 and `noindex` on both addresses, `/dev` and `/contribute` 200, all 25 data responses matching the fixtures (run 48922915873) |
| Release 1 branch (TC-PLT-09)                                        | CI checks passed, 93 web tests; route walkthrough reported as passed, routes not listed (#87, 2 Dec)                                          |
| Hosted cases (TC-PLT-05, TC-PLT-06, TC-DAT-03, TC-NFR-01)           | Passed 21 Nov to 10 Dec                                                                                                                       |
| Recorded manual runs                                                | TC-DAT-01 (#20), TC-DAT-02 (#45), TC-UI-01 (#71), TC-MAP-04 and TC-MAP-07 (#89); TC-MAP-09 on the preview (11 Dec, after the cut)             |
| Manual cases at the 4.0 and 5.0 cuts                                | Not run as a set: both were cut early, 4.0 because the documents are due 12 Dec and 5.0 at release 2, the day before                          |
| Expected failures                                                   | None. TC-MAP-09 passed on the preview on 11 Dec, so D-02 is closed                                                                            |
| Requirement acceptance                                              | Separate from the CI results above: see the [traceability record](./TRACEABILITY.md) (32 verified, 29 partly verified, 0 failing of 95)       |

## Traceability and Review

- **Requirements:** [SRS](./Sagas-Experience-SRS-draft.md). Each case and each
  automated test names the requirements it covers.
- **Design:** [SDD §6.1](./SDD.md#61-traceability), traceability.
- **Level plans:** [unit](./UNIT-TEST-PLAN.md),
  [integration](./INTEGRATION-TEST-PLAN.md), [system](./SYSTEM-TEST-PLAN.md),
  [acceptance](./ACCEPTANCE-TEST-PLAN.md).
- **Results and dispositions:** the [traceability record](./TRACEABILITY.md)
  gives each requirement's disposition and the evidence behind it: Verified 32
  · Partly verified 29 · Fails 0 · Awaiting evidence 8 · Planned 10 · Not
  delivered 15 · Superseded 1, of 95.
- **Anomalies:** above.
- **Acceptance decisions:** the [Acceptance Test Plan](./ACCEPTANCE-TEST-PLAN.md).

Code coverage is not measured. It could show untested paths, but it would not
prove that a requirement is met, so each disposition rests on what a test
asserts or a recorded run shows.

## Reference

Tailored from the playbook's Master Test Plan Template (0.7.1), which is
informed by IEEE 829-2008. IEEE lists IEEE 829-2008 as superseded, and the
template asks for current guidance where it applies, so this plan follows its
replacement, ISO/IEC/IEEE 29119-3:2021, adapted. It is not a claim of full
conformance to either. What was tailored, and why: the
[tailoring record](./TAILORING.md).
