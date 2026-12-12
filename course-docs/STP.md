# Software Test Plan

## Sagas — Experience Layer

| Document control | Value                                                                                                                       |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Course / team    | CSE 397; BYU–Idaho Experience team                                                                                          |
| Version          | 0.8 — draft for team review                                                                                                 |
| Prepared         | 2026-12-02; updated 2026-12-11                                                                                              |
| Test baseline    | Fork `main` at `655e66c` (11 December 2026; course version 5.0, the code of release 2), contract 2.9.0                      |
| Standard         | ISO/IEC/IEEE 29119-3:2021, test documentation (test plan, test design, test cases; adapted, see §1.2)                       |
| Related          | [SRS](./Sagas-Experience-SRS-draft.md) · [SDD](./SDD.md) · [SIP](./SIP.md) · [VDDs](./vdd/README.md) · [Index](./README.md) |

## Contents

1. [Introduction](#1-introduction)
2. [Test items](#2-test-items)
3. [Features to be tested and not tested](#3-features-to-be-tested-and-not-tested)
4. [Test strategy](#4-test-strategy)
5. [Automated tests](#5-automated-tests)
6. [Test cases](#6-test-cases)
7. [Requirements coverage](#7-requirements-coverage)
8. [Defects and known issues](#8-defects-and-known-issues)
9. [Test status at the baseline](#9-test-status-at-the-baseline)
10. [Change record](#10-change-record)

## 1. Introduction

### 1.1 Purpose

This plan says how the experience layer is tested: which tests run
automatically, which checks people run by hand, the step-by-step test case for
each feature the team has delivered or taken, and how each SRS requirement is
covered.

### 1.2 Standards approach

ISO/IEC/IEEE 29119-3:2021 is the current test documentation standard; it took
over from IEEE 829. It defines a test plan, test design and test case
specifications, test procedures and reports. This document combines the plan
(§2–§4), the case specifications with their procedures (§6) and a status
report (§9) in one file, which 29119-3's tailoring allows. It is adapted, not a
claim of full conformance.

### 1.3 How to keep it current

A pull request that delivers a story adds or updates its test case in §6, its
row in §7, and, if it adds automated tests, its row in §5. The reviewer runs
the case before approving. At each course version's cut, the cases for
delivered features are run again and §9 is updated.

## 2. Test items

| Item                  | Version under test                                                                      | Notes                                                   |
| --------------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `apps/web`            | `655e66c`; live as `sagas-app-preview` at `test.sagasproject.org`                       | Next.js 16; run locally, on `/dev`, and on Workers      |
| `apps/landing`        | `655e66c`; live at `sagasproject.org`                                                   | Static page                                             |
| `apps/db-warmer`      | `655e66c`; live as `sagas-db-warmer`                                                    | Scheduled Worker                                        |
| `packages/read-model` | `655e66c`                                                                               | With `apps/ui-api`'s local database and seed; discovery |
| `packages/terms`      | `655e66c`                                                                               | Terms renderer                                          |
| Workflows             | `ci.yml`, `deploy-landing.yml`, `deploy-app.yml`, `db-warmer.yml`, `p4-test-worker.yml` | Pipeline behaviour                                      |

Test data is the sponsor's fixtures: six sites (the corner shop, the freight
depot, Gaskell's Lunch Counter, Hays Shoe Repair, Hays Bakery, the Hoefer
bench), each at four moments, t0 to t3. The two Hays places are `hays-1114` and
`hays-1116` in the fixtures; the site shows them at `/sites/shoe-repair` and
`/sites/bakery`. The corner shop and the freight depot
carry the hard cases; `packages/fixtures/acceptance/cases.ts` names the site,
state and subject for each.

## 3. Features to be tested and not tested

**Tested:** every requirement in SRS §3–§6 that a delivered or taken story
covers (§7 lists them).

**Not tested by this team:**

- The content and intelligence layers' own code, and the real APIs before
  their releases merge (the site is tested against the mocks).
- `packages/contracts` and `packages/fixtures` beyond the sponsor's own
  acceptance and contract tests, which run in CI.
- Stories nobody has taken (SRS §6.4): their cases are written when someone
  takes them.
- Load and availability: the site is sized for a handful of visitors
  (EXP-QUA-05); CPU per route is measured instead (TC-NFR-01).

## 4. Test strategy

### 4.1 Levels and types

| Level                | Tool or method                                                                                      | Runs                               |
| -------------------- | --------------------------------------------------------------------------------------------------- | ---------------------------------- |
| Static checks        | Fixture drift check, `pnpm typecheck`, `pnpm lint`                                                  | Every pull request and merge (CI)  |
| Unit                 | Vitest, pure functions (`bandFor`, `supportSummary`, `filterSites`, `copyHash`, layer API settings) | Every pull request (CI)            |
| Component rendering  | Vitest with `react-dom/server` and happy-dom                                                        | Every pull request (CI)            |
| Fixture acceptance   | `pnpm acceptance`: the sponsor's cases and contract tests                                           | Every pull request (CI)            |
| Pipeline self-checks | Steps inside the deploy workflows (newest-commit guard, schedule read-back, report)                 | Each deploy                        |
| System, manual       | Step cases in §6, against t0–t3 and on the deployed site                                            | Before review; at each version cut |
| Usability            | De8 observed session with a reader over sixty                                                       | Once, before De8 is done           |
| Acceptance           | Demo at the specification meeting against the story's "done when"                                   | Every other Friday                 |

The rule from `AGENTS.md`: test behaviour, not markup. "A thin record is never
described as failing" is worth a test; "this div has this class" is not.

### 4.2 Entry and exit criteria

- **A pull request** is ready for review when CI is green and its story's case
  in §6 passes against every fixture state that applies.
- **A story is done** when its "done when" is met, its case passes, and the
  sponsor has seen it at a specification meeting where the story asks for that.
- **A course version** is cut when its week ends, or earlier when a deadline
  needs it (4.0 was cut on 10 December); its VDD lists the cases run and their
  results.
- **A release** goes upstream when the release branch starts and its tests
  pass (`docs/WORKING-TOGETHER.md`).

### 4.3 Suspension and resumption

Hosted tests (TC-DAT-03, TC-PLT-05, TC-PLT-06, TC-NFR-01) stop if the Supabase
project pauses; only the sponsor can resume it. They resume when the warmer's
next run logs `warmed`.

### 4.4 Environments

| Environment | Set-up                                                                                                                                     |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Local       | Node 22, pnpm 9, Docker; `pnpm --filter @sagas/ui-api db:up` and `db:seed`; `pnpm dev:web`; Mapbox token optional (see [SIP](./SIP.md))    |
| CI          | GitHub Actions `ubuntu-latest`, `ci.yml`                                                                                                   |
| Cloudflare  | The sponsor's Cloudflare: `sagas-landing`, `sagas-db-warmer`, and the preview `sagas-app-preview` at `test.sagasproject.org` (since 7 Dec) |

Browsers and phone sizes that define acceptance are not decided (SRS G09).
Until they are, run manual cases in a current desktop browser and on one phone.

### 4.5 Risks

| Risk                                                | Mitigation                                                            |
| --------------------------------------------------- | --------------------------------------------------------------------- |
| No end-to-end browser tests                         | Manual cases in §6 at each version cut                                |
| No automated accessibility checks                   | Keyboard cases (TC-NFR-02); landing contrast tests; De8               |
| Mocks differ from the real APIs                     | Re-run affected cases when a layer's setting switches to its real API |
| Workers Free CPU limit (10 ms)                      | TC-NFR-01 after any change to a route; results on #34                 |
| The deploy token expires at the end of the semester | P12 moves deploys upstream; SIP records how to deploy without it      |

## 5. Automated tests

The fork's own automated tests at the baseline, by file. Counts are test calls
in the file; `it.each` counts once. The sponsor's fixture acceptance and
contract tests (`packages/fixtures/acceptance`) run in CI as well.

| File                                                              | Tests | What it checks                                                                                                                                                                                                                                                                                                                                              | SRS                                               |
| ----------------------------------------------------------------- | ----: | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| `apps/landing/src/content.test.ts`                                |    17 | No organisation named but the contact address; invented example labelled; why before how; three steps; words to avoid; draft banner and `noindex` only while unapproved; exactly the approved copy                                                                                                                                                          | EXP-CON-04, EXP-DEL-03                            |
| `apps/landing/src/copy-doc.test.ts`                               |    12 | The page and `LANDING-PAGE-COPY.md` match field by field                                                                                                                                                                                                                                                                                                    | EXP-CON-04                                        |
| `apps/landing/src/render.test.ts`                                 |    11 | Language and phone viewport; one `h1`, no skipped levels; skip link and landmarks; visible focus; no JavaScript; escaping                                                                                                                                                                                                                                   | EXP-QUA-01, EXP-QUA-02                            |
| `apps/landing/src/approval.test.ts`                               |     7 | Release build refuses a draft or changed copy; the fingerprint changes with any visible word                                                                                                                                                                                                                                                                | EXP-CON-04                                        |
| `apps/landing/src/tokens.test.ts`                                 |     2 | Token colour pairs meet WCAG AA 4.5:1                                                                                                                                                                                                                                                                                                                       | EXP-QUA-01, EXP-QUA-03                            |
| `apps/landing/src/build.test.ts`                                  |     1 | The build writes `index.html` and `styles.css`                                                                                                                                                                                                                                                                                                              | EXP-DEL-03                                        |
| `apps/web/src/features/map/MapDiscovery.test.tsx`                 |    25 | Pins and list share the engraved icon and integrity text; after a place's page, the map's view, pin, filter and focus come back; the camera kept on Boise, with both boundary layers; address suggestions drop a pin, keep site pins, and an out-of-area result never moves the map; Mapbox session renewal; the list without a token or when the map fails | EXP-MAP-01, -02, -04, -05, -10, -11, -13          |
| `apps/web/src/features/map/MapUnavailable.test.ts`                |    10 | Integrity treatments distinct and described; search by name and other names, never street or city (D-01's fix); the area filter, wrapped longitudes included                                                                                                                                                                                                | EXP-MAP-02, -03, -04                              |
| `apps/web/src/features/map/boiseDiscovery.test.ts`                |     8 | Each place inside its neighbourhood, at the same spot on every load, spaced and strictly inside awkward shapes; equal public names numbered; places without usable coordinates kept in the list only; search never matches the city                                                                                                                         | EXP-MAP-03, -10, -12, EXP-CON-07                  |
| `apps/web/src/features/map/siteDiscovery.test.ts`                 |     1 | A slug is one path segment                                                                                                                                                                                                                                                                                                                                  | EXP-MAP-08                                        |
| `apps/web/src/features/map/mapContrast.test.ts`                   |     1 | Map text, links, marker labels and focus rings meet AA on the paper colour                                                                                                                                                                                                                                                                                  | EXP-QUA-01, EXP-UI-02                             |
| `apps/web/src/features/site/sitePresentation.test.ts`             |     2 | Hiding an address in text leaves lone house numbers and longer words whole                                                                                                                                                                                                                                                                                  | EXP-CON-07                                        |
| `apps/web/src/features/article/ArticleView.test.tsx`              |    12 | Sections in order; both disputed readings with attribution and reasoning; t0 records visible; collections; a page with nothing still valid; the freight depot at every moment; the French claim, its translations and the objection; the transcribed part and what still waits; the link preview, opening in a new tab                                      | EXP-NAR-01, -02, -05, -08 to -12, EXP-REF-04, -05 |
| `apps/web/src/features/article/ClaimView.test.tsx`                |     9 | Detail highlighting by position, merged overlaps, untranslated fallback; confidence and independent-record support; whether a transcript covers the cited part                                                                                                                                                                                              | EXP-NAR-03, -06, -11, EXP-REF-04                  |
| `apps/web/src/features/article/PhraseClaims.test.tsx`             |     4 | Phrases as buttons; claims by weight; extensions nested once                                                                                                                                                                                                                                                                                                | EXP-NAR-03, EXP-NAR-04                            |
| `apps/web/src/features/article/PhraseClaims.interaction.test.tsx` |     2 | Closing returns focus; a state change closes the phrase                                                                                                                                                                                                                                                                                                     | EXP-NAR-03, EXP-QUA-01                            |
| `apps/web/src/features/article/ConfidenceIndicator.test.ts`       |     5 | No agreement count, however many agreed; agreement never reported as corroboration; records counted, not people; silence is not doubt                                                                                                                                                                                                                       | EXP-NAR-06, EXP-CON-01                            |
| `apps/web/src/features/site/IntegrityBadge.test.ts`               |     5 | Sparse is "thin", never failure; never decreases                                                                                                                                                                                                                                                                                                            | EXP-NAR-06, EXP-MAP-04                            |
| `apps/web/src/features/site/IntegrityBadge.render.test.tsx`       |     1 | Described in words without scores or counts                                                                                                                                                                                                                                                                                                                 | EXP-CON-01                                        |
| `apps/web/src/features/contribute/captureCalls.test.ts`           |     3 | The content layer's screens call the `SAGAS_CAPTURE_API` setting; other calls untouched; `fetch` restored when they close                                                                                                                                                                                                                                   | EXP-UI-07, EXP-CON-08                             |
| `apps/web/src/features/contribute/scopeStyles.test.ts`            |     3 | Their styles apply only inside their screens; the site's own are left alone; every component class their screens use survives the site's pipeline (#112)                                                                                                                                                                                                    | EXP-UI-07                                         |
| `apps/web/src/lib/mocks.test.ts`                                  |     1 | Every fixture photo is linked to the site's copy                                                                                                                                                                                                                                                                                                            | EXP-UI-07                                         |
| `apps/web/src/lib/layer-apis.test.ts`                             |    15 | Mocks by default; settings switch one layer at a time; never fall back; refuse bad addresses                                                                                                                                                                                                                                                                | EXP-INT-01, EXP-CON-08                            |
| `apps/web/src/app/api/mock/[layer]/[[...path]]/route.test.ts`     |     5 | Both mocks served; POST passed through; 404 for an unknown layer                                                                                                                                                                                                                                                                                            | EXP-INT-01                                        |
| `apps/web/src/app/api/sites/route.test.ts`                        |     2 | `/api/sites` and `/api/sites/[slug]` give only discovery fields and the public narrative, with no address or coordinates; public names and neutral slugs                                                                                                                                                                                                    | EXP-CON-07, EXP-CON-12                            |
| `apps/web/src/app/api/sites/discovery-cache.test.tsx`             |     2 | One discovery calculation per loaded state, the same as without the cache, and safe from changes                                                                                                                                                                                                                                                            | EXP-QUA-05                                        |
| `apps/web/src/app/sites/[slug]/page.test.tsx`                     |     3 | Only the public places' pages are built; an unknown place is a 404                                                                                                                                                                                                                                                                                          | EXP-MAP-08, EXP-NAR-01                            |
| `apps/web/src/app/dev/page.test.tsx`                              |     4 | `/dev` steps through four states; t0 without sections; the freight depot at every moment                                                                                                                                                                                                                                                                    | EXP-NAR-07, EXP-NAR-09                            |
| `apps/web/src/app/dev/page.setting.test.tsx`                      |     3 | `/dev` answers 404 unless `SAGAS_DEV_SANDBOX` allows it                                                                                                                                                                                                                                                                                                     | EXP-CON-10                                        |
| `apps/web/src/app/page.test.tsx`                                  |     2 | Home: public names searchable, no address or coordinates in the page; the corner shop beside all six places without a token                                                                                                                                                                                                                                 | EXP-MAP-02, EXP-NAR-01, EXP-CON-12                |
| `apps/web/src/app/layout.test.tsx`                                |     5 | Contributor terms reachable from every app page; the "Contribute" link only where `SAGAS_CONTRIBUTE` is on, never because of `/dev`'s setting, and not in a production build that leaves it unset                                                                                                                                                           | EXP-UI-01, EXP-UI-07                              |
| `apps/web/src/app/contribute/[[...path]]/page.setting.test.tsx`   |     4 | `/contribute` answers 404 when `SAGAS_CONTRIBUTE` is off or unset in a production build, stays off when only `/dev`'s setting is on, and shows their screens when it is on                                                                                                                                                                                  | EXP-UI-07                                         |
| `apps/web/src/cloudflare/database-env.test.ts`                    |     8 | Hyperdrive string becomes `DATABASE_URL`; nothing without a binding                                                                                                                                                                                                                                                                                         | EXP-DAT-10, EXP-CON-09                            |
| `apps/web/src/cloudflare/search-engines.test.ts`                  |     6 | `X-Robots-Tag: noindex` on every response unless a deployment says `index`; status codes and redirects kept                                                                                                                                                                                                                                                 | EXP-DEL-11                                        |
| `apps/web/src/app/api/test-worker/connection/route.test.ts`       |     3 | The test Worker's connection check (temporary)                                                                                                                                                                                                                                                                                                              | EXP-DEL-10                                        |
| `apps/db-warmer/src/warm.test.ts`                                 |    14 | Read-only query; `now()` so Hyperdrive never caches; no fallback string; errors never repeat the connection string                                                                                                                                                                                                                                          | EXP-CON-11, EXP-CON-09                            |
| `apps/db-warmer/src/config.test.ts`                               |     8 | Cron listed; at most one trigger; no public address; Hyperdrive only; logs on; README matches; bundle size                                                                                                                                                                                                                                                  | EXP-DEL-12                                        |
| `apps/db-warmer/src/index.test.ts`                                |     3 | Scheduled handler only; one log line; failures throw                                                                                                                                                                                                                                                                                                        | EXP-DEL-12                                        |
| `packages/terms/src/index.test.ts`                                |     4 | Terms render structurally; unsupported Markdown fails; unsafe links are not links                                                                                                                                                                                                                                                                           | EXP-UI-01                                         |
| `.github/p4-test-worker/lib.test.mjs`                             |    60 | The P4 checker's rules; runs in the test Worker's workflow, not in CI (temporary)                                                                                                                                                                                                                                                                           | EXP-QUA-05                                        |

Not covered by automated tests: the seed (Da2) and the read model's database
code (Da1), though the web tests above exercise its discovery functions;
`apps/ui-api`; the deploy workflows themselves, which check their own result
on each deploy (TC-PLT-10); and anything in a real browser.

## 6. Test cases

Each case lists its requirement, the story and version that delivered it, the
steps, and the expected result. "Local" means the set-up in §4.4 with the
database seeded. Status is at the baseline: **Not run** means no recorded
manual run yet; it does not mean the feature fails. When a status names
automated tests that passed in CI, they prove only what they assert; §7 gives
each requirement's disposition. A case whose preconditions or first checks
fail is **Blocked**, not passed: a missing page or an error response must never
count as "nothing found".

### 6.1 Platform

#### TC-PLT-01 · CI blocks a failing pull request

- **Requirement:** EXP-DEL-01 · **Story:** P1 · **Version:** 1.0
- **Preconditions:** write access to the fork.
- **Steps:**
  1. Create a branch from `main` and add a line that fails lint (for example an unused variable in `apps/web/src`).
  2. Open a draft pull request.
  3. Wait for the CI check.
- **Expected:** the `check` job fails at "Lint" and the merge button is blocked. Removing the line turns it green.
- **Status:** Not run as a manual case; CI has blocked failing pull requests in practice.

#### TC-PLT-02 · The landing page publishes only after CI, and only the newest commit

- **Requirement:** EXP-DEL-03, EXP-CON-05 · **Story:** P3 (P3-c) · **Version:** 1.0
- **Steps:**
  1. Merge a pull request to `main`.
  2. In Actions, open the "Deploy landing" run that follows the CI run for that commit.
  3. Re-run an older "Deploy landing" run.
- **Expected:** step 2 builds with `--release` and deploys to `sagas-landing`, printing the Worker name and a version ID; step 3 stops at "Is this still the newest commit on main?" and publishes nothing.
- **Status:** Deploys passed on `655e66c` (11 Dec), `05e6603` (10 Dec), `c0cbc4e`, `3501db3` and `4aa355c`; step 3 not run.

#### TC-PLT-03 · The live landing page

- **Requirement:** EXP-DEL-03, EXP-QUA-02 · **Story:** P3 · **Version:** 1.0
- **Steps:**
  1. `curl -sI https://sagasproject.org`
  2. `curl -sI https://www.sagasproject.org`
  3. Open the site in a browser and view the page source.
  4. Open it on a phone.
- **Expected:** 1 answers `200`; 2 redirects (`301` or `308`) to `https://sagasproject.org/`; 3 shows the approved copy, no draft banner and no `noindex`; 4 fits the screen and reads without zooming.
- **Status:** Not run as a recorded case.

#### TC-PLT-04 · The release build refuses unapproved or changed copy

- **Requirement:** EXP-CON-04 · **Story:** P3 · **Version:** 1.0
- **Steps:**
  1. Change one visible word in `apps/landing/src/content.ts` without a new approval.
  2. Run `pnpm --filter @sagas/landing build --release`.
  3. Revert the change and run it again.
- **Expected:** step 2 refuses with an error naming the changed copy; step 3 succeeds.
- **Status:** Covered by `approval.test.ts` (pass in CI).

#### TC-PLT-05 · A Worker reaches the hosted database through Hyperdrive

- **Requirement:** EXP-DEL-10, EXP-DAT-10 · **Story:** P4 · **Version:** 3.0
- **Preconditions:** the hosted database is active; the test Worker files are still in the fork.
- **Steps:**
  1. Actions → "P4 test Worker" → Run workflow on `main` with `test`.
  2. Read the run's summary.
  3. Run it again with `delete`.
- **Expected:** the connection passes through Hyperdrive (the `$1` query returns the expected row); the direct route fails as expected; each route returns its expected responses; `delete` removes `sagas-app-test`.
- **Status:** Passed 21 and 25 Nov, 7 Dec (twice) and 10 Dec (runs linked on #34); `sagas-app-test` was deleted after the last run.

#### TC-PLT-06 · The warmer runs on schedule and only reads

- **Requirement:** EXP-DEL-12, EXP-CON-11 · **Story:** P8 · **Version:** 3.0
- **Steps:**
  1. Cloudflare → Workers & Pages → `sagas-db-warmer` → Settings → Trigger Events.
  2. In the Supabase SQL editor, read the call count for the warmer's query from `extensions.pg_stat_statements` (query in `apps/db-warmer/README.md`). Repeat after the next run.
- **Expected:** a run every six hours at minute 17 (UTC), each `ok`; the call count goes up by one per run; no writes.
- **Status:** Passed 22 Nov (two runs, count 0 → 2; #73).

#### TC-PLT-07 · The app builds and starts on Next.js 16

- **Requirement:** EXP-DEL-10 · **Story:** P4 (Next.js 16) · **Version:** 2.0
- **Steps:**
  1. Local, seeded. `pnpm --filter @sagas/web build`, then `pnpm --filter @sagas/web start`.
  2. Open `/`, `/terms` and `/api/sites`.
- **Expected:** the build succeeds; each route answers; `/dev` answers 404 (production build, setting unset).
- **Status:** Not run as a recorded case.

#### TC-PLT-08 · The other layers are reached through settings, and never by fallback

- **Requirement:** EXP-INT-01, EXP-CON-08 · **Story:** Da12 · **Version:** 4.0
- **Steps:**
  1. Local, with `SAGAS_CAPTURE_API` and `SAGAS_GRAPH_API` unset. Open `/api/mock/capture/sites?q=corner`, then `/api/mock/nothing`.
  2. Set `SAGAS_CAPTURE_API` to an address that does not answer, restart, and open `/contribute` (P9), the first page that calls another layer.
- **Expected:** 1 returns the corner shop from the content mock, with no address, then 404 for a layer that has no mock; 2 fails with an error and does not quietly use the mock.
- **Status:** Covered by `layer-apis.test.ts` and the mock route test (pass in CI); step 1 not run as a recorded case.

#### TC-PLT-09 · A release branch runs

- **Requirement:** EXP-DEL-13 · **Story:** R1 · **Version:** 4.0
- **Steps:**
  1. Check out `release-1`.
  2. Run the five CI commands from `AGENTS.md`.
  3. Start the app against the seeded local database and open every route.
- **Expected:** step 2: no fixture drift; typecheck, lint, acceptance and tests pass. Step 3: the app starts and `/`, `/terms`, `/api/sites`, `/api/sites/corner-shop`, `/api/mock/capture/sites?q=corner` and `/dev` (on under `pnpm dev`; 404 in a production build unless `SAGAS_DEV_SANDBOX=on`) each answer as expected.
- **Status:** Recorded on 2 Dec in [#87](https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/87#issuecomment-7356706521), as two separate results:
  - **Step 2, CI checks on `release-1`:** passed (fixtures did not drift; typecheck, lint, acceptance and test passed, 93 web tests).
  - **Step 3, route walkthrough:** passed as reported ("every route answered as expected"). The comment does not list the routes or responses; next time, record each route and its status.

#### TC-PLT-10 · The preview publishes from the pipeline

- **Requirement:** EXP-DEL-11, EXP-DAT-10, EXP-CON-10 · **Story:** P6, P7 · **Version:** 4.0
- **Steps:**
  1. Merge a pull request to `main`, or run "Deploy app" by hand on `main`.
  2. Read the run's "Check the site" step and its summary.
  3. Open `https://test.sagasproject.org/`: the map, the list of six places and
     the corner shop's article; open a place's page from the list; then
     `/terms` and `/dev`.
  4. `curl -sI https://test.sagasproject.org/ | grep -i x-robots-tag`
  5. Follow "Rolling back" in `apps/web/README.md` on a harmless change.
- **Expected:** the merge publishes `sagas-app-preview`; step 2 reports HTTP
  200 and `noindex` on both addresses, `/dev` answering, `/contribute`
  answering as `SAGAS_CONTRIBUTE` says (200 on the preview), and all 25 data
  responses matching the commit's fixtures; step 3 shows fixture data only;
  step 4 prints `noindex`; the rollback restores the previous version.
- **Status:** Steps 1, 2 and 4 passed: first live deploy on 7 Dec (#102); on
  `test.sagasproject.org` on 7 Dec (run 47982778310, #92); at `05e6603`
  twice on 10 Dec, automatically and by hand; at `655e66c` on 11 Dec (run
  48922915873), with `/contribute` 200. Step 3 has no recorded
  walkthrough on the preview; step 5 has not been run.

#### TC-PLT-11 · The site deploys from upstream (planned)

- **Requirement:** EXP-DEL-14, EXP-CON-10 · **Story:** P12 · **Version:** after 5.0 (planned)
- **Preconditions:** release 2 merged in `Civum/sagas`; the sponsor has added
  the secrets (#106).
- **Steps:** follow "The first deploy" in `apps/web/README.md`, steps 1 to 9:
  the dry runs, the hosted data check, the fork's landing switch off, the
  switches on in `Civum/sagas`, publish, check, attach `app.sagasproject.org`,
  and the last run with `APP_DOMAIN_ATTACHED` set.
- **Expected:** every line of the "Deploy app" summary says `ok`;
  `app.sagasproject.org` answers with the same site, with `/dev` off;
  `sagasproject.org` still shows the approved landing page; the fork no longer
  publishes the landing page, and still publishes the preview.
- **Status:** Not run. The workflows are merged in the fork (#107) and went
  upstream with release 2 (Civum/sagas#15, sent 11 Dec, not merged at the
  baseline); the first deploy is planned for the week of 14 Dec.

### 6.2 Data

#### TC-DAT-01 · The read model reads the local database

- **Requirement:** EXP-DAT-01, EXP-QUA-04 · **Story:** Da1 · **Version:** 1.0
- **Steps:**
  1. `pnpm --filter @sagas/ui-api db:up`, `db:seed`, then `pnpm dev:web`; open `/`.
  2. Stop the database (`db:down`) and restart `pnpm dev:web`.
- **Expected:** 1 shows all six places and the corner shop; 2 fails with "Experience database not reachable" and the two commands to run.
- **Status:** Passed on `eb08106` (23 Oct), recorded in Ema's review of #20: with the database stopped, the error says what to run; seeded, all 24 states match the fixtures and every page and API route works.

#### TC-DAT-02 · The seed is idempotent and works on any database

- **Requirement:** EXP-DEL-05, EXP-DAT-04 · **Story:** Da2 · **Version:** 2.0
- **Steps:**
  1. Run `pnpm --filter @sagas/ui-api db:seed` twice.
  2. `pnpm --filter @sagas/ui-api db:psql`, then `select slug, count(*) from experience_read_model group by slug;`
- **Expected:** six slugs, four rows each (24 rows); running the seed again changes nothing.
- **Status:** Passed on `c693e7e` (4 Nov), recorded in Ema's review of #45: two runs leave exactly 24 rows, on Da1's database and on an empty one through `DATABASE_URL`; a wrong address fails clearly and writes nothing.

#### TC-DAT-03 · The hosted database holds the fixtures

- **Requirement:** EXP-DAT-10 · **Story:** Da4 · **Version:** 3.0
- **Steps:** in the Supabase SQL editor, `select count(*) from public.experience_read_model;` (read only).
- **Expected:** 24.
- **Status:** Passed 25 Nov (24 rows in `public`; #34). Reloaded on 7 Dec after the 2.9.0 sync (#34); on 10 and 11 Dec the preview's 25 data responses matched the fixtures at `05e6603` and `655e66c` (TC-PLT-10).

### 6.3 Map and discovery

#### TC-MAP-01 · Pins for every place, with a token

- **Requirement:** EXP-MAP-01 · **Story:** M1, B1 · **Version:** 3.0
- **Preconditions:** local, `NEXT_PUBLIC_MAPBOX_TOKEN` set to your own public token.
- **Steps:**
  1. Open `/`.
  2. Press Tab until a pin has focus; press Enter.
- **Expected:** six pins, the map fitted around them; pins take keyboard focus. Enter opens that place's page (M4).
- **Status:** Passed as part of TC-MAP-07 (Ema's review of #89, 3 Dec). Covered in part by `MapDiscovery.test.tsx` (CI).

#### TC-MAP-02 · The list without a token

- **Requirement:** EXP-MAP-02, EXP-MAP-04 · **Story:** M1, B3 · **Version:** 3.0
- **Steps:**
  1. Unset `NEXT_PUBLIC_MAPBOX_TOKEN`, restart, open `/`.
  2. Read the list with a screen reader.
- **Expected:** all six places listed; each says in words how well documented it is ("Thin record", "Growing record", "Well documented" or "Richly documented"); no score or count.
- **Status:** Covered by `page.test.tsx` and `MapDiscovery.test.tsx` (pass in CI). Ema's reviews of #56 (10 and 16 Nov) record the list working without a token and all six places on the home page. Screen-reader run not recorded.

#### TC-MAP-03 · Search by name and other names

- **Requirement:** EXP-MAP-03 · **Story:** M2, B3 · **Version:** 3.0
- **Steps:** in the list's search field, type `corner`, then `ferris`, then `LUNCH`, then `hays`, then clear it with the keyboard.
- **Expected:** "The corner shop" for the first two (its other name is "Ferris's"); "Gaskell's Lunch Counter" for the third; "Hays Shoe Repair" and "Hays Bakery" for the fourth, with no house number; clearing shows all six and keeps focus in the field.
- **Status:** Covered by `MapUnavailable.test.ts` and `boiseDiscovery.test.ts` (pass in CI); `/api/sites` listed both Hays names in Ema's check on #101 (10 Dec). Manual run not recorded.

#### TC-MAP-04 · Search never matches an address, and the list shows none

- **Requirement:** EXP-MAP-03, EXP-CON-07 · **Story:** M2, B3 · **Version:** 3.0
- **Steps:**
  1. In the list's search field, type `4th St` (part of the corner shop's address), then `Bannock` (part of Gaskell's).
  2. Read every list entry and the search field's placeholder.
- **Expected:** no place matches either search; no entry shows a street address; the placeholder reads "Search by name or alternate name".
- **Status:** Passed on `1f66813` (3 Dec), recorded in Ema's review of #89: no address lines on the home page, the place pages or the list, and no search by address. `MapUnavailable.test.ts` now asserts that street and city are never searched (CI). D-01 is fixed (#89, #90).

#### TC-MAP-05 · The list follows the map area

- **Requirement:** EXP-MAP-03 · **Story:** M2 · **Version:** 3.0
- **Steps:**
  1. With a token, pan so only some pins show; choose "Filter to map area".
  2. Type part of a visible place's name.
  3. Choose "Show all places".
- **Expected:** 1 lists only the places in view and says "Showing places in the visible map area"; 2 narrows within that area; 3 lists places anywhere and keeps the typed text.
- **Status:** Covered in part by `MapDiscovery.test.tsx` (pass in CI); manual run not recorded.

#### TC-MAP-06 · Address search moves the map only

- **Requirement:** EXP-MAP-05, EXP-DAT-07 · **Story:** B2 · **Version:** 3.0
- **Steps:**
  1. With a token, type an address in Boise into "Find an address or place on the map"; use the arrow keys and Enter to choose a suggestion.
  2. Search for a fixture site's street.
- **Expected:** suggestions appear as you type, from the Boise area only; choosing one moves the map and drops a result pin; the fixture pins stay; in step 2 no site is singled out, and nothing is stored.
- **Status:** Covered in part by `MapDiscovery.test.tsx` (pass in CI); manual run not recorded.

#### TC-MAP-07 · A pin opens its place

- **Requirement:** EXP-MAP-08, EXP-MAP-13, EXP-NAR-01 · **Story:** M4 · **Version:** 4.0
- **Preconditions:** local with your own Mapbox token, or the preview.
- **Steps:**
  1. For each of the six places, open its page from its pin with a mouse, from
     its pin with the keyboard (Tab, then Enter), from its list entry, and by
     tapping on a phone.
  2. On a place's page, choose "Back to map"; then open a place again and use
     the browser's Back.
  3. Open `/sites/nothing-here`.
- **Expected:** each opens that place's page at `/sites/<slug>`; "Back to map"
  and Back return to the same map view, search text and focus; step 3 is a 404.
- **Status:** Passed on `63d27e7` and `1f66813` (3 Dec), recorded in Ema's
  reviews of #89: on a laptop (Chrome) and an Android phone, with a Mapbox
  token and with Mapbox blocked; an unknown place is a 404. Not re-run on the
  preview since #90 and #101 changed the slugs of the two Hays places.

#### TC-MAP-08 · Each place shown inside its neighbourhood

- **Requirement:** EXP-MAP-12, EXP-CON-07 · **Story:** M8 · **Version:** 4.0
- **Steps:**
  1. With a token, load `/` three times and note each pin's position.
  2. Zoom in on each pin as far as the map allows.
  3. Read the list, and each place's page.
- **Expected:** each pin sits inside its neighbourhood's shape, at the same spot on every load, never at the place's coordinates; zooming in shows nothing more precise; the list and pages name the neighbourhood and no address.
- **Status:** Covered by `boiseDiscovery.test.ts` (pass in CI): positions strictly inside the shape and the same on every load. Sam's run is reported in #90 (desktop Chrome and phone emulation); no recorded run by a reviewer.

#### TC-MAP-09 · Nothing more precise than the neighbourhood reaches the browser

- **Requirement:** EXP-CON-12 (derived), EXP-MAP-12 · **Story:** M8 and the D-02 fix · **Version:** 4.0; required before real place data
- **Preconditions:** the preview, `https://test.sagasproject.org`, which is
  built with a Mapbox token; check which commit it serves in the latest "Deploy
  app" run. To run it locally instead, put your own public token (`pk.…`) in
  `.env` as `NEXT_PUBLIC_MAPBOX_TOKEN` **before** a production build
  (`pnpm --filter @sagas/web build`, then `start`), and use
  `http://localhost:3000`. What to look for, from
  `packages/fixtures/states/*.json`:

  | Place or record                | Coordinates              | Address field            |
  | ------------------------------ | ------------------------ | ------------------------ |
  | The corner shop                | `[-116.2016, 43.6149]`   | `N 4th St and W Main St` |
  | Gaskell's Lunch Counter        | `[-116.20087, 43.61759]` | `9th and Bannock`        |
  | The freight depot              | `[-116.2089, 43.6141]`   | `1 Depot Row (invented)` |
  | `rec-fd-03` (depot, t1), photo | `[-116.2094, 43.6145]`   | — (`capturedLocation`)   |

  The searches look for the fields as data (`"address":`,
  `"capturedLocation":`) and the exact coordinate values. The site's
  JavaScript names `capturedLocation` in the contract's validation code, which
  is not data, so the bare word is not a finding.

- **Steps:**
  1. Fetch every answer that can carry place data, saving each one and
     printing its status and type:

     ```bash
     B=https://test.sagasproject.org
     curl -sS -o home.html          -w '%{http_code} %{content_type} home\n'          "$B/"
     curl -sS -o sites.json         -w '%{http_code} %{content_type} sites\n'         "$B/api/sites"
     curl -sS -o corner.json        -w '%{http_code} %{content_type} corner\n'        "$B/api/sites/corner-shop?state=t3"
     curl -sS -o gaskells.json      -w '%{http_code} %{content_type} gaskells\n'      "$B/api/sites/gaskells-lunch-counter?state=t3"
     curl -sS -o depot-t1.json      -w '%{http_code} %{content_type} depot-t1\n'      "$B/api/sites/freight-depot?state=t1"
     curl -sS -o page-corner.html   -w '%{http_code} %{content_type} page-corner\n'   "$B/sites/corner-shop"
     curl -sS -o page-gaskells.html -w '%{http_code} %{content_type} page-gaskells\n' "$B/sites/gaskells-lunch-counter"
     curl -sS -o page-depot.html    -w '%{http_code} %{content_type} page-depot\n'    "$B/sites/freight-depot"
     ```

  2. Confirm each answer is the real one before searching it: every line
     printed `200`, with `text/html` for the `.html` files and
     `application/json` for the others; `grep -c 'The corner shop' home.html`
     is at least 1; `grep -o '"slug"' sites.json | wc -l` is 6;
     `grep -c '"claims"' corner.json gaskells.json depot-t1.json` is at least
     1 for each. If any check fails, stop: the case is **Blocked**, not passed.
  3. Search all eight files for the fields, the coordinates and the address
     text:

     ```bash
     grep -cE 'address\\*":|capturedLocation\\*":|116\.2016[],]|43\.6149[],]|116\.20087[],]|43\.61759[],]|116\.2089[],]|43\.6141[],]|116\.2094[],]|43\.6145[],]' *.html *.json
     grep -cF -e 'N 4th St and W Main St' -e '9th and Bannock' -e '1 Depot Row' *.html *.json
     ```

  4. In the browser: open the address in Chrome, press F12, and in the
     Network tab tick "Preserve log" and "Disable cache"; reload. Check that
     the map draws with its pins and the list shows six places (without a map
     this step is **Blocked**). Open Gaskell's Lunch Counter from the list and
     go "Back to map"; open the freight depot from its pin and go back. Export
     the capture (the download arrow, "Export HAR (sanitized)…") and search
     it, first checking that it holds the answers:

     ```bash
     H="/path/to/test.sagasproject.org.har"
     grep -c 'Hays Bakery' "$H"                                     # 1 or more
     grep -c 'sagasproject.org/sites/gaskells-lunch-counter' "$H"   # 1 or more
     grep -cE 'address\\*":|capturedLocation\\*":|116\.2016[],]|43\.6149[],]|116\.20087[],]|43\.61759[],]|116\.2089[],]|43\.6141[],]|116\.2094[],]|43\.6145[],]' "$H"
     grep -cF -e 'N 4th St and W Main St' -e '9th and Bannock' -e '1 Depot Row' "$H"
     ```

     Keep the capture to yourself: its request addresses hold the preview's
     Mapbox token. Record the counts.

- **Expected:** step 2 passes; steps 3 and 4 print 0 for every search, and
  the map and list work from the neighbourhood-based positions. Gaskell's
  contributors wrote his address field's words ("on the corner of 9th and
  Bannock"), so his page shows them masked; whether that is wanted is part of
  SRS G17.
- **Status:** **Passed on the preview on 11 Dec**, serving `05e6603`, run by
  Ema. No file this case covers changed between `05e6603` and `655e66c`. Step 1: all eight answers `200` with the right type. Step 2: passed (1;
  6; 1, 1, 1). Step 3: 0 in every file for both searches. Step 4: the capture
  held the answers (`Hays Bakery` 3, Gaskell's page 32) and both searches
  printed 0; the map and list worked. A first search of the capture, with the
  bare word `capturedLocation`, counted 3: one script file
  (`/_next/static/chunks/2n7qqjviyy348.js`, loaded three times) naming the
  field in the contract's validation code, not data; the case now searches for
  the field as data. Gaskell's address appears as block characters. D-02 is
  closed.

#### TC-MAP-10 · The place list on a phone

- **Requirement:** EXP-MAP-09, EXP-MAP-02 · **Story:** M5 · **Version:** 4.0
- **Preconditions:** a physical phone, on the preview.
- **Steps:**
  1. Open `https://test.sagasproject.org/` in portrait.
  2. Choose "Find a place in the list"; type `bak` in the list's search field;
     open the result.
  3. Choose "Back to map". Turn the phone to landscape.
- **Expected:** nothing scrolls sideways; the button moves to the list; Hays
  Bakery is found and its page opens; "Back to map" returns to the list with
  the search as it was; the layout still fits in landscape.
- **Status:** Not run on a physical phone (outstanding since #101). Sam
  reports it passed in Chrome's phone emulation at 320, 375 and 430 px, with
  Mapbox blocked too (#101).

#### TC-MAP-11 · Neighbourhoods on the map, credited

- **Requirement:** EXP-MAP-10 · **Story:** M6 · **Version:** 4.0
- **Preconditions:** your own Mapbox token, or the preview.
- **Steps:**
  1. Open `/` and look at the map around the pins.
  2. Read the credits under the map.
  3. Repeat on a physical phone, with and without a token.
- **Expected:** Boise's neighbourhood boundaries are drawn over the map; the
  credit reads "Neighbourhood boundaries: City of Boise" with the CC BY 4.0
  licence; each pin sits inside a shape; without a token the list still names
  each place's neighbourhood.
- **Status:** Covered in part by `MapDiscovery.test.tsx` (CI: both boundary
  layers added after each style load). Sam reports desktop and phone-emulation
  runs (#90); the physical-phone check, with and without a token, is
  outstanding.

#### TC-MAP-12 · The map stays on Boise

- **Requirement:** EXP-MAP-11, EXP-MAP-05 · **Story:** M7, B2 · **Version:** 4.0
- **Preconditions:** your own Mapbox token, or the preview.
- **Steps:**
  1. Open `/`.
  2. Zoom out as far as the map allows, then drag towards another city.
  3. In "Find an address or place on the map", type `Seattle`.
- **Expected:** the map opens fitted to the six places; it never moves beyond
  the Boise neighbourhoods and a margin around them; a result outside the Boise
  area never moves the map, and choosing one says "That location is outside
  the Boise map area."
- **Status:** Covered by `MapDiscovery.test.tsx` (pass in CI: the camera kept
  on Boise; an out-of-area result never moves the map). Manual run not
  recorded.

### 6.4 Narrative page

#### TC-NAR-01 · The corner shop at t3

- **Requirement:** EXP-NAR-01, EXP-DAT-03 · **Story:** N1 · **Version:** 1.0
- **Steps:** open `/` and read the corner shop's article.
- **Expected:** the notice "Development data. Every contributor and claim below is invented." at the top; its sections in order, each heading with its passage; its records listed; every contribution reachable from the page.
- **Status:** Sections, passages and records are asserted by `ArticleView.test.tsx` and `page.test.tsx`, which passed in CI. The notice and reachability have no recorded run.

#### TC-NAR-02 · A thin moment is not a failure

- **Requirement:** EXP-NAR-02, EXP-NAR-06 · **Story:** N1, N3 · **Version:** 1.0–2.0
- **Steps:** on `/dev`, choose t0 for the corner shop.
- **Expected:** the photograph record shows as a complete contribution; the page says no claims have been shared yet; nothing reads as an error, warning or empty state.
- **Status:** Covered by `ArticleView.test.tsx` and `dev/page.test.tsx` (pass in CI).

#### TC-NAR-03 · Both readings of a disputed date

- **Requirement:** EXP-NAR-05, EXP-CON-01 · **Story:** N1 (C2) · **Version:** 1.0
- **Steps:** on `/dev`, choose t2 and find the corner shop's disputed opening date (`cl-cs-shop`).
- **Expected:** both readings side by side, each attributed, with the reasoning; the rest of the claim stands; no winner, tally or score.
- **Status:** Covered by `ArticleView.test.tsx` (pass in CI).

#### TC-NAR-04 · A phrase opens the claims behind it

- **Requirement:** EXP-NAR-03, EXP-NAR-04, EXP-QUA-01 · **Story:** N2 · **Version:** 2.0
- **Steps:**
  1. At t3, Tab to an underlined phrase in a corner shop passage and press Enter.
  2. Read the panel; then close it.
- **Expected:** the claims behind the phrase, strongest first, with extensions under the claim they add to and the phrase's words highlighted; no weight shown; closing returns focus to the phrase.
- **Status:** Covered by `PhraseClaims` tests (pass in CI). Ema's review of #33 (28 Oct) records the keyboard handling and focus return as good; the full case has no recorded run.

#### TC-NAR-05 · Step from t0 to t3

- **Requirement:** EXP-NAR-07 · **Story:** N3 · **Version:** 2.0
- **Steps:** on `/dev` (local), use the fixture history control to go t0 → t1 → t2 → t3.
- **Expected:** the selected state is marked; the page updates each time, including t0 without sections.
- **Status:** Covered by `dev/page.test.tsx` (pass in CI).

#### TC-NAR-06 · Where a record came from

- **Requirement:** EXP-NAR-08 · **Story:** N4 · **Version:** 4.0
- **Steps:** on `/dev`, open the corner shop at t2 and the freight depot at t1 and t3; read each record.
- **Expected:** each record shows the profile that handed it over and the collection it came in, with a link to the rest of the collection; missing members show once, without ids.
- **Status:** Covered in part by `ArticleView.test.tsx` (pass in CI); manual run not recorded.

#### TC-NAR-07 · Agreement is not corroboration

- **Requirement:** EXP-NAR-06, EXP-CON-01 · **Story:** scaffold · **Version:** 1.0
- **Steps:** at t1, read the support wording for `cl-cs-shop`, which others agreed with but nobody brought a record for.
- **Expected:** the wording says people agreed and nobody brought a record; it never calls the agreement support or corroboration.
- **Status:** Covered by `ConfidenceIndicator.test.ts` (pass in CI).

#### TC-NAR-08 · The freight depot at every moment

- **Requirement:** EXP-NAR-09, EXP-NAR-02 · **Story:** N6 · **Version:** 4.0
- **Steps:**
  1. On `/dev?site=freight-depot&state=t0` (local, or the preview), read the
     page; repeat for t1, t2 and t3.
  2. Open `/sites/freight-depot`.
- **Expected:** every moment renders without an error; the freight depot has
  no composed sections, so its claims are listed under "Narrative" with its
  records above them; nothing reads as a failure; the place's page shows t3 and
  its neighbourhood, never an address.
- **Status:** Covered by `ArticleView.test.tsx` and `dev/page.test.tsx` (pass
  in CI). Manual run not recorded. Known: the claims with a disputed detail
  show C2's placeholder text (K-02).

#### TC-NAR-09 · A French claim and its translations

- **Requirement:** EXP-NAR-10, EXP-REF-04, EXP-REF-05 · **Story:** N7 · **Version:** 4.0
- **Steps:**
  1. On `/dev?site=freight-depot&state=t1`, find the French claim
     (`cl-fd-ines`).
  2. Open it at t2, then at t3.
  3. Each time, open "Read the original French".
- **Expected:** at t1 the claim shows in French, says "Waiting for an English
  translation.", and keeps its usual place in the list; at t2 one English
  translation, credited; at t3 both translations together, each with
  "Translation by …", the first marked "This translation is disputed." with
  its reasoning; the original is always one click away; neither translation is
  marked as the right one.
- **Status:** Covered by `ArticleView.test.tsx` (pass in CI). Manual run not
  recorded.

#### TC-NAR-10 · A recording transcribed one part at a time

- **Requirement:** EXP-NAR-11, EXP-REF-03 · **Story:** N8 · **Version:** 4.0
- **Steps:**
  1. On `/dev?site=freight-depot&state=t1`, find the 80-second recording
     (`rec-fd-04`).
  2. Repeat at t2.
  3. Repeat step 2 with the keyboard only.
- **Expected:** at t1 the recording says "Some parts of this recording have not
  been transcribed yet."; at t2 the transcript shows as its own credited record,
  "Transcript, 0:18 to 1:10: …", and the recording still says some parts are
  not transcribed; a claim that cites part of the recording says whether a
  transcript covers that part; everything is reachable by keyboard.
- **Status:** Covered by `ArticleView.test.tsx` and `ClaimView.test.tsx` (pass
  in CI). The keyboard check (step 3) has no recorded result: its line in #105
  still reads "RESULT".

#### TC-NAR-11 · A link record and its preview

- **Requirement:** EXP-NAR-12 · **Story:** N9 · **Version:** 4.0
- **Steps:** on `/dev?site=freight-depot&state=t2`, find the newspaper notice
  (`rec-fd-07`) and follow its link.
- **Expected:** the preview's title "Depot office opens (invented)" and its
  summary, with "Summary written by …" naming the contributor; "Open linked
  page (opens in a new tab)" opens the address in a new tab.
- **Status:** Covered by `ArticleView.test.tsx` (pass in CI). Manual run not
  recorded.

### 6.5 Site, terms and brand

#### TC-UI-01 · Contributor terms from every page

- **Requirement:** EXP-UI-01 · **Story:** De12 · **Version:** 3.0
- **Steps:** open `/`, `/dev` (local), `/terms` and a missing path such as `/nothing-here`; follow the footer link each time.
- **Expected:** every page has a "Contributor terms" footer link to `/terms`; `/terms` shows `docs/TERMS.md`.
- **Status:** Passed on `282a7bb` (20 Nov), recorded in Ema's review of #71: `/`, `/terms`, `/dev` and a missing page each show one footer linking to `/terms`. Covered by `layout.test.tsx` and `packages/terms` tests (pass in CI). The landing page's link is approved and not yet published.

#### TC-UI-02 · Landing page content rules

- **Requirement:** EXP-CON-04, EXP-DEL-03 · **Story:** De2, P3 · **Version:** 1.0
- **Steps:** read `https://sagasproject.org`.
- **Expected:** why Sagas exists comes before how it works; three steps; the corner shop is labelled "Illustrative example, invented"; the only contact is `info@civum.io` as a mail link; no community or organisation is named.
- **Status:** These rules for the current page are asserted by `content.test.ts` and `copy-doc.test.ts`, which passed in CI. This does not accept EXP-UI-04: the De4–De6 passages are approved but not yet on the page (TC-UI-04).

#### TC-UI-03 · `/dev` stays off a production build

- **Requirement:** EXP-CON-10 · **Story:** P4 · **Version:** 3.0
- **Steps:** build and start the app with `SAGAS_DEV_SANDBOX` unset; open `/dev`. Set it to `on`, rebuild and open it again.
- **Expected:** 404, then the sandbox.
- **Status:** Covered by `dev/page.setting.test.tsx` (pass in CI).

#### TC-UI-04 · The approved De4–De6 passages on the landing page (planned)

- **Requirement:** EXP-UI-04 · **Story:** De4–De6 · **Version:** not delivered
- **Preconditions:** the passages are added to the page with a new sponsor approval and copy fingerprint.
- **Steps:**
  1. Open `https://sagasproject.org`.
  2. Compare the passages on where stories are kept, how they are looked after, and who runs the project with the approved text, including the sponsor's two wording changes of 2 Nov ("Contributors will choose what is public"; De6's specific heading).
  3. Run `pnpm --filter @sagas/landing build --release`.
- **Expected:** the page shows the approved passages word for word; the release build accepts the new fingerprint.
- **Status:** Not run; passages not published.

#### TC-UI-05 · The contributing screens at `/contribute`

- **Requirement:** EXP-UI-07, EXP-INT-01 · **Story:** P9 · **Version:** 4.0, 5.0
- **Steps:**
  1. On the preview, follow the footer's "Contribute" link from the home page
     (locally, open `/contribute`).
  2. Browse the places and open a record with a photo.
  3. In the browser's developer tools (Network), watch the requests while you
     browse.
  4. Follow the footer's "Contributor terms" link.
- **Expected:** the content layer's screens inside the site's header and
  footer, styled as in their own build; records show the fixtures' real
  photos, not placeholders; their requests go to the content API setting
  (`/api/mock/capture/…` while the mock is in use); step 4 opens `/terms`. On
  the public site (`SAGAS_CONTRIBUTE` off) there is no link and `/contribute`
  is a 404. Known: audio cannot be saved or played on the preview (K-05).
- **Status:** Covered by `captureCalls.test.ts`, `scopeStyles.test.ts`,
  `mocks.test.ts`, `page.setting.test.tsx` and `layout.test.tsx` (pass in
  CI); the deploy at `655e66c` found `/contribute` answering 200 on the
  preview (TC-PLT-10). Manual run not recorded.

### 6.6 Non-functional

#### TC-NFR-01 · CPU per route on Workers

- **Requirement:** EXP-QUA-05 · **Story:** P4, P7 · **Version:** 3.0
- **Steps:** run TC-PLT-05 with 100 requests per route; export the version's invocations from Workers Logs; take the median and the 90th percentile per route.
- **Expected:** recorded per route against the Free plan's 10 ms; the sponsor decides when a route is over.
- **Status:** Recorded 25 and 27 Nov, twice on 7 Dec, and on 10 Dec (#34).
  Run 3 (10 Dec, 601 requests, all `ok`): a place's page 2 ms median (it was
  22 ms); `/` 9 ms median, 33 of 99 requests at 10 ms or more; `/dev` 26 ms
  median; `/api/sites` 4 ms median after two slow first requests (111 and
  104 ms). No request cut off. #34 is closed (P4 done).

#### TC-NFR-02 · Keyboard-only walkthrough

- **Requirement:** EXP-QUA-01 · **Story:** all delivered UI · **Version:** each cut
- **Steps:** with only the keyboard, from `/`: search the list, filter to the map area, open a place's page and come back with "Back to map", open a phrase and close it, reach the footer link.
- **Expected:** every control is reachable and operable; focus is always visible; focus returns where it was after closing a panel.
- **Status:** Not run as a recorded case.

#### TC-NFR-03 · No secret in the repository

- **Requirement:** EXP-CON-09 · **Story:** P3, P4, P8 · **Version:** each cut
- **Steps:** search the history for connection strings and tokens without printing matches, for example `git log -p | grep -cE 'postgres(ql)?://[^@ ]+:[^@ ]+@[^ ]*supabase|sk\.ey'`.
- **Expected:** 0.
- **Status:** Not run as a recorded case.

## 7. Requirements coverage

CI results and requirement acceptance are recorded separately. A green CI run
proves that the listed tests pass; it accepts a requirement only as far as
those tests assert it. Each requirement gets one disposition:

| Disposition       | Meaning                                                                                                |
| ----------------- | ------------------------------------------------------------------------------------------------------ |
| Verified          | Delivered, and an automated test or a recorded run shows the whole requirement met                     |
| Partly verified   | Delivered; the evidence covers the part named, and the rest is listed under "To close"                 |
| Fails             | A check or the code shows it is not met; a defect is logged in §8                                      |
| Awaiting evidence | Delivered, but no test asserts it and its case has no recorded run yet                                 |
| Planned           | Its story is taken or scheduled; its case is in §6, or the SRS Verification entry is the planned check |
| Not delivered     | Nobody has taken its story; the SRS Verification entry is the planned check                            |
| Superseded        | Replaced by another requirement                                                                        |

"CI" below means the run on `655e66c` (11 Dec), which passed. A "recorded"
run is one written down with its result in a pull request review or comment,
or on an issue, and linked from its case in §6.

### 7.1 Map and discovery

| Requirement | Disposition       | Evidence at the baseline                                                                                                                                                                       | Case                | To close                                         |
| ----------- | ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- | ------------------------------------------------ |
| EXP-MAP-01  | Verified          | `MapDiscovery.test.tsx` (CI); TC-MAP-07 recorded on #89 (3 Dec): every pin opens its place by mouse, keyboard and tap                                                                          | TC-MAP-01, -07      | —                                                |
| EXP-MAP-02  | Partly verified   | `page.test.tsx`, `MapDiscovery.test.tsx` (CI): all six listed without a token, integrity in words; Ema's reviews of #56                                                                        | TC-MAP-02, -10      | Record a screen-reader run of TC-MAP-02          |
| EXP-MAP-03  | Verified          | `MapUnavailable.test.ts`, `boiseDiscovery.test.ts`, `MapDiscovery.test.tsx` (CI): names and other names only, the area filter, keyboard and no-token search; TC-MAP-04 recorded on #89 (3 Dec) | TC-MAP-03, -04, -05 | — (D-01 fixed)                                   |
| EXP-MAP-04  | Partly verified   | `MapUnavailable.test.ts`, `IntegrityBadge.test.ts`, `MapDiscovery.test.tsx` (CI): bands distinct and in words, the same engraved icon on pins and list                                         | TC-MAP-02           | Icons from the 2.9.0 site `type` (K-03)          |
| EXP-MAP-05  | Partly verified   | `MapDiscovery.test.tsx` (CI): suggestions, result pin, site pins kept, out-of-area results, session renewal                                                                                    | TC-MAP-06, -12      | Screen-reader run (B2, outstanding since #90)    |
| EXP-MAP-06  | Not delivered     | —                                                                                                                                                                                              | SRS                 | B4                                               |
| EXP-MAP-07  | Awaiting evidence | Pins come from the place's neighbourhood and record locations never reach the page (code, #90, #105); no case                                                                                  | —                   | Write a case on freight-depot t1, `rec-fd-03`    |
| EXP-MAP-08  | Verified          | `sites/[slug]/page.test.tsx`, `siteDiscovery.test.ts` (CI); TC-MAP-07 recorded on #89, on a laptop and an Android phone                                                                        | TC-MAP-07           | — (re-run for 5.0: new Hays slugs)               |
| EXP-MAP-09  | Partly verified   | Phone emulation at 320–430 px, reported by the author (#101)                                                                                                                                   | TC-MAP-10           | A physical-phone run by someone new to the app   |
| EXP-MAP-10  | Partly verified   | `MapDiscovery.test.tsx`, `boiseDiscovery.test.ts` (CI): boundary layers drawn, each place inside its shape; the credit in the code                                                             | TC-MAP-11           | A physical-phone run, with and without a token   |
| EXP-MAP-11  | Partly verified   | `MapDiscovery.test.tsx` (CI): the camera kept on Boise                                                                                                                                         | TC-MAP-12           | Run TC-MAP-12                                    |
| EXP-MAP-12  | Partly verified   | `boiseDiscovery.test.ts` (CI): inside the shape, the same spot on every load; TC-MAP-09 passed on the preview (11 Dec): no coordinates sent                                                    | TC-MAP-08, -09      | Run TC-MAP-08                                    |
| EXP-MAP-13  | Partly verified   | `MapDiscovery.test.tsx` (CI): the map's state restored after a place's page; Back and Back to map recorded in TC-MAP-07                                                                        | TC-MAP-07           | List and map selection together (Da5, not taken) |

### 7.2 Narrative page, references and suggestions

| Requirement | Disposition       | Evidence at the baseline                                                                                                         | Case                 | To close                                                                    |
| ----------- | ----------------- | -------------------------------------------------------------------------------------------------------------------------------- | -------------------- | --------------------------------------------------------------------------- |
| EXP-NAR-01  | Verified          | `sites/[slug]/page.test.tsx`, `ArticleView.test.tsx`, `page.test.tsx` (CI); every place's page opened in TC-MAP-07               | TC-NAR-01, TC-MAP-07 | —                                                                           |
| EXP-NAR-02  | Verified          | `ArticleView.test.tsx` (CI): t0 records visible, no claims explained; a place without sections lists its claims                  | TC-NAR-02, -08       | —                                                                           |
| EXP-NAR-03  | Verified          | `PhraseClaims` tests, `ClaimView.test.tsx` (CI); keyboard noted in Ema's review of #33                                           | TC-NAR-04            | —                                                                           |
| EXP-NAR-04  | Partly verified   | `PhraseClaims.test.tsx` (CI): claims by weight, weight not shown                                                                 | TC-NAR-04            | Check other places weight could show                                        |
| EXP-NAR-05  | Partly verified   | `ArticleView.test.tsx` (CI): both readings with attribution and reasoning                                                        | TC-NAR-03            | An objection without a value; C2's placeholder text (K-02)                  |
| EXP-NAR-06  | Verified          | `ConfidenceIndicator.test.ts` (no agreement count), `IntegrityBadge.test.ts` (CI)                                                | TC-NAR-02, -07       | —                                                                           |
| EXP-NAR-07  | Verified          | `dev/page.test.tsx` (CI)                                                                                                         | TC-NAR-05            | —                                                                           |
| EXP-NAR-08  | Partly verified   | `ArticleView.test.tsx` (CI): collections and their members                                                                       | TC-NAR-06            | Run TC-NAR-06 for the profile that handed each record over                  |
| EXP-NAR-09  | Verified          | `ArticleView.test.tsx`, `dev/page.test.tsx` (CI): the freight depot at every moment                                              | TC-NAR-08            | —                                                                           |
| EXP-NAR-10  | Partly verified   | `ArticleView.test.tsx` (CI): waiting, both translations, the objection on the first                                              | TC-NAR-09            | Run TC-NAR-09, including where the claim sits in the list                   |
| EXP-NAR-11  | Partly verified   | `ArticleView.test.tsx`, `ClaimView.test.tsx` (CI): the transcribed part and what still waits                                     | TC-NAR-10            | The keyboard check (#105)                                                   |
| EXP-NAR-12  | Verified          | `ArticleView.test.tsx` (CI): the preview and its link, in a new tab                                                              | TC-NAR-11            | —                                                                           |
| EXP-REF-01  | Awaiting evidence | Partly delivered (#105): `SourcePanel` names who gave a claim, its source type and links to its records (code); no date; no test | SRS                  | The date (C3); a test or a case                                             |
| EXP-REF-02  | Awaiting evidence | Records are labelled as source or evidence records (code); no test                                                               | SRS                  | Add a test or a case                                                        |
| EXP-REF-03  | Partly verified   | `ArticleView.test.tsx` (CI): transcripts and translations as their own credited contributions                                    | TC-NAR-09, -10       | Records with several media types (C4)                                       |
| EXP-REF-04  | Partly verified   | `ClaimView.test.tsx`, `ArticleView.test.tsx` (CI): the original shown and attributed while it waits                              | TC-NAR-09            | Run TC-NAR-09, including where the claim sits in the list                   |
| EXP-REF-05  | Verified          | `ArticleView.test.tsx` (CI): both translations credited, the objection on the first, the original reachable                      | TC-NAR-09            | —                                                                           |
| EXP-REF-06  | Not delivered     | Not shown on the freight depot (K-04)                                                                                            | SRS                  | C4, following the sponsor's answer on #11 (11 Dec); not needed in release 2 |
| EXP-REF-07  | Not delivered     | Not shown on the freight depot (K-04)                                                                                            | SRS                  | C4, following the sponsor's answer on #11 (11 Dec); not needed in release 2 |
| EXP-REF-08  | Not delivered     | —                                                                                                                                | SRS                  | Epic E                                                                      |
| EXP-REF-09  | Not delivered     | —                                                                                                                                | SRS                  | E1                                                                          |
| EXP-SUG-01  | Not delivered     | —                                                                                                                                | SRS                  | D1                                                                          |
| EXP-SUG-02  | Not delivered     | —                                                                                                                                | SRS                  | D1, Da8, Da10                                                               |
| EXP-SUG-03  | Not delivered     | —                                                                                                                                | SRS                  | Epic D                                                                      |
| EXP-SUG-04  | Not delivered     | —                                                                                                                                | SRS                  | D2 (rewritten for 2.9.0, #97)                                               |
| EXP-SUG-05  | Not delivered     | —                                                                                                                                | SRS                  | D3                                                                          |
| EXP-SUG-06  | Not delivered     | —                                                                                                                                | SRS                  | D4                                                                          |

### 7.3 Site, terms, brand and other layers

| Requirement | Disposition     | Evidence at the baseline                                                                                                                                      | Case      | To close                                                   |
| ----------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ---------------------------------------------------------- |
| EXP-UI-01   | Partly verified | `layout.test.tsx`, `packages/terms` tests (CI); TC-UI-01 recorded on #71 (20 Nov)                                                                             | TC-UI-01  | Publish the landing page's approved link                   |
| EXP-UI-02   | Partly verified | `mapContrast.test.ts` (CI): the palette meets AA on the map                                                                                                   | SRS       | Tokens across the app and the landing page (Michael, #75)  |
| EXP-UI-03   | Planned         | Checks recorded in `DE8-OLDER-READER-REVIEW.md`                                                                                                               | SRS       | The observed session (Michael)                             |
| EXP-UI-04   | Planned         | Passages approved 2 Nov; not on the page. The landing tests cover the current copy, not these passages                                                        | TC-UI-04  | Publish De4–De6 and run TC-UI-04                           |
| EXP-UI-05   | Planned         | —                                                                                                                                                             | SRS       | De9 (Michael); the preview it needs is up                  |
| EXP-UI-06   | Planned         | Proposed in decision 0002; review pending                                                                                                                     | SRS       | Decision 0002, De10                                        |
| EXP-UI-07   | Partly verified | `captureCalls.test.ts`, `scopeStyles.test.ts`, `mocks.test.ts`, `page.setting.test.tsx`, `layout.test.tsx` (CI); `/contribute` 200 on the preview (TC-PLT-10) | TC-UI-05  | Run TC-UI-05; audio on the preview (K-05)                  |
| EXP-INT-01  | Verified        | `layer-apis.test.ts`, mock route test, `captureCalls.test.ts` (CI)                                                                                            | TC-PLT-08 | — (repeat TC-PLT-08 when a setting switches to a real API) |
| EXP-INT-02  | Planned         | —                                                                                                                                                             | SRS       | P13 (Ema)                                                  |

### 7.4 Data

| Requirement | Disposition       | Evidence at the baseline                                                                                                             | Case                 | To close                         |
| ----------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------ | -------------------- | -------------------------------- |
| EXP-DAT-01  | Verified          | TC-DAT-01 recorded on #20 (23 Oct): all 24 states read back as the fixtures                                                          | TC-DAT-01            | — (for the snapshot model)       |
| EXP-DAT-02  | Not delivered     | Coordinate order used by the map (code); no spatial store                                                                            | SRS                  | B4                               |
| EXP-DAT-03  | Partly verified   | `ArticleView.test.tsx` (CI): sections from the contract                                                                              | TC-NAR-01            | Check grouping by source record  |
| EXP-DAT-04  | Verified          | CI's fixture drift check; TC-DAT-02 recorded on #45 (4 Nov)                                                                          | TC-DAT-02            | —                                |
| EXP-DAT-05  | Planned           | —                                                                                                                                    | SRS                  | Da8 (Zane, #96)                  |
| EXP-DAT-06  | Planned           | No layer-only tables exist yet                                                                                                       | SRS                  | Da8                              |
| EXP-DAT-07  | Awaiting evidence | Search results live only in component state (code); no test                                                                          | TC-MAP-06            | Code review recorded in the case |
| EXP-DAT-08  | Not delivered     | —                                                                                                                                    | SRS                  | Da10 (stretch)                   |
| EXP-DAT-09  | Not delivered     | —                                                                                                                                    | SRS                  | Da11                             |
| EXP-DAT-10  | Verified          | Hosted fixtures (TC-DAT-03); the preview reads them, and every deploy's 25 data responses matched the fixtures (TC-PLT-10, 7–10 Dec) | TC-DAT-03, TC-PLT-10 | —                                |

### 7.5 Quality and constraints

| Requirement | Disposition       | Evidence at the baseline                                                                                                                                                                   | Case                 | To close                                            |
| ----------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------- | --------------------------------------------------- |
| EXP-QUA-01  | Partly verified   | Landing contrast and structure tests, `mapContrast.test.ts`, keyboard tests on the map and phrases (CI); one automated scan reported in #90                                                | TC-NFR-02            | Run TC-NFR-02; automated accessibility checks in CI |
| EXP-QUA-02  | Partly verified   | Landing viewport test (CI); place pages on an Android phone (TC-MAP-07); phone emulation (#90, #101)                                                                                       | TC-PLT-03, TC-MAP-10 | A physical-phone run of TC-MAP-10                   |
| EXP-QUA-03  | Partly verified   | `tokens.test.ts` (CI) for the landing page; the app's palette in its Tailwind settings (#90)                                                                                               | SRS                  | Tokens across the app (De13)                        |
| EXP-QUA-04  | Awaiting evidence | Pages read through the read model (code review)                                                                                                                                            | —                    | Record the review in a pull request                 |
| EXP-QUA-05  | Verified          | TC-NFR-01, run 3 (10 Dec): no request cut off, a place's page about 2 ms; the sponsor's sizing; P4 closed (#34)                                                                            | TC-NFR-01            | — (repeat after a route changes)                    |
| EXP-CON-01  | Partly verified   | `ConfidenceIndicator` (no agreement count), `IntegrityBadge` tests (CI)                                                                                                                    | TC-NAR-03, -07       | Check each place's page by hand                     |
| EXP-CON-02  | Awaiting evidence | "Development data" notice on `/` and every place's page (code); no test                                                                                                                    | TC-NAR-01            | Run TC-NAR-01                                       |
| EXP-CON-03  | Verified          | The hosted database holds the fixtures only (TC-DAT-03; reloaded 7 Dec)                                                                                                                    | TC-DAT-03            | —                                                   |
| EXP-CON-04  | Verified          | Landing content, copy and approval tests (CI) for the current page                                                                                                                         | TC-UI-02, TC-PLT-04  | — (repeat for each newly approved copy)             |
| EXP-CON-05  | Verified          | Record: the sponsor made every sign-up and purchase (#11); nothing was bought for P4 (#34)                                                                                                 | —                    | —                                                   |
| EXP-CON-06  | Verified          | Git history: only upstream syncs touch `packages/contracts` and `packages/fixtures`                                                                                                        | —                    | —                                                   |
| EXP-CON-07  | Verified          | `MapUnavailable.test.ts`, `boiseDiscovery.test.ts`, `sitePresentation.test.ts` (CI); TC-MAP-04 recorded on #89 (3 Dec)                                                                     | TC-MAP-04, -08       | — (D-01 fixed)                                      |
| EXP-CON-08  | Verified          | `layer-apis.test.ts`, `captureCalls.test.ts` (CI)                                                                                                                                          | TC-PLT-08            | —                                                   |
| EXP-CON-09  | Partly verified   | Warmer and `database-env` tests (CI); the preview's Worker has no database secret (`deploy-app.yml`)                                                                                       | TC-NFR-03            | Run TC-NFR-03                                       |
| EXP-CON-10  | Verified          | `dev/page.setting.test.tsx` (CI); `/dev` on for the preview (TC-PLT-10) and off in `wrangler.public.jsonc`                                                                                 | TC-UI-03, TC-PLT-10  | — (check it is off on the public site, TC-PLT-11)   |
| EXP-CON-11  | Verified          | `warm.test.ts` (CI); call count rose by one per run (TC-PLT-06, 22 Nov)                                                                                                                    | TC-PLT-06            | —                                                   |
| EXP-CON-12  | Verified          | TC-MAP-09 passed on the preview (11 Dec): no address, coordinates or record location in any answer or in the browser; `route.test.ts`, `page.test.tsx` (CI); derived requirement (SRS G17) | TC-MAP-09            | — (the sponsor's confirmation, G17)                 |

### 7.6 Delivery obligations

| Requirement | Disposition       | Evidence at the baseline                                                                                                                                                        | Case                 | To close                                             |
| ----------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | ---------------------------------------------------- |
| EXP-DEL-01  | Awaiting evidence | CI blocks merges in practice; no recorded run                                                                                                                                   | TC-PLT-01            | Run TC-PLT-01                                        |
| EXP-DEL-02  | Verified          | Record: P2 proposal approved 9 Oct (#8)                                                                                                                                         | —                    | —                                                    |
| EXP-DEL-03  | Verified          | Live since 19 Oct; deploy on `655e66c` passed                                                                                                                                   | TC-PLT-02, -03       | — (TC-PLT-03 is a periodic check)                    |
| EXP-DEL-04  | Partly verified   | Code merged (#20); TC-DAT-01 recorded                                                                                                                                           | TC-DAT-01            | The data-model note (#26)                            |
| EXP-DEL-05  | Verified          | The seed loaded the hosted database (24 Nov, 7 Dec); idempotence recorded (TC-DAT-02, #45)                                                                                      | TC-DAT-02            | —                                                    |
| EXP-DEL-06  | Superseded        | Replaced by EXP-DAT-05 (Da8)                                                                                                                                                    | —                    | —                                                    |
| EXP-DEL-07  | Partly verified   | Records for De1 and De2 (#9, #18, #24)                                                                                                                                          | —                    | No De3 record                                        |
| EXP-DEL-08  | Awaiting evidence | Demos happen at meetings; no written record                                                                                                                                     | —                    | Note each demo on #11                                |
| EXP-DEL-09  | Verified          | Decision records 0001–0004; questions on #11                                                                                                                                    | —                    | — (ongoing)                                          |
| EXP-DEL-10  | Verified          | Proposal approved 8 Nov (#42); test runs 21 Nov to 10 Dec; the test Worker deleted; P4 closed (#34)                                                                             | TC-PLT-05, TC-NFR-01 | — (the clean-up pull request removes the test files) |
| EXP-DEL-11  | Verified          | Live 7 Dec; every merge publishes and checks itself; rollback written in `apps/web/README.md`; the address attached (#92)                                                       | TC-PLT-10            | — (TC-PLT-10 step 5 not run)                         |
| EXP-DEL-12  | Verified          | Two scheduled runs (TC-PLT-06, #73)                                                                                                                                             | TC-PLT-06            | —                                                    |
| EXP-DEL-13  | Partly verified   | Release 1 sent and merged upstream 6 Dec; its CI checks passed and its route walkthrough was reported (TC-PLT-09). Release 2 sent 11 Dec (Civum/sagas#15), built from `655e66c` | TC-PLT-09            | Release 2 merged upstream                            |
| EXP-DEL-14  | Planned           | Workflows merged in the fork (#107) and sent with release 2                                                                                                                     | TC-PLT-11            | The first deploy from upstream (Ema, #106)           |
| EXP-DEL-15  | Not delivered     | P11 narrowed by the sponsor (8 Dec); not written                                                                                                                                | SRS                  | P11, P10, P5                                         |
| EXP-DEL-16  | Planned           | —                                                                                                                                                                               | SRS                  | H1 (everyone)                                        |
| EXP-DEL-17  | Partly verified   | Document merged (#80)                                                                                                                                                           | —                    | The sponsor reads it                                 |
| EXP-DEL-18  | Partly verified   | De7 drafts merged (#40, #47)                                                                                                                                                    | SRS                  | De11 (Michael)                                       |
| EXP-DEL-19  | Planned           | This documentation set, in review; due 12 Dec                                                                                                                                   | —                    | Team review and approval                             |

**Totals at the baseline** (95 requirements): Verified 32 · Partly verified 29 · Fails 0 · Awaiting evidence 8 · Planned 10 · Not delivered 15 · Superseded 1. Recount when a row changes.
v0.5's totals at `c0cbc4e` were Verified 16 · Partly verified 26 · Fails 3 ·
Awaiting evidence 8 · Planned 16 · Not delivered 25 · Superseded 1.

## 8. Defects and known issues

| ID   | Summary                                                                                                                                                                                                                                                                                                                                                                                                                                              | Requirement                      | Found                                                | Owner                  | Status                                                                                                                                                                         |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- | ---------------------------------------------------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| D-01 | The list's search matched a place's address and the list showed it; the placeholder offered address search.                                                                                                                                                                                                                                                                                                                                          | EXP-MAP-03, EXP-CON-07           | Sponsor, #67, 20 Nov; code at `c0cbc4e`              | Sam                    | **Fixed in 4.0** (#89, #90); TC-MAP-04 passed on `1f66813` (3 Dec). Release 1 upstream keeps it until release 2 merges                                                         |
| D-02 | At `c0cbc4e`, full place records reached the browser: each `Site`, with its `address` and `coordinates`, went to the client component `MapDiscovery`; `/api/sites` returned full `Site` objects and `/api/sites/[slug]` the whole state, records' `capturedLocation` included; pins were drawn at `site.coordinates`.                                                                                                                                | EXP-CON-12 (derived), EXP-MAP-12 | Document review, 2 Dec; code at `c0cbc4e`            | Sam (M8), Canon (#105) | **Closed in 4.0**: fixed by #90, #101 and #105; TC-MAP-09 passed on the preview on 11 Dec (`05e6603`). Whether contributors' words that match an address are masked is SRS G17 |
| K-01 | Pins and list entries linked to `/sites/<slug>`, which did not exist.                                                                                                                                                                                                                                                                                                                                                                                | EXP-MAP-01, EXP-MAP-08           | Sponsor, #59, 12 Nov                                 | Sam                    | **Closed in 4.0** by M4 (#89)                                                                                                                                                  |
| K-02 | Unfinished panels. `DetailDisputes` shows C2's placeholder text ("TODO: 1 contested detail(s), …") under every claim with a disputed detail that `ClaimView` shows, so it is visible on the freight depot's page, the preview included (seen 11 Dec). `SourcePanel` shows the source type's raw value (`community_oral`, `family_oral`, `firsthand`) and not the claim's date. `VersionTimeline` is an unused stub. `TranslationPanel` is done (N7). | EXP-NAR-05, EXP-REF-01           | Code at `05e6603` and `655e66c`; the preview, 11 Dec | —                      | Known; C2 and C3 not taken. Release 2 carries it                                                                                                                               |
| K-03 | Map icons are chosen per place (`siteIllustration(slug)`), not from the optional `site.type` that contract 2.9.0 adds.                                                                                                                                                                                                                                                                                                                               | EXP-MAP-04                       | #99's follow-ups, 7 Dec                              | Sam (M3)               | Known                                                                                                                                                                          |
| K-04 | The freight depot's page shows neither an unreviewed report nor an upload still processing.                                                                                                                                                                                                                                                                                                                                                          | EXP-REF-06, EXP-REF-07           | N6 (#105); questions on #11, 9 Dec                   | —                      | Answered on #11 (11 Dec): a reported record stays off the public page; a processing upload shows as being prepared. Not built; not needed in release 2                         |
| K-05 | At `/contribute`, the content layer's audio cannot be saved or played on the preview: the capture mock has no `/records/audio` routes, and their player links to `/api/records/audio/<id>/file`, which the site's fetch rerouting cannot redirect. Their styles were restored by #112. Whether their map shows pins against the mock was not checked after #111.                                                                                     | EXP-UI-07                        | #104, 8 Dec; #111, 11 Dec                            | —                      | Known                                                                                                                                                                          |

Raise a new defect as an issue in the fork, add it here with its ID, and link
the fixing pull request when it closes.

## 9. Test status at the baseline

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
| Requirement acceptance                                              | Separate from the CI results above: see §7 (32 verified, 29 partly verified, 0 failing of 95)                                                 |

## 10. Change record

| Version | Date       | Change                                                                                                                                                                                                                                                                                                                                                         | Approval              |
| ------- | ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| 0.1     | 2026-12-02 | First test plan: strategy, automated inventory, test cases                                                                                                                                                                                                                                                                                                     | Pending               |
| 0.2     | 2026-12-02 | After document review: CI results kept apart from acceptance; a disposition for all 95 requirements (§7); TC-UI-04, TC-MAP-08, TC-MAP-09; D-02                                                                                                                                                                                                                 | Pending               |
| 0.3     | 2026-12-02 | After confirmation review: TC-MAP-09 checks each response before searching it, covers `/api/sites/[slug]` and record locations, and looks for fields rather than street names; a Blocked result; EXP-MAP-02 partly verified; TC-PLT-09 records CI and the route walkthrough separately                                                                         | Pending               |
| 0.4     | 2026-12-02 | TC-MAP-09 needs a Mapbox token at build time and marks the map step Blocked without it; TC-PLT-10 checks routes the preview serves before M4                                                                                                                                                                                                                   | Pending               |
| 0.5     | 2026-12-02 | Vocabulary: "account" replaced with the service or ownership meant (Michael's review, #88)                                                                                                                                                                                                                                                                     | Pending               |
| 0.6     | 2026-12-11 | Rebased on `05e6603` (course version 4.0, cut early) and contract 2.9.0: cases for M4–M8, N6–N9, P7 and P9 (TC-MAP-07, -08, -10 to -12, TC-NAR-08 to -11, TC-PLT-10, TC-UI-05); TC-PLT-11 follows the README; recorded review runs added; automated inventory recounted; D-01 and K-01 closed, D-02 fixed in code, K-03 to K-05 added; dispositions reassessed | Pending               |
| 0.7     | 2026-12-11 | TC-MAP-09 run on the preview and passed: the case now covers the place pages and the freight depot at t1, searches a browser capture, and looks for fields as data; D-02 closed; EXP-CON-12 verified; raw source types added to K-02                                                                                                                           | Michael, #88 (11 Dec) |
| 0.8     | 2026-12-11 | Rebased on `655e66c` (course version 5.0, the code of release 2): §5 counts (`page.setting.test.tsx` new, `layout.test.tsx` and `scopeStyles.test.ts` grown); TC-PLT-02, TC-PLT-10, TC-PLT-11, TC-DAT-03, TC-MAP-07, TC-MAP-09 and TC-UI-05 updated; EXP-REF-06, -07, EXP-UI-07, EXP-DEL-13 and -14 evidence; K-02, K-04, K-05; §9                             | Pending               |
