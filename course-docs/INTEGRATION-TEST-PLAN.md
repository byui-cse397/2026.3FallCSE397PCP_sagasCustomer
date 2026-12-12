---
title: Integration Test Plan — Sagas experience layer
version: 0.9.0
status: In review
authors:
  - Ema Guillen (Platform), BYU–Idaho Experience team
last_updated: 2026-12-11
---

# Integration Test Plan

## Reference Information

- Project: Sagas experience layer, for Civum (fork `byui-cse397/2026.3FallCSE397PCP_sagasCustomer`)
- Version: 0.9, document `LTP-INT-5.0`; split from the Software Test Plan (STP 0.8)
- Student-project version: 5.0, the final course version (`655e66c`)
- Playbook baseline: Level Test Plan Template 0.7.1, `CSESWEngrPlaybook2026` `main`, `04-Project-Deliverables` at `53809dd`
- Master Test Plan: [MTP-5.0](./MASTER-TEST-PLAN.md)
- Responsible role: The story's developer; Platform (Ema) for the hosted database and Hyperdrive
- Issue: none of its own; each test came with the pull request of the story it covers, named in the [traceability record](./TRACEABILITY.md)

## Document Control

- Status: In review. Its content was approved as part of STP 0.7 by Michael Lingard in #88 (11 Dec)
- Authors: Ema Guillen
- Approvers: Michael Lingard (product owner)
- Last updated: 2026-12-11

## Objective and Scope

This level verifies how the layer's parts work together: pages and routes
over the read model, the read model against Postgres locally and through
Hyperdrive on Workers, the site with the other layers' mocks, and the content
layer's screens inside the site.

**Excluded:** functions and components on their own (the
[unit level](./UNIT-TEST-PLAN.md)); the whole site in a browser and the deploy
pipeline (the [system level](./SYSTEM-TEST-PLAN.md)); the other layers' real
APIs, which are not running for the site to call.

## Test Items and Approach

Automated tests run in CI (IT-01 to IT-14). The cases that need a database or
a Worker are run by hand, step by step, and are below the table.

| Test ID | Requirement or feature                                 | Inputs and conditions                                                                                                                                                       | Expected result                                                                                                                                                                                   | Status                    |
| ------- | ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------- |
| IT-01   | EXP-UI-07, EXP-CON-08                                  | `apps/web/src/features/contribute/captureCalls.test.ts` (3 tests): The content layer's screens with `SAGAS_CAPTURE_API` set; other requests                                 | The content layer's screens call the `SAGAS_CAPTURE_API` setting; other calls untouched; `fetch` restored when they close                                                                         | Passes in CI on `655e66c` |
| IT-02   | EXP-UI-07                                              | `apps/web/src/features/contribute/scopeStyles.test.ts` (3 tests): The content layer's stylesheet through the site's Tailwind and PostCSS pipeline                           | Their styles apply only inside their screens; the site's own are left alone; every component class their screens use survives the site's pipeline (#112)                                          | Passes in CI on `655e66c` |
| IT-03   | EXP-UI-07                                              | `apps/web/src/lib/mocks.test.ts` (1 test): The capture mock with the fixture photos the site serves                                                                         | Every fixture photo is linked to the site's copy                                                                                                                                                  | Passes in CI on `655e66c` |
| IT-04   | EXP-INT-01                                             | `apps/web/src/app/api/mock/[layer]/[[...path]]/route.test.ts` (5 tests): GET and POST to `/api/mock/capture`, `/api/mock/graph` and an unknown layer                        | Both mocks served; POST passed through; 404 for an unknown layer                                                                                                                                  | Passes in CI on `655e66c` |
| IT-05   | EXP-CON-07, EXP-CON-12                                 | `apps/web/src/app/api/sites/route.test.ts` (2 tests): `/api/sites` and `/api/sites/[slug]` over the read model                                                              | `/api/sites` and `/api/sites/[slug]` give only discovery fields and the public narrative, with no address or coordinates; public names and neutral slugs                                          | Passes in CI on `655e66c` |
| IT-06   | EXP-QUA-05                                             | `apps/web/src/app/api/sites/discovery-cache.test.tsx` (2 tests): Repeated requests for one loaded state                                                                     | One discovery calculation per loaded state, the same as without the cache, and safe from changes                                                                                                  | Passes in CI on `655e66c` |
| IT-07   | EXP-MAP-08, EXP-NAR-01                                 | `apps/web/src/app/sites/[slug]/page.test.tsx` (3 tests): The six public slugs and an unknown one                                                                            | Only the public places' pages are built; an unknown place is a 404                                                                                                                                | Passes in CI on `655e66c` |
| IT-08   | EXP-NAR-07, EXP-NAR-09                                 | `apps/web/src/app/dev/page.test.tsx` (4 tests): `/dev` over the read model at t0–t3                                                                                         | `/dev` steps through four states; t0 without sections; the freight depot at every moment                                                                                                          | Passes in CI on `655e66c` |
| IT-09   | EXP-CON-10                                             | `apps/web/src/app/dev/page.setting.test.tsx` (3 tests): `SAGAS_DEV_SANDBOX` on, off and unset in a production build                                                         | `/dev` answers 404 unless `SAGAS_DEV_SANDBOX` allows it                                                                                                                                           | Passes in CI on `655e66c` |
| IT-10   | EXP-MAP-02, EXP-NAR-01, EXP-CON-12                     | `apps/web/src/app/page.test.tsx` (2 tests): The home page over the read model, with and without a token                                                                     | Home: public names searchable, no address or coordinates in the page; the corner shop beside all six places without a token                                                                       | Passes in CI on `655e66c` |
| IT-11   | EXP-UI-01, EXP-UI-07                                   | `apps/web/src/app/layout.test.tsx` (5 tests): The root layout with `SAGAS_CONTRIBUTE` on, off, unset in production, and only `/dev`'s setting on                            | Contributor terms reachable from every app page; the "Contribute" link only where `SAGAS_CONTRIBUTE` is on, never because of `/dev`'s setting, and not in a production build that leaves it unset | Passes in CI on `655e66c` |
| IT-12   | EXP-UI-07                                              | `apps/web/src/app/contribute/[[...path]]/page.setting.test.tsx` (4 tests): `/contribute` with `SAGAS_CONTRIBUTE` on, off, unset in production, and only `/dev`'s setting on | `/contribute` answers 404 when `SAGAS_CONTRIBUTE` is off or unset in a production build, stays off when only `/dev`'s setting is on, and shows their screens when it is on                        | Passes in CI on `655e66c` |
| IT-13   | EXP-DEL-10                                             | `apps/web/src/app/api/test-worker/connection/route.test.ts` (3 tests): The connection route with and without `SAGAS_CONNECTION_CHECK`                                       | The test Worker's connection check (temporary)                                                                                                                                                    | Passes in CI on `655e66c` |
| IT-14   | The shared contract and fixtures (the sponsor's suite) | `pnpm acceptance`: the sponsor's fixture acceptance cases and contract tests (`packages/fixtures/acceptance`)                                                               | Every case and contract test passes                                                                                                                                                               | Passes in CI on `655e66c` |

| Test ID   | Requirement or feature | Inputs and conditions                                                                              | Expected result                                                                                                                               | Status                                                                                    |
| --------- | ---------------------- | -------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| TC-PLT-05 | EXP-DEL-10, EXP-DAT-10 | The "P4 test Worker" workflow on `main`, with the hosted database active                           | The connection passes through Hyperdrive, the direct route fails as expected, each route answers as expected, and `delete` removes the Worker | Passed 21 and 25 Nov, 7 Dec (twice) and 10 Dec (#34)                                      |
| TC-PLT-08 | EXP-INT-01, EXP-CON-08 | Locally, the layer settings unset, then `SAGAS_CAPTURE_API` set to an address that does not answer | The content mock answers, an unknown layer is a 404, and a failing address is an error, never the mock                                        | Covered by UT-20 and IT-04 in CI; step 1 not run as a recorded case                       |
| TC-DAT-01 | EXP-DAT-01, EXP-QUA-04 | The local database seeded, then stopped                                                            | All six places; with it stopped, an error naming the two commands to run                                                                      | Passed on `eb08106` (23 Oct), Ema's review of #20                                         |
| TC-DAT-02 | EXP-DEL-05, EXP-DAT-04 | The seed run twice                                                                                 | 24 rows, six slugs with four each; a second run changes nothing                                                                               | Passed on `c693e7e` (4 Nov), Ema's review of #45                                          |
| TC-DAT-03 | EXP-DAT-10             | The hosted database, read-only, in the Supabase SQL editor                                         | 24 rows                                                                                                                                       | Passed 25 Nov (#34); the preview's data matched the fixtures on 10 and 11 Dec (TC-PLT-10) |

## Test Design and Procedures

- **Approach:** both. The automated tests are white-box at the seams (they
  render a page or call a route and check what crosses it); the manual cases
  are black-box (they look only at what the database or the Worker answers).
- **Risks addressed:** an address or coordinates leaving the server (IT-05,
  IT-07, IT-10), a fallback to a mock when a real call fails (TC-PLT-08,
  with the settings' unit test UT-20), `/dev` or `/contribute` open where they should not be (IT-09,
  IT-11, IT-12), the content layer's screens losing their styles or calling
  the wrong address (IT-01, IT-02), and data on Workers that does not match the
  fixtures (TC-PLT-05, TC-DAT-03).
- **How to run:** `pnpm test` and `pnpm acceptance` from the repository root;
  the manual cases as written below.
- **Pass or fail:** an automated test passes when every assertion holds. A
  manual case passes only when its expected result is seen; a case whose
  preconditions fail is **Blocked**, not passed.

### TC-PLT-05 · A Worker reaches the hosted database through Hyperdrive

- **Requirement:** EXP-DEL-10, EXP-DAT-10 · **Story:** P4 · **Version:** 3.0
- **Preconditions:** the hosted database is active; the test Worker files are still in the fork.
- **Steps:**
  1. Actions → "P4 test Worker" → Run workflow on `main` with `test`.
  2. Read the run's summary.
  3. Run it again with `delete`.
- **Expected:** the connection passes through Hyperdrive (the `$1` query returns the expected row); the direct route fails as expected; each route returns its expected responses; `delete` removes `sagas-app-test`.
- **Status:** Passed 21 and 25 Nov, 7 Dec (twice) and 10 Dec (runs linked on #34); `sagas-app-test` was deleted after the last run.

### TC-PLT-08 · The other layers are reached through settings, and never by fallback

- **Requirement:** EXP-INT-01, EXP-CON-08 · **Story:** Da12 · **Version:** 4.0
- **Steps:**
  1. Local, with `SAGAS_CAPTURE_API` and `SAGAS_GRAPH_API` unset. Open `/api/mock/capture/sites?q=corner`, then `/api/mock/nothing`.
  2. Set `SAGAS_CAPTURE_API` to an address that does not answer, restart, and open `/contribute` (P9), the first page that calls another layer.
- **Expected:** 1 returns the corner shop from the content mock, with no address, then 404 for a layer that has no mock; 2 fails with an error and does not quietly use the mock.
- **Status:** Covered by `layer-apis.test.ts` and the mock route test (pass in CI); step 1 not run as a recorded case.

### TC-DAT-01 · The read model reads the local database

- **Requirement:** EXP-DAT-01, EXP-QUA-04 · **Story:** Da1 · **Version:** 1.0
- **Steps:**
  1. `pnpm --filter @sagas/ui-api db:up`, `db:seed`, then `pnpm dev:web`; open `/`.
  2. Stop the database (`db:down`) and restart `pnpm dev:web`.
- **Expected:** 1 shows all six places and the corner shop; 2 fails with "Experience database not reachable" and the two commands to run.
- **Status:** Passed on `eb08106` (23 Oct), recorded in Ema's review of #20: with the database stopped, the error says what to run; seeded, all 24 states match the fixtures and every page and API route works.

### TC-DAT-02 · The seed is idempotent and works on any database

- **Requirement:** EXP-DEL-05, EXP-DAT-04 · **Story:** Da2 · **Version:** 2.0
- **Steps:**
  1. Run `pnpm --filter @sagas/ui-api db:seed` twice.
  2. `pnpm --filter @sagas/ui-api db:psql`, then `select slug, count(*) from experience_read_model group by slug;`
- **Expected:** six slugs, four rows each (24 rows); running the seed again changes nothing.
- **Status:** Passed on `c693e7e` (4 Nov), recorded in Ema's review of #45: two runs leave exactly 24 rows, on Da1's database and on an empty one through `DATABASE_URL`; a wrong address fails clearly and writes nothing.

### TC-DAT-03 · The hosted database holds the fixtures

- **Requirement:** EXP-DAT-10 · **Story:** Da4 · **Version:** 3.0
- **Steps:** in the Supabase SQL editor, `select count(*) from public.experience_read_model;` (read only).
- **Expected:** 24.
- **Status:** Passed 25 Nov (24 rows in `public`; #34). Reloaded on 7 Dec after the 2.9.0 sync (#34); on 10 and 11 Dec the preview's 25 data responses matched the fixtures at `05e6603` and `655e66c` (TC-PLT-10).

## Environment and Data

- **Automated:** Node 22, pnpm 9, Vitest, in CI; the read model over the
  fixtures in memory.
- **Manual:** the local Docker database on port 5435
  (`pnpm --filter @sagas/ui-api db:up`, `db:seed`); the sponsor's Supabase
  project `sagas-project` through Hyperdrive `sagas-supabase`, read-only.
  Loading the hosted database is a deliberate step a person takes; it is
  never part of a test ([Installation Guide](./INSTALLATION-GUIDE.md)).
- **Data:** the sponsor's fixtures only.

## Results and Anomalies

- CI on `655e66c` passed: [run 48922774238](https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/actions/runs/48922774238), 11 Dec.
- The hosted cases' runs are on [#34](https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/34).
- Anomaly found at this level: D-02, full place records reaching the browser,
  found in the document review on 2 Dec and closed in 4.0; IT-05 now guards
  its fix. All anomalies: the [master plan](./MASTER-TEST-PLAN.md#test-management).

Not covered at this level: `apps/ui-api`, and the deploy workflows, which
check their own results (TC-PLT-10).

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
adapted. See the [tailoring record](./TAILORING.md).
