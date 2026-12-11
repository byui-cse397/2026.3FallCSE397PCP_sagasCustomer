# Software Test Plan

## Sagas — Experience Layer

| Document control | Value                                                                                                                       |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Course / team    | CSE 397; BYU–Idaho Experience team                                                                                          |
| Version          | 0.5 — draft for team review                                                                                                 |
| Prepared         | 2026-12-02                                                                                                                  |
| Test baseline    | Fork `main` at `c0cbc4e` (1 December 2026), contract 2.8.0                                                                  |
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

| Item                  | Version under test                                                    | Notes                                              |
| --------------------- | --------------------------------------------------------------------- | -------------------------------------------------- |
| `apps/web`            | `c0cbc4e`                                                             | Next.js 16; run locally, on `/dev`, and on Workers |
| `apps/landing`        | `c0cbc4e`; live at `sagasproject.org`                                 | Static page                                        |
| `apps/db-warmer`      | `c0cbc4e`; live as `sagas-db-warmer`                                  | Scheduled Worker                                   |
| `packages/read-model` | `c0cbc4e`                                                             | With `apps/ui-api`'s local database and seed       |
| `packages/terms`      | `c0cbc4e`                                                             | Terms renderer                                     |
| Workflows             | `ci.yml`, `deploy-landing.yml`, `db-warmer.yml`, `p4-test-worker.yml` | Pipeline behaviour                                 |

Test data is the sponsor's fixtures: six sites (the corner shop, the freight
depot, Gaskell's Lunch Counter, 1114 Hays Street, 1116 Hays Street, the Hoefer
bench), each at four moments, t0 to t3. The corner shop and the freight depot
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
- **A course version** is cut when its week ends; its VDD lists the cases run
  and their results.
- **A release** goes upstream when the release branch starts and its tests
  pass (`docs/WORKING-TOGETHER.md`).

### 4.3 Suspension and resumption

Hosted tests (TC-DAT-03, TC-PLT-05, TC-PLT-06, TC-NFR-01) stop if the Supabase
project pauses; only the sponsor can resume it. They resume when the warmer's
next run logs `warmed`.

### 4.4 Environments

| Environment | Set-up                                                                                                                                  |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Local       | Node 22, pnpm 9, Docker; `pnpm --filter @sagas/ui-api db:up` and `db:seed`; `pnpm dev:web`; Mapbox token optional (see [SIP](./SIP.md)) |
| CI          | GitHub Actions `ubuntu-latest`, `ci.yml`                                                                                                |
| Cloudflare  | The sponsor's Cloudflare: `sagas-landing`, `sagas-db-warmer`; the preview at `test.sagasproject.org` from P7                            |

Browsers and phone sizes that define acceptance are not decided (SRS G09).
Until they are, run manual cases in a current desktop browser and on one phone.

### 4.5 Risks

| Risk                                                | Mitigation                                                            |
| --------------------------------------------------- | --------------------------------------------------------------------- |
| No end-to-end browser tests                         | Manual cases in §6 at each version cut                                |
| No automated accessibility checks                   | Keyboard cases (TC-NFR-02); landing contrast tests; De8               |
| Mocks differ from the real APIs                     | Re-run affected cases when a layer's setting switches to its real API |
| Workers Free CPU limit (10 ms)                      | TC-NFR-01 on each route before and after P7                           |
| The deploy token expires at the end of the semester | P12 moves deploys upstream; SIP records how to deploy without it      |

## 5. Automated tests

The fork's own automated tests at the baseline, by file. Counts are test calls
in the file; `it.each` counts once. The sponsor's fixture acceptance and
contract tests (`packages/fixtures/acceptance`) run in CI as well.

| File                                                              | Tests | What it checks                                                                                                                                                                                     | SRS                       |
| ----------------------------------------------------------------- | ----: | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------- |
| `apps/landing/src/content.test.ts`                                |    17 | No organisation named but the contact address; invented example labelled; why before how; three steps; words to avoid; draft banner and `noindex` only while unapproved; exactly the approved copy | EXP-CON-04, EXP-DEL-03    |
| `apps/landing/src/copy-doc.test.ts`                               |    12 | The page and `LANDING-PAGE-COPY.md` match field by field                                                                                                                                           | EXP-CON-04                |
| `apps/landing/src/render.test.ts`                                 |    11 | Language and phone viewport; one `h1`, no skipped levels; skip link and landmarks; visible focus; no JavaScript; escaping                                                                          | EXP-QUA-01, EXP-QUA-02    |
| `apps/landing/src/approval.test.ts`                               |     7 | Release build refuses a draft or changed copy; the fingerprint changes with any visible word                                                                                                       | EXP-CON-04                |
| `apps/landing/src/tokens.test.ts`                                 |     2 | Token colour pairs meet WCAG AA 4.5:1                                                                                                                                                              | EXP-QUA-01, EXP-QUA-03    |
| `apps/landing/src/build.test.ts`                                  |     1 | The build writes `index.html` and `styles.css`                                                                                                                                                     | EXP-DEL-03                |
| `apps/web/src/features/map/MapDiscovery.test.tsx`                 |    12 | Address suggestions drop a pin and keep site pins; Mapbox session renewal; area filter; same integrity text on pins and list; list without a token; places without locations                       | EXP-MAP-01, -02, -04, -05 |
| `apps/web/src/features/map/MapUnavailable.test.ts`                |     9 | Integrity treatments distinct and described; text filter; viewport filter. **One test asserts address matching (D-01)**                                                                            | EXP-MAP-02, -03, -04      |
| `apps/web/src/features/article/ArticleView.test.tsx`              |     8 | Sections in order; both disputed readings with attribution and reasoning; t0 records visible; collections; a page with nothing still valid                                                         | EXP-NAR-01, -02, -05, -08 |
| `apps/web/src/features/article/ClaimView.test.tsx`                |     6 | Detail highlighting by position, merged overlaps, untranslated fallback                                                                                                                            | EXP-NAR-03, EXP-REF-04    |
| `apps/web/src/features/article/PhraseClaims.test.tsx`             |     4 | Phrases as buttons; claims by weight; extensions nested once                                                                                                                                       | EXP-NAR-03, EXP-NAR-04    |
| `apps/web/src/features/article/PhraseClaims.interaction.test.tsx` |     2 | Closing returns focus; a state change closes the phrase                                                                                                                                            | EXP-NAR-03, EXP-QUA-01    |
| `apps/web/src/features/article/ConfidenceIndicator.test.ts`       |     4 | Agreement never reported as corroboration; silence is not doubt                                                                                                                                    | EXP-NAR-06, EXP-CON-01    |
| `apps/web/src/features/site/IntegrityBadge.test.ts`               |     5 | Sparse is "thin", never failure; never decreases                                                                                                                                                   | EXP-NAR-06, EXP-MAP-04    |
| `apps/web/src/features/site/IntegrityBadge.render.test.tsx`       |     1 | Described in words without scores or counts                                                                                                                                                        | EXP-CON-01                |
| `apps/web/src/lib/layer-apis.test.ts`                             |    15 | Mocks by default; settings switch one layer at a time; never fall back; refuse bad addresses                                                                                                       | EXP-INT-01, EXP-CON-08    |
| `apps/web/src/app/api/mock/[layer]/[[...path]]/route.test.ts`     |     5 | Both mocks served; POST passed through; 404 for an unknown layer                                                                                                                                   | EXP-INT-01                |
| `apps/web/src/app/dev/page.test.tsx`                              |     3 | `/dev` steps through four states; t0 without sections                                                                                                                                              | EXP-NAR-07                |
| `apps/web/src/app/dev/page.setting.test.tsx`                      |     3 | `/dev` answers 404 unless `SAGAS_DEV_SANDBOX` allows it                                                                                                                                            | EXP-CON-10                |
| `apps/web/src/app/page.test.tsx`                                  |     1 | Home shows the corner shop beside all six places without a token                                                                                                                                   | EXP-MAP-02, EXP-NAR-01    |
| `apps/web/src/app/layout.test.tsx`                                |     1 | Contributor terms reachable from every app page                                                                                                                                                    | EXP-UI-01                 |
| `apps/web/src/cloudflare/database-env.test.ts`                    |     8 | Hyperdrive string becomes `DATABASE_URL`; nothing without a binding                                                                                                                                | EXP-DAT-10, EXP-CON-09    |
| `apps/web/src/app/api/test-worker/connection/route.test.ts`       |     3 | The test Worker's connection check (temporary)                                                                                                                                                     | EXP-DEL-10                |
| `apps/db-warmer/src/warm.test.ts`                                 |    14 | Read-only query; `now()` so Hyperdrive never caches; no fallback string; errors never repeat the connection string                                                                                 | EXP-CON-11, EXP-CON-09    |
| `apps/db-warmer/src/config.test.ts`                               |     8 | Cron listed; at most one trigger; no public address; Hyperdrive only; logs on; README matches; bundle size                                                                                         | EXP-DEL-12                |
| `apps/db-warmer/src/index.test.ts`                                |     3 | Scheduled handler only; one log line; failures throw                                                                                                                                               | EXP-DEL-12                |
| `packages/terms/src/index.test.ts`                                |     4 | Terms render structurally; unsupported Markdown fails; unsafe links are not links                                                                                                                  | EXP-UI-01                 |

Not covered by automated tests: `packages/read-model` and its seed (Da1, Da2),
`apps/ui-api`, the deploy workflows themselves, and anything in a real browser.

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
- **Status:** Deploys passed on `c0cbc4e`, `3501db3` and `4aa355c`; step 3 not run.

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
- **Status:** Passed 21 and 25 Nov (runs linked on #34).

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
  2. No page calls another layer yet. When the first one does: set `SAGAS_CAPTURE_API` to an address that does not answer, restart, and load that page.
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

#### TC-PLT-10 · The preview publishes from the pipeline (planned)

- **Requirement:** EXP-DEL-11, EXP-QUA-05 · **Story:** P6, P7 · **Version:** 4.0 (planned)
- **Steps:**
  1. Merge a pull request to `main`.
  2. Open `https://test.sagasproject.org/` and check the map, the list of six
     places and the corner shop's article; open `/terms`; then fetch
     `https://test.sagasproject.org/api/sites/corner-shop?state=t3` and check
     that it answers `200` with JSON holding the corner shop's claims. Pages
     for each place answer 404 until M4 ships (K-01); add a place page to
     this step then.
  3. Check the page source for `noindex` or the robots setting P7 chooses.
  4. Follow the README's rollback steps on a harmless change.
- **Expected:** the merge publishes; pages read from the hosted database with fixture data only; search engines are told to skip it; rollback restores the previous version.
- **Status:** Not run; feature not delivered.

#### TC-PLT-11 · The site deploys from upstream (planned)

- **Requirement:** EXP-DEL-14 · **Story:** P12 · **Version:** 5.0 (planned)
- **Steps:** after release 2 merges and the sponsor adds the secrets, run the first deploy from `Civum/sagas`; open `https://sagasproject.org` and `https://app.sagasproject.org`.
- **Expected:** both answer from upstream's deployment; the fork's deploy no longer serves the public addresses.
- **Status:** Not run; feature not delivered.

### 6.2 Data

#### TC-DAT-01 · The read model reads the local database

- **Requirement:** EXP-DAT-01, EXP-QUA-04 · **Story:** Da1 · **Version:** 1.0
- **Steps:**
  1. `pnpm --filter @sagas/ui-api db:up`, `db:seed`, then `pnpm dev:web`; open `/`.
  2. Stop the database (`db:down`) and restart `pnpm dev:web`.
- **Expected:** 1 shows all six places and the corner shop; 2 fails with "Experience database not reachable" and the two commands to run.
- **Status:** Not run as a recorded case.

#### TC-DAT-02 · The seed is idempotent and works on any database

- **Requirement:** EXP-DEL-05, EXP-DAT-04 · **Story:** Da2 · **Version:** 2.0
- **Steps:**
  1. Run `pnpm --filter @sagas/ui-api db:seed` twice.
  2. `pnpm --filter @sagas/ui-api db:psql`, then `select slug, count(*) from experience_read_model group by slug;`
- **Expected:** six slugs, four rows each (24 rows); running the seed again changes nothing.
- **Status:** Not run as a recorded case.

#### TC-DAT-03 · The hosted database holds the fixtures

- **Requirement:** EXP-DAT-10 · **Story:** Da4 · **Version:** 3.0
- **Steps:** in the Supabase SQL editor, `select count(*) from public.experience_read_model;` (read only).
- **Expected:** 24.
- **Status:** Passed 25 Nov (24 rows in `public`; #34).

### 6.3 Map and discovery

#### TC-MAP-01 · Pins for every place, with a token

- **Requirement:** EXP-MAP-01 · **Story:** M1, B1 · **Version:** 3.0
- **Preconditions:** local, `NEXT_PUBLIC_MAPBOX_TOKEN` set to your own public token.
- **Steps:**
  1. Open `/`.
  2. Press Tab until a pin has focus; press Enter.
- **Expected:** six pins, the map fitted around them; pins take keyboard focus. Enter follows the pin's link to `/sites/<slug>`, which is a 404 until M4 (K-01).
- **Status:** Not run as a recorded case.

#### TC-MAP-02 · The list without a token

- **Requirement:** EXP-MAP-02, EXP-MAP-04 · **Story:** M1, B3 · **Version:** 3.0
- **Steps:**
  1. Unset `NEXT_PUBLIC_MAPBOX_TOKEN`, restart, open `/`.
  2. Read the list with a screen reader.
- **Expected:** all six places listed; each says in words how well documented it is ("Thin record", "Growing record", "Well documented" or "Richly documented"); no score or count.
- **Status:** Covered by `page.test.tsx` and `MapDiscovery.test.tsx` (pass in CI); screen-reader run not recorded.

#### TC-MAP-03 · Search by name and other names

- **Requirement:** EXP-MAP-03 · **Story:** M2, B3 · **Version:** 3.0
- **Steps:** in the list's search field, type `corner`, then `ferris`, then `LUNCH`, then clear it with the keyboard.
- **Expected:** "The corner shop" for the first two (its other name is "Ferris's"); "Gaskell's Lunch Counter" for the third; clearing shows all six and keeps focus in the field.
- **Status:** Not run as a recorded case.

#### TC-MAP-04 · Search never matches an address, and the list shows none

- **Requirement:** EXP-MAP-03, EXP-CON-07 · **Story:** M2, B3 · **Version:** 3.0
- **Steps:**
  1. In the list's search field, type `4th St` (part of the corner shop's address), then `Bannock` (part of Gaskell's).
  2. Read every list entry and the search field's placeholder.
- **Expected:** no place matches either search; no entry shows a street address (the city may show); the placeholder does not offer address search.
- **Status:** **Expected to fail** by code inspection: `siteDiscovery.ts` searches `site.address`, and `MapUnavailable.tsx` shows it and says "Search by name, alternate name, or address". Defect D-01.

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
- **Expected:** suggestions appear as you type; choosing one moves the map and drops a result pin; the fixture pins stay; in step 2 no site is singled out, and nothing is stored.
- **Status:** Covered in part by `MapDiscovery.test.tsx` (pass in CI); manual run not recorded.

#### TC-MAP-07 · A pin opens its site (planned)

- **Requirement:** EXP-MAP-08 · **Story:** M4 · **Version:** not delivered
- **Steps:** for each fixture site, open its page from its pin with a mouse, from its pin with the keyboard, from its list entry, and on a phone.
- **Expected:** each opens that site's page.
- **Status:** Not run; feature not delivered.

#### TC-MAP-08 · Each place shown inside its neighbourhood (planned)

- **Requirement:** EXP-MAP-12, EXP-CON-07 · **Story:** M8 · **Version:** not delivered
- **Steps:**
  1. With a token, load `/` three times and note each pin's position.
  2. Zoom in on each pin as far as the map allows.
  3. Read the list, and each place's page once M4 exists.
- **Expected:** each pin sits inside its neighbourhood's shape, at the same spot on every load, never at the place's coordinates; zooming in shows nothing more precise; the list and pages name the neighbourhood and no address.
- **Status:** Not run; feature not delivered. Today pins sit at `site.coordinates`.

#### TC-MAP-09 · Nothing more precise than the neighbourhood reaches the browser

- **Requirement:** EXP-CON-12 (proposed), EXP-MAP-12 · **Story:** M8 and the D-02 fix · **Version:** required before real place data
- **Preconditions:** local, seeded; your own public Mapbox token (`pk.…`) in
  `.env` as `NEXT_PUBLIC_MAPBOX_TOKEN` **before** the build, because the value
  is built into the page and setting it afterwards does nothing; then a
  production build running (`pnpm --filter @sagas/web build`, then
  `pnpm --filter @sagas/web start`).
  Two fixture places to look for (from `packages/fixtures/states/*.t3.json`):
  the corner shop, coordinates `[-116.2016, 43.6149]`; Gaskell's Lunch
  Counter, coordinates `[-116.20087, 43.61759]`. The check looks for the
  `address` field and the coordinates, not for street names: contributors'
  own words can name a street (a Gaskell's claim says "on the corner of 9th
  and Bannock"), and that is their text, not the place's address field.
- **Steps:**
  1. Fetch every route that can carry place data, saving each response and
     printing its status and type:

     ```bash
     curl -sS -o home.html -w '%{http_code} %{content_type}\n' http://localhost:3000/
     curl -sS -o sites.json -w '%{http_code} %{content_type}\n' http://localhost:3000/api/sites
     curl -sS -o corner.json -w '%{http_code} %{content_type}\n' 'http://localhost:3000/api/sites/corner-shop?state=t3'
     curl -sS -o gaskells.json -w '%{http_code} %{content_type}\n' 'http://localhost:3000/api/sites/gaskells-lunch-counter?state=t3'
     ```

  2. Confirm each response is the real one before looking for anything in it:
     each line printed `200`, with `text/html` for `home.html` and
     `application/json` for the others; `grep -c 'The corner shop' home.html`
     is at least 1; `grep -o '"slug"' sites.json | wc -l` is 6;
     `grep -c '"claims"' corner.json gaskells.json` is at least 1 for each.
     If any check fails, stop: the case is **Blocked**, not passed.
  3. Look for the address field (plain, or escaped as `\"address\":` inside
     the page's embedded data) and the coordinates in all four files:

     ```bash
     grep -cE 'address\\?":|116\.2016|43\.6149|116\.20087|43\.61759' home.html sites.json corner.json gaskells.json
     ```

  4. In the browser's developer tools (Network), reload `/` and check that the
     map draws with its pins and the list shows six places. Then use the list
     and the map, and search every response, including the `?_rsc=` requests,
     for `address":` and the four coordinate values. Without a token, or if
     Mapbox fails to load, the app shows only the list: mark step 4
     **Blocked** and record steps 1–3 on their own.
  5. Records carry their own location too (`capturedLocation`, for example the
     freight depot's `rec-fd-03` at `[-116.2094, 43.6145]`). Search
     `/api/sites/freight-depot?state=t1` for it the same way, after checking
     the response as in step 2. Whether EXP-CON-12 covers record locations is
     part of SRS G17, as is whether a contributor's words naming a street
     should be treated differently; record the result either way.
- **Expected:** step 2 passes; step 3 prints 0 for every file; step 4 finds
  none of the strings and the map and list still work from the
  neighbourhood-based positions; step 5 as decided under G17.
- **Status:** **Expected to fail** by code inspection: `MapView.tsx` passes
  each full `Site`, with `address` and `coordinates`, to the client component
  `MapDiscovery`, so both are serialized into the page; `/api/sites` returns
  full `Site` objects, and `/api/sites/[slug]` returns the whole state,
  including its `site` and every record's `capturedLocation`; `MapCanvas.tsx`
  places pins at `site.coordinates`. Defect D-02. The fixtures are invented,
  so nothing real is exposed today; this case must pass before real place data
  is used.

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
- **Status:** Covered by `PhraseClaims` tests (pass in CI); manual run not recorded.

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

### 6.5 Site, terms and brand

#### TC-UI-01 · Contributor terms from every page

- **Requirement:** EXP-UI-01 · **Story:** De12 · **Version:** 3.0
- **Steps:** open `/`, `/dev` (local), `/terms` and a missing path such as `/nothing-here`; follow the footer link each time.
- **Expected:** every page has a "Contributor terms" footer link to `/terms`; `/terms` shows `docs/TERMS.md`.
- **Status:** Covered by `layout.test.tsx` and `packages/terms` tests (pass in CI). The landing page's link is approved and not yet published.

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

### 6.6 Non-functional

#### TC-NFR-01 · CPU per route on Workers

- **Requirement:** EXP-QUA-05 · **Story:** P4, P7 · **Version:** 3.0
- **Steps:** run TC-PLT-05 with 100 requests per route; export the version's invocations from Workers Logs; take the median and the 90th percentile per route.
- **Expected:** recorded per route against the Free plan's 10 ms; the sponsor decides when a route is over.
- **Status:** Recorded 25 and 27 Nov: `/` about 7 ms median (11 ms p90); `/dev` about 14 ms (#11, #34).

#### TC-NFR-02 · Keyboard-only walkthrough

- **Requirement:** EXP-QUA-01 · **Story:** all delivered UI · **Version:** each cut
- **Steps:** with only the keyboard, from `/`: search the list, filter to the map area, open a phrase and close it, reach the footer link.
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

"CI" below means the run on `c0cbc4e` (2 Dec), which passed.

### 7.1 Map and discovery

| Requirement | Disposition       | Evidence at the baseline                                                                                   | Case                | To close                                      |
| ----------- | ----------------- | ---------------------------------------------------------------------------------------------------------- | ------------------- | --------------------------------------------- |
| EXP-MAP-01  | Partly verified   | `MapDiscovery.test.tsx` (CI): pins and list share integrity text; places without coordinates stay findable | TC-MAP-01           | Pins open a page (M4, K-01); run TC-MAP-01    |
| EXP-MAP-02  | Partly verified   | `page.test.tsx`, `MapDiscovery.test.tsx` (CI): all six places listed without a token, integrity in words   | TC-MAP-02           | Record a screen-reader run of TC-MAP-02       |
| EXP-MAP-03  | Fails             | `siteDiscovery.ts` searches `site.address`; `MapUnavailable.test.ts` asserts it                            | TC-MAP-03, -04, -05 | Fix D-01; change the test                     |
| EXP-MAP-04  | Partly verified   | `MapUnavailable.test.ts`, `IntegrityBadge.test.ts` (CI): bands distinct and in words                       | TC-MAP-02           | Final icons (M3, Sam)                         |
| EXP-MAP-05  | Partly verified   | `MapDiscovery.test.tsx` (CI): suggestions, result pin, site pins kept, session renewal                     | TC-MAP-06           | Keyboard and screen-reader run of TC-MAP-06   |
| EXP-MAP-06  | Not delivered     | —                                                                                                          | SRS                 | B4                                            |
| EXP-MAP-07  | Awaiting evidence | Pins use the site's coordinates only (code); no case                                                       | —                   | Write a case on freight-depot t1, `rec-fd-03` |
| EXP-MAP-08  | Not delivered     | —                                                                                                          | TC-MAP-07           | M4                                            |
| EXP-MAP-09  | Not delivered     | —                                                                                                          | SRS                 | M5                                            |
| EXP-MAP-10  | Not delivered     | —                                                                                                          | SRS                 | M6, Da9                                       |
| EXP-MAP-11  | Not delivered     | The map fits the places (code); no pan or zoom limit                                                       | SRS                 | M7                                            |
| EXP-MAP-12  | Not delivered     | Pins sit at `site.coordinates` today                                                                       | TC-MAP-08, -09      | M8; D-02                                      |
| EXP-MAP-13  | Not delivered     | —                                                                                                          | SRS                 | Da5, Da7                                      |

### 7.2 Narrative page, references and suggestions

| Requirement | Disposition       | Evidence at the baseline                                                             | Case           | To close                                                   |
| ----------- | ----------------- | ------------------------------------------------------------------------------------ | -------------- | ---------------------------------------------------------- |
| EXP-NAR-01  | Partly verified   | `ArticleView.test.tsx`, `page.test.tsx` (CI): the corner shop's sections and records | TC-NAR-01      | A page per site (M4)                                       |
| EXP-NAR-02  | Verified          | `ArticleView.test.tsx` (CI): t0 records visible, no claims explained                 | TC-NAR-02      | —                                                          |
| EXP-NAR-03  | Verified          | `PhraseClaims` tests, `ClaimView.test.tsx` (CI)                                      | TC-NAR-04      | —                                                          |
| EXP-NAR-04  | Partly verified   | `PhraseClaims.test.tsx` (CI): claims by weight, weight not shown                     | TC-NAR-04      | Check other places weight could show                       |
| EXP-NAR-05  | Partly verified   | `ArticleView.test.tsx` (CI): both readings with attribution and reasoning            | TC-NAR-03      | An objection without a value; `DetailDisputes` is a stub   |
| EXP-NAR-06  | Verified          | `ConfidenceIndicator.test.ts`, `IntegrityBadge.test.ts` (CI)                         | TC-NAR-02, -07 | —                                                          |
| EXP-NAR-07  | Verified          | `dev/page.test.tsx` (CI)                                                             | TC-NAR-05      | —                                                          |
| EXP-NAR-08  | Partly verified   | `ArticleView.test.tsx` (CI): collections and their members                           | TC-NAR-06      | Run TC-NAR-06 for the profile that handed each record over |
| EXP-NAR-09  | Planned           | —                                                                                    | SRS            | N6 (Canon)                                                 |
| EXP-NAR-10  | Planned           | —                                                                                    | SRS            | N7 (Canon)                                                 |
| EXP-NAR-11  | Planned           | —                                                                                    | SRS            | N8 (Canon)                                                 |
| EXP-NAR-12  | Planned           | —                                                                                    | SRS            | N9 (Canon)                                                 |
| EXP-REF-01  | Not delivered     | `SourcePanel` is a stub                                                              | SRS            | C3 (K-02)                                                  |
| EXP-REF-02  | Awaiting evidence | Records are labelled as source or evidence records (code); no test                   | SRS            | Add a test or a case                                       |
| EXP-REF-03  | Not delivered     | —                                                                                    | SRS            | C4                                                         |
| EXP-REF-04  | Partly verified   | `ClaimView.test.tsx` (CI): original-language text shown when untranslated            | SRS            | Translation panel (C4, K-02)                               |
| EXP-REF-05  | Not delivered     | `TranslationPanel` is a stub                                                         | SRS            | C4, N7                                                     |
| EXP-REF-06  | Not delivered     | —                                                                                    | SRS            | C4                                                         |
| EXP-REF-07  | Not delivered     | —                                                                                    | SRS            | C4                                                         |
| EXP-REF-08  | Not delivered     | —                                                                                    | SRS            | Epic E                                                     |
| EXP-REF-09  | Not delivered     | —                                                                                    | SRS            | E1                                                         |
| EXP-SUG-01  | Not delivered     | —                                                                                    | SRS            | D1                                                         |
| EXP-SUG-02  | Not delivered     | —                                                                                    | SRS            | D1, Da8                                                    |
| EXP-SUG-03  | Not delivered     | —                                                                                    | SRS            | Epic D                                                     |
| EXP-SUG-04  | Not delivered     | —                                                                                    | SRS            | D2                                                         |
| EXP-SUG-05  | Not delivered     | —                                                                                    | SRS            | D3                                                         |
| EXP-SUG-06  | Not delivered     | —                                                                                    | SRS            | D4                                                         |

### 7.3 Site, terms, brand and other layers

| Requirement | Disposition     | Evidence at the baseline                                                                               | Case      | To close                                                   |
| ----------- | --------------- | ------------------------------------------------------------------------------------------------------ | --------- | ---------------------------------------------------------- |
| EXP-UI-01   | Partly verified | `layout.test.tsx`, `packages/terms` tests (CI): the app's footer and terms page                        | TC-UI-01  | Publish the landing page's approved link                   |
| EXP-UI-02   | Planned         | Design record only (`DE13-BRAND-DESIGN.md`)                                                            | SRS       | Tokens in the app (Michael, #75)                           |
| EXP-UI-03   | Planned         | Checks recorded in `DE8-OLDER-READER-REVIEW.md`                                                        | SRS       | The observed session (Michael)                             |
| EXP-UI-04   | Planned         | Passages approved 2 Nov; not on the page. The landing tests cover the current copy, not these passages | TC-UI-04  | Publish De4–De6 and run TC-UI-04                           |
| EXP-UI-05   | Planned         | —                                                                                                      | SRS       | De9 (Michael), after P6 and P7                             |
| EXP-UI-06   | Planned         | Proposed in decision 0002; review pending                                                              | SRS       | Decision 0002, De10                                        |
| EXP-UI-07   | Not delivered   | —                                                                                                      | SRS       | P9                                                         |
| EXP-INT-01  | Verified        | `layer-apis.test.ts`, mock route test (CI)                                                             | TC-PLT-08 | — (repeat TC-PLT-08 when a page first calls another layer) |
| EXP-INT-02  | Planned         | —                                                                                                      | SRS       | P13 (Ema)                                                  |

### 7.4 Data

| Requirement | Disposition       | Evidence at the baseline                                                                | Case                 | To close                             |
| ----------- | ----------------- | --------------------------------------------------------------------------------------- | -------------------- | ------------------------------------ |
| EXP-DAT-01  | Awaiting evidence | The read model reads Postgres (Da1, code); no read-model tests                          | TC-DAT-01            | Run TC-DAT-01                        |
| EXP-DAT-02  | Not delivered     | Coordinate order used by the map (code); no spatial store                               | SRS                  | B4                                   |
| EXP-DAT-03  | Partly verified   | `ArticleView.test.tsx` (CI): sections from the contract                                 | TC-NAR-01            | Check grouping by source record      |
| EXP-DAT-04  | Partly verified   | CI's fixture drift check: states are generated, not edited                              | TC-DAT-02            | Run TC-DAT-02 for the seeded copies  |
| EXP-DAT-05  | Planned           | —                                                                                       | SRS                  | Da8 (Zane, #43)                      |
| EXP-DAT-06  | Planned           | No layer-only tables exist yet                                                          | SRS                  | Da8                                  |
| EXP-DAT-07  | Awaiting evidence | Search results live only in component state (code); no test                             | TC-MAP-06            | Code review recorded in the case     |
| EXP-DAT-08  | Not delivered     | —                                                                                       | SRS                  | Da10                                 |
| EXP-DAT-09  | Not delivered     | —                                                                                       | SRS                  | Da11                                 |
| EXP-DAT-10  | Partly verified   | Hosted fixtures (TC-DAT-03, 25 Nov); read through Hyperdrive (TC-PLT-05, 21 and 25 Nov) | TC-DAT-03, TC-PLT-05 | The preview reads it (P7, TC-PLT-10) |

### 7.5 Quality and constraints

| Requirement | Disposition       | Evidence at the baseline                                                                       | Case                | To close                                          |
| ----------- | ----------------- | ---------------------------------------------------------------------------------------------- | ------------------- | ------------------------------------------------- |
| EXP-QUA-01  | Partly verified   | Landing contrast and structure tests; keyboard tests on the map and phrases (CI)               | TC-NFR-02           | Run TC-NFR-02; add automated accessibility checks |
| EXP-QUA-02  | Partly verified   | Landing viewport test (CI)                                                                     | TC-PLT-03           | Phone run of the app                              |
| EXP-QUA-03  | Partly verified   | `tokens.test.ts` (CI) for the landing page                                                     | SRS                 | Tokens in the app (De13)                          |
| EXP-QUA-04  | Awaiting evidence | Pages read through the read model (code review)                                                | —                   | Record the review in a pull request               |
| EXP-QUA-05  | Partly verified   | CPU per route recorded on the test Worker (TC-NFR-01, 25 and 27 Nov); sponsor decided          | TC-NFR-01           | Measure again on the preview                      |
| EXP-CON-01  | Partly verified   | `ConfidenceIndicator`, `IntegrityBadge` tests (CI)                                             | TC-NAR-03, -07      | A full-page check when M4 exists                  |
| EXP-CON-02  | Awaiting evidence | "Development data" notice on `/` (code); no test                                               | TC-NAR-01           | Run TC-NAR-01                                     |
| EXP-CON-03  | Verified          | The hosted database holds the fixtures only (TC-DAT-03, 25 Nov)                                | TC-DAT-03           | —                                                 |
| EXP-CON-04  | Verified          | Landing content, copy and approval tests (CI) for the current page                             | TC-UI-02, TC-PLT-04 | — (repeat for each newly approved copy)           |
| EXP-CON-05  | Verified          | Record: the sponsor made every sign-up and purchase (#11)                                      | —                   | —                                                 |
| EXP-CON-06  | Verified          | Git history: only upstream syncs touch `packages/contracts` and `packages/fixtures`            | —                   | —                                                 |
| EXP-CON-07  | Fails             | D-01; M8 not delivered                                                                         | TC-MAP-04, -08      | Fix D-01; M8                                      |
| EXP-CON-08  | Verified          | `layer-apis.test.ts` (CI)                                                                      | TC-PLT-08           | —                                                 |
| EXP-CON-09  | Partly verified   | Warmer and `database-env` tests (CI)                                                           | TC-NFR-03           | Run TC-NFR-03                                     |
| EXP-CON-10  | Verified          | `dev/page.setting.test.tsx` (CI)                                                               | TC-UI-03            | —                                                 |
| EXP-CON-11  | Verified          | `warm.test.ts` (CI); call count rose by one per run (TC-PLT-06, 22 Nov)                        | TC-PLT-06           | —                                                 |
| EXP-CON-12  | Fails             | Each full `Site` reaches the browser (code); proposed requirement, to confirm with the sponsor | TC-MAP-09           | Fix D-02 before real place data                   |

### 7.6 Delivery obligations

| Requirement | Disposition       | Evidence at the baseline                                                                | Case           | To close                             |
| ----------- | ----------------- | --------------------------------------------------------------------------------------- | -------------- | ------------------------------------ |
| EXP-DEL-01  | Awaiting evidence | CI blocks merges in practice; no recorded run                                           | TC-PLT-01      | Run TC-PLT-01                        |
| EXP-DEL-02  | Verified          | Record: P2 proposal approved 9 Oct (#8)                                                 | —              | —                                    |
| EXP-DEL-03  | Verified          | Live since 19 Oct; deploy runs passed (CI and deploy on `c0cbc4e`)                      | TC-PLT-02, -03 | — (TC-PLT-03 is a periodic check)    |
| EXP-DEL-04  | Partly verified   | Code merged (#20)                                                                       | TC-DAT-01      | The data-model note (#26)            |
| EXP-DEL-05  | Partly verified   | The seed loaded the hosted database (24 rows, 24 Nov)                                   | TC-DAT-02      | Run TC-DAT-02 for idempotence        |
| EXP-DEL-06  | Superseded        | Replaced by EXP-DAT-05 (Da8)                                                            | —              | —                                    |
| EXP-DEL-07  | Partly verified   | Records for De1 and De2 (#9, #18, #24)                                                  | —              | No De3 record                        |
| EXP-DEL-08  | Awaiting evidence | Demos happen at meetings; no written record                                             | —              | Note each demo on #11                |
| EXP-DEL-09  | Verified          | Decision records 0001–0004; questions on #11                                            | —              | — (ongoing)                          |
| EXP-DEL-10  | Partly verified   | Proposal approved 8 Nov (#42); test runs (TC-PLT-05)                                    | TC-PLT-05, -07 | The clean-up pull request; close #34 |
| EXP-DEL-11  | Planned           | —                                                                                       | TC-PLT-10      | P6, P7 (Ema), 7 Dec                  |
| EXP-DEL-12  | Verified          | Two scheduled runs (TC-PLT-06, #73)                                                     | TC-PLT-06      | —                                    |
| EXP-DEL-13  | Partly verified   | Release 1 sent; its CI checks passed and its route walkthrough was reported (TC-PLT-09) | TC-PLT-09      | Release 2, 9 Dec                     |
| EXP-DEL-14  | Planned           | Required before the semester ends; no owner named                                       | TC-PLT-11      | P12                                  |
| EXP-DEL-15  | Not delivered     | —                                                                                       | SRS            | P5, P10, P11                         |
| EXP-DEL-16  | Planned           | —                                                                                       | SRS            | H1 (everyone)                        |
| EXP-DEL-17  | Partly verified   | Document merged (#80)                                                                   | —              | The sponsor reads it                 |
| EXP-DEL-18  | Partly verified   | De7 drafts merged (#40, #47)                                                            | SRS            | De11 (Michael)                       |
| EXP-DEL-19  | Planned           | This documentation set, in review                                                       | —              | Team review and approval             |

**Totals at the baseline** (95 requirements): Verified 16 · Partly verified 26
· Fails 3 · Awaiting evidence 8 · Planned 16 · Not delivered 25 ·
Superseded 1. Recount when a row changes.

## 8. Defects and known issues

| ID   | Summary                                                                                                                                                                                                                                                                                                                                                                     | Requirement                       | Found                                     | Owner          | Status                                              |
| ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | ----------------------------------------- | -------------- | --------------------------------------------------- |
| D-01 | The list's search matches a place's address and the list shows it; the placeholder offers address search. The unit test "matches by site name, aka and address" asserts the old behaviour and must change with the fix.                                                                                                                                                     | EXP-MAP-03, EXP-CON-07            | Sponsor, #67, 20 Nov; code at `c0cbc4e`   | Sam            | Open; went upstream in release 1                    |
| D-02 | Full place records reach the browser: `MapView.tsx` passes each `Site`, with its `address` and `coordinates`, to the client component `MapDiscovery`; `/api/sites` returns full `Site` objects and `/api/sites/[slug]` the whole state, records' `capturedLocation` included; pins are drawn at `site.coordinates`. No harm with invented fixtures; blocks real place data. | EXP-CON-12 (proposed), EXP-MAP-12 | Document review, 2 Dec; code at `c0cbc4e` | M8 (not taken) | Open; confirm EXP-CON-12 with the sponsor (SRS G17) |
| K-01 | Pins and list entries link to `/sites/<slug>`, which does not exist yet.                                                                                                                                                                                                                                                                                                    | EXP-MAP-01, EXP-MAP-08            | Sponsor, #59, 12 Nov                      | M4 (not taken) | Known; waits on M4                                  |
| K-02 | Attribution and translation panels are stubs (`SourcePanel`, `TranslationPanel`).                                                                                                                                                                                                                                                                                           | EXP-REF-01, -04, -05              | Code at `c0cbc4e`                         | —              | Known; C3/C4 not taken                              |

Raise a new defect as an issue in the fork, add it here with its ID, and link
the fixing pull request when it closes.

## 9. Test status at the baseline

| What                                                                | Result                                                                                                    |
| ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| CI on `c0cbc4e` (fixture drift, typecheck, lint, acceptance, tests) | Passed, 2 Dec 04:00 UTC                                                                                   |
| Landing deploy on `c0cbc4e`                                         | Passed, 2 Dec 04:01 UTC                                                                                   |
| Release 1 branch (TC-PLT-09)                                        | CI checks passed, 93 web tests; route walkthrough reported as passed, routes not listed (#87, 2 Dec)      |
| Hosted cases (TC-PLT-05, TC-PLT-06, TC-DAT-03, TC-NFR-01)           | Passed 21–27 Nov                                                                                          |
| Manual cases                                                        | Not yet run as recorded cases; run them at the 4.0 cut (week ending 13 Dec) and record results in VDD 4.0 |
| Expected failures                                                   | TC-MAP-04 (D-01); TC-MAP-09 (D-02)                                                                        |
| Requirement acceptance                                              | Separate from the CI results above: see §7 (16 verified, 26 partly verified, 3 failing of 95)             |

## 10. Change record

| Version | Date       | Change                                                                                                                                                                                                                                                                                 | Approval |
| ------- | ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| 0.1     | 2026-12-02 | First test plan: strategy, automated inventory, test cases                                                                                                                                                                                                                             | Pending  |
| 0.2     | 2026-12-02 | After document review: CI results kept apart from acceptance; a disposition for all 95 requirements (§7); TC-UI-04, TC-MAP-08, TC-MAP-09; D-02                                                                                                                                         | Pending  |
| 0.3     | 2026-12-02 | After confirmation review: TC-MAP-09 checks each response before searching it, covers `/api/sites/[slug]` and record locations, and looks for fields rather than street names; a Blocked result; EXP-MAP-02 partly verified; TC-PLT-09 records CI and the route walkthrough separately | Pending  |
| 0.4     | 2026-12-02 | TC-MAP-09 needs a Mapbox token at build time and marks the map step Blocked without it; TC-PLT-10 checks routes the preview serves before M4                                                                                                                                           | Pending  |
| 0.5     | 2026-12-02 | Vocabulary: "account" replaced with the service or ownership meant (Michael's review, #88)                                                                                                                                                                                             | Pending  |
