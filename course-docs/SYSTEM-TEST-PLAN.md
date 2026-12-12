---
title: System Test Plan — Sagas experience layer
version: 0.9.0
status: In review
authors:
  - Ema Guillen (Platform), BYU–Idaho Experience team
last_updated: 2026-12-11
---

# System Test Plan

## Reference Information

- Project: Sagas experience layer, for Civum (fork `byui-cse397/2026.3FallCSE397PCP_sagasCustomer`)
- Version: 0.9, document `LTP-SYS-5.0`; split from the Software Test Plan (STP 0.8), whose test cases it keeps under their IDs
- Student-project version: 5.0, the final course version (`655e66c`)
- Playbook baseline: Level Test Plan Template 0.7.1, `CSESWEngrPlaybook2026` `main`, `04-Project-Deliverables` at `53809dd`
- Master Test Plan: [MTP-5.0](./MASTER-TEST-PLAN.md)
- Responsible role: the story's developer runs its case; the pull request's reviewer runs it again before approving
- Issue: none of its own; each case belongs to the story named in it, and its run is recorded on that story's pull request or issue

## Document Control

- Status: In review. Its cases were approved as part of STP 0.7 by Michael Lingard in #88 (11 Dec)
- Authors: Ema Guillen
- Approvers: Michael Lingard (product owner)
- Last updated: 2026-12-11

## Objective and Scope

This level verifies the complete system as a reader, the sponsor or a
maintainer meets it: the landing page, the reading site locally and on the
preview at `test.sagasproject.org`, and the pipeline that checks and
publishes them. There is one step-by-step case for each feature the team
delivered or took.

**Excluded:** the content and intelligence layers' own screens and APIs, apart
from how the site shows the content layer's screens (TC-UI-05); load and
availability (the site is sized for a handful of visitors); stories nobody
took. Cases that need a database or a Worker on their own are in the
[Integration Test Plan](./INTEGRATION-TEST-PLAN.md).

## Test Items and Approach

Black-box: each case uses the site, the page or the workflow the way its
user does, and checks only what they would see or what the system answers.
40 cases. Status is at 5.0.

| Test ID                                                                                      | Requirement or feature             | Inputs and conditions                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Expected result                                                                                                                                                                                                                                                                                                                                                                                                                       | Status                                                                                                                                                                                                                                             |
| -------------------------------------------------------------------------------------------- | ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [TC-PLT-01](#tc-plt-01--ci-blocks-a-failing-pull-request)                                    | EXP-DEL-01                         | Story P1, version 1.0. Preconditions: write access to the fork.                                                                                                                                                                                                                                                                                                                                                                                                                                                         | the `check` job fails at "Lint" and the merge button is blocked. Removing the line turns it green.                                                                                                                                                                                                                                                                                                                                    | Not run as a manual case (more in the case)                                                                                                                                                                                                        |
| [TC-PLT-02](#tc-plt-02--the-landing-page-publishes-only-after-ci-and-only-the-newest-commit) | EXP-DEL-03, EXP-CON-05             | Story P3 (P3-c), version 1.0                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | step 2 builds with `--release` and deploys to `sagas-landing`, printing the Worker name and a version ID; step 3 stops at "Is this still the newest commit on main?" and publishes nothing.                                                                                                                                                                                                                                           | Deploys passed on `655e66c` (11 Dec), `05e6603` (10 Dec), `c0cbc4e`, `3501db3` and `4aa355c` (more in the case)                                                                                                                                    |
| [TC-PLT-03](#tc-plt-03--the-live-landing-page)                                               | EXP-DEL-03, EXP-QUA-02             | Story P3, version 1.0                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | 1 answers `200`; 2 redirects (`301` or `308`) to `https://sagasproject.org/`; 3 shows the approved copy, no draft banner and no `noindex`; 4 fits the screen and reads without zooming.                                                                                                                                                                                                                                               | Not run as a recorded case.                                                                                                                                                                                                                        |
| [TC-PLT-04](#tc-plt-04--the-release-build-refuses-unapproved-or-changed-copy)                | EXP-CON-04                         | Story P3, version 1.0                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | step 2 refuses with an error naming the changed copy; step 3 succeeds.                                                                                                                                                                                                                                                                                                                                                                | Covered by `approval.test.ts` (pass in CI).                                                                                                                                                                                                        |
| [TC-PLT-06](#tc-plt-06--the-warmer-runs-on-schedule-and-only-reads)                          | EXP-DEL-12, EXP-CON-11             | Story P8, version 3.0                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | a run every six hours at minute 17 (UTC), each `ok`; the call count goes up by one per run; no writes.                                                                                                                                                                                                                                                                                                                                | Passed 22 Nov (two runs, count 0 → 2 (more in the case)                                                                                                                                                                                            |
| [TC-PLT-07](#tc-plt-07--the-app-builds-and-starts-on-nextjs-16)                              | EXP-DEL-10                         | Story P4 (Next.js 16), version 2.0                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | the build succeeds; each route answers; `/dev` answers 404 (production build, setting unset).                                                                                                                                                                                                                                                                                                                                         | Not run as a recorded case.                                                                                                                                                                                                                        |
| [TC-PLT-09](#tc-plt-09--a-release-branch-runs)                                               | EXP-DEL-13                         | Story R1, version 4.0                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | step 2: no fixture drift; typecheck, lint, acceptance and tests pass. Step 3: the app starts and `/`, `/terms`, `/api/sites`, `/api/sites/corner-shop`, `/api/mock/capture/sites?q=corner` and `/dev` (on under `pnpm dev`; 404 in a production build unless `SAGAS_DEV_SANDBOX=on`) each answer as expected.                                                                                                                         | Recorded on 2 Dec in [#87](https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/87#issuecomment-7356706521), as two separate results: - **Step 2, CI checks on `release-1`:** passed (fixtures did not drift (more in the case) |
| [TC-PLT-10](#tc-plt-10--the-preview-publishes-from-the-pipeline)                             | EXP-DEL-11, EXP-DAT-10, EXP-CON-10 | Story P6, P7, version 4.0                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | the merge publishes `sagas-app-preview`; step 2 reports HTTP 200 and `noindex` on both addresses, `/dev` answering, `/contribute` answering as `SAGAS_CONTRIBUTE` says (200 on the preview), and all 25 data responses matching the commit's fixtures; step 3 shows fixture data only; step 4 prints `noindex`; the rollback restores the previous version.                                                                           | Steps 1, 2 and 4 passed: first live deploy on 7 Dec (#102) (more in the case)                                                                                                                                                                      |
| [TC-PLT-11](#tc-plt-11--the-site-deploys-from-upstream-planned)                              | EXP-DEL-14, EXP-CON-10             | Story P12, version after 5.0 (planned). Preconditions: release 2 merged in `Civum/sagas`; the sponsor has added the secrets (#106).                                                                                                                                                                                                                                                                                                                                                                                     | every line of the "Deploy app" summary says `ok`; `app.sagasproject.org` answers with the same site, with `/dev` off; `sagasproject.org` still shows the approved landing page; the fork no longer publishes the landing page, and still publishes the preview.                                                                                                                                                                       | Not run (more in the case)                                                                                                                                                                                                                         |
| [TC-MAP-01](#tc-map-01--pins-for-every-place-with-a-token)                                   | EXP-MAP-01                         | Story M1, B1, version 3.0. Preconditions: local, `NEXT_PUBLIC_MAPBOX_TOKEN` set to your own public token.                                                                                                                                                                                                                                                                                                                                                                                                               | six pins, the map fitted around them; pins take keyboard focus. Enter opens that place's page (M4).                                                                                                                                                                                                                                                                                                                                   | Passed as part of TC-MAP-07 (Ema's review of #89, 3 Dec) (more in the case)                                                                                                                                                                        |
| [TC-MAP-02](#tc-map-02--the-list-without-a-token)                                            | EXP-MAP-02, EXP-MAP-04             | Story M1, B3, version 3.0                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | all six places listed; each says in words how well documented it is ("Thin record", "Growing record", "Well documented" or "Richly documented"); no score or count.                                                                                                                                                                                                                                                                   | Covered by `page.test.tsx` and `MapDiscovery.test.tsx` (pass in CI) (more in the case)                                                                                                                                                             |
| [TC-MAP-03](#tc-map-03--search-by-name-and-other-names)                                      | EXP-MAP-03                         | Story M2, B3, version 3.0                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | "The corner shop" for the first two (its other name is "Ferris's"); "Gaskell's Lunch Counter" for the third; "Hays Shoe Repair" and "Hays Bakery" for the fourth, with no house number; clearing shows all six and keeps focus in the field.                                                                                                                                                                                          | Covered by `MapUnavailable.test.ts` and `boiseDiscovery.test.ts` (pass in CI) (more in the case)                                                                                                                                                   |
| [TC-MAP-04](#tc-map-04--search-never-matches-an-address-and-the-list-shows-none)             | EXP-MAP-03, EXP-CON-07             | Story M2, B3, version 3.0                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | no place matches either search; no entry shows a street address; the placeholder reads "Search by name or alternate name".                                                                                                                                                                                                                                                                                                            | Passed on `1f66813` (3 Dec), recorded in Ema's review of #89: no address lines on the home page, the place pages or the list, and no search by address (more in the case)                                                                          |
| [TC-MAP-05](#tc-map-05--the-list-follows-the-map-area)                                       | EXP-MAP-03                         | Story M2, version 3.0                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | 1 lists only the places in view and says "Showing places in the visible map area"; 2 narrows within that area; 3 lists places anywhere and keeps the typed text.                                                                                                                                                                                                                                                                      | Covered in part by `MapDiscovery.test.tsx` (pass in CI) (more in the case)                                                                                                                                                                         |
| [TC-MAP-06](#tc-map-06--address-search-moves-the-map-only)                                   | EXP-MAP-05, EXP-DAT-07             | Story B2, version 3.0                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | suggestions appear as you type, from the Boise area only; choosing one moves the map and drops a result pin; the fixture pins stay; in step 2 no site is singled out, and nothing is stored.                                                                                                                                                                                                                                          | Covered in part by `MapDiscovery.test.tsx` (pass in CI) (more in the case)                                                                                                                                                                         |
| [TC-MAP-07](#tc-map-07--a-pin-opens-its-place)                                               | EXP-MAP-08, EXP-MAP-13, EXP-NAR-01 | Story M4, version 4.0. Preconditions: local with your own Mapbox token, or the preview.                                                                                                                                                                                                                                                                                                                                                                                                                                 | each opens that place's page at `/sites/<slug>`; "Back to map" and Back return to the same map view, search text and focus; step 3 is a 404.                                                                                                                                                                                                                                                                                          | Passed on `63d27e7` and `1f66813` (3 Dec), recorded in Ema's reviews of #89: on a laptop (Chrome) and an Android phone, with a Mapbox token and with Mapbox blocked (more in the case)                                                             |
| [TC-MAP-08](#tc-map-08--each-place-shown-inside-its-neighbourhood)                           | EXP-MAP-12, EXP-CON-07             | Story M8, version 4.0                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | each pin sits inside its neighbourhood's shape, at the same spot on every load, never at the place's coordinates; zooming in shows nothing more precise; the list and pages name the neighbourhood and no address.                                                                                                                                                                                                                    | Covered by `boiseDiscovery.test.ts` (pass in CI): positions strictly inside the shape and the same on every load (more in the case)                                                                                                                |
| [TC-MAP-09](#tc-map-09--nothing-more-precise-than-the-neighbourhood-reaches-the-browser)     | EXP-CON-12 (derived), EXP-MAP-12   | Story M8 and the D-02 fix, version 4.0; required before real place data. Preconditions: the preview, `https://test.sagasproject.org`, which is built with a Mapbox token; check which commit it serves in the latest "Deploy app" run. To run it locally instead, put your own public token (`pk.…`) in `.env` as `NEXT_PUBLIC_MAPBOX_TOKEN` **before** a production build (`pnpm --filter @sagas/web build`, then `start`), and use `http://localhost:3000`. What to look for, from `packages/fixtures/states/*.json`: | step 2 passes; steps 3 and 4 print 0 for every search, and the map and list work from the neighbourhood-based positions. Gaskell's contributors wrote his address field's words ("on the corner of 9th and Bannock"), so his page shows them masked; whether that is wanted is part of SRS G17.                                                                                                                                       | **Passed on the preview on 11 Dec**, serving `05e6603`, run by Ema (more in the case)                                                                                                                                                              |
| [TC-MAP-10](#tc-map-10--the-place-list-on-a-phone)                                           | EXP-MAP-09, EXP-MAP-02             | Story M5, version 4.0. Preconditions: a physical phone, on the preview.                                                                                                                                                                                                                                                                                                                                                                                                                                                 | nothing scrolls sideways; the button moves to the list; Hays Bakery is found and its page opens; "Back to map" returns to the list with the search as it was; the layout still fits in landscape.                                                                                                                                                                                                                                     | Not run on a physical phone (outstanding since #101) (more in the case)                                                                                                                                                                            |
| [TC-MAP-11](#tc-map-11--neighbourhoods-on-the-map-credited)                                  | EXP-MAP-10                         | Story M6, version 4.0. Preconditions: your own Mapbox token, or the preview.                                                                                                                                                                                                                                                                                                                                                                                                                                            | Boise's neighbourhood boundaries are drawn over the map; the credit reads "Neighbourhood boundaries: City of Boise" with the CC BY 4.0 licence; each pin sits inside a shape; without a token the list still names each place's neighbourhood.                                                                                                                                                                                        | Covered in part by `MapDiscovery.test.tsx` (CI: both boundary layers added after each style load) (more in the case)                                                                                                                               |
| [TC-MAP-12](#tc-map-12--the-map-stays-on-boise)                                              | EXP-MAP-11, EXP-MAP-05             | Story M7, B2, version 4.0. Preconditions: your own Mapbox token, or the preview.                                                                                                                                                                                                                                                                                                                                                                                                                                        | the map opens fitted to the six places; it never moves beyond the Boise neighbourhoods and a margin around them; a result outside the Boise area never moves the map, and choosing one says "That location is outside the Boise map area."                                                                                                                                                                                            | Covered by `MapDiscovery.test.tsx` (pass in CI: the camera kept on Boise (more in the case)                                                                                                                                                        |
| [TC-NAR-01](#tc-nar-01--the-corner-shop-at-t3)                                               | EXP-NAR-01, EXP-DAT-03             | Story N1, version 1.0                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | the notice "Development data. Every contributor and claim below is invented." at the top; its sections in order, each heading with its passage; its records listed; every contribution reachable from the page.                                                                                                                                                                                                                       | Sections, passages and records are asserted by `ArticleView.test.tsx` and `page.test.tsx`, which passed in CI (more in the case)                                                                                                                   |
| [TC-NAR-02](#tc-nar-02--a-thin-moment-is-not-a-failure)                                      | EXP-NAR-02, EXP-NAR-06             | Story N1, N3, version 1.0–2.0                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | the photograph record shows as a complete contribution; the page says no claims have been shared yet; nothing reads as an error, warning or empty state.                                                                                                                                                                                                                                                                              | Covered by `ArticleView.test.tsx` and `dev/page.test.tsx` (pass in CI).                                                                                                                                                                            |
| [TC-NAR-03](#tc-nar-03--both-readings-of-a-disputed-date)                                    | EXP-NAR-05, EXP-CON-01             | Story N1 (C2), version 1.0                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | both readings side by side, each attributed, with the reasoning; the rest of the claim stands; no winner, tally or score.                                                                                                                                                                                                                                                                                                             | Covered by `ArticleView.test.tsx` (pass in CI).                                                                                                                                                                                                    |
| [TC-NAR-04](#tc-nar-04--a-phrase-opens-the-claims-behind-it)                                 | EXP-NAR-03, EXP-NAR-04, EXP-QUA-01 | Story N2, version 2.0                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | the claims behind the phrase, strongest first, with extensions under the claim they add to and the phrase's words highlighted; no weight shown; closing returns focus to the phrase.                                                                                                                                                                                                                                                  | Covered by `PhraseClaims` tests (pass in CI) (more in the case)                                                                                                                                                                                    |
| [TC-NAR-05](#tc-nar-05--step-from-t0-to-t3)                                                  | EXP-NAR-07                         | Story N3, version 2.0                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | the selected state is marked; the page updates each time, including t0 without sections.                                                                                                                                                                                                                                                                                                                                              | Covered by `dev/page.test.tsx` (pass in CI).                                                                                                                                                                                                       |
| [TC-NAR-06](#tc-nar-06--where-a-record-came-from)                                            | EXP-NAR-08                         | Story N4, version 4.0                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | each record shows the profile that handed it over and the collection it came in, with a link to the rest of the collection; missing members show once, without ids.                                                                                                                                                                                                                                                                   | Covered in part by `ArticleView.test.tsx` (pass in CI) (more in the case)                                                                                                                                                                          |
| [TC-NAR-07](#tc-nar-07--agreement-is-not-corroboration)                                      | EXP-NAR-06, EXP-CON-01             | Story scaffold, version 1.0                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | the wording says people agreed and nobody brought a record; it never calls the agreement support or corroboration.                                                                                                                                                                                                                                                                                                                    | Covered by `ConfidenceIndicator.test.ts` (pass in CI).                                                                                                                                                                                             |
| [TC-NAR-08](#tc-nar-08--the-freight-depot-at-every-moment)                                   | EXP-NAR-09, EXP-NAR-02             | Story N6, version 4.0                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | every moment renders without an error; the freight depot has no composed sections, so its claims are listed under "Narrative" with its records above them; nothing reads as a failure; the place's page shows t3 and its neighbourhood, never an address.                                                                                                                                                                             | Covered by `ArticleView.test.tsx` and `dev/page.test.tsx` (pass in CI) (more in the case)                                                                                                                                                          |
| [TC-NAR-09](#tc-nar-09--a-french-claim-and-its-translations)                                 | EXP-NAR-10, EXP-REF-04, EXP-REF-05 | Story N7, version 4.0                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | at t1 the claim shows in French, says "Waiting for an English translation.", and keeps its usual place in the list; at t2 one English translation, credited; at t3 both translations together, each with "Translation by …", the first marked "This translation is disputed." with its reasoning; the original is always one click away; neither translation is marked as the right one.                                              | Covered by `ArticleView.test.tsx` (pass in CI) (more in the case)                                                                                                                                                                                  |
| [TC-NAR-10](#tc-nar-10--a-recording-transcribed-one-part-at-a-time)                          | EXP-NAR-11, EXP-REF-03             | Story N8, version 4.0                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | at t1 the recording says "Some parts of this recording have not been transcribed yet."; at t2 the transcript shows as its own credited record, "Transcript, 0:18 to 1:10: …", and the recording still says some parts are not transcribed; a claim that cites part of the recording says whether a transcript covers that part; everything is reachable by keyboard.                                                                  | Covered by `ArticleView.test.tsx` and `ClaimView.test.tsx` (pass in CI) (more in the case)                                                                                                                                                         |
| [TC-NAR-11](#tc-nar-11--a-link-record-and-its-preview)                                       | EXP-NAR-12                         | Story N9, version 4.0                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | the preview's title "Depot office opens (invented)" and its summary, with "Summary written by …" naming the contributor; "Open linked page (opens in a new tab)" opens the address in a new tab.                                                                                                                                                                                                                                      | Covered by `ArticleView.test.tsx` (pass in CI) (more in the case)                                                                                                                                                                                  |
| [TC-UI-01](#tc-ui-01--contributor-terms-from-every-page)                                     | EXP-UI-01                          | Story De12, version 3.0                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | every page has a "Contributor terms" footer link to `/terms`; `/terms` shows `docs/TERMS.md`.                                                                                                                                                                                                                                                                                                                                         | Passed on `282a7bb` (20 Nov), recorded in Ema's review of #71: `/`, `/terms`, `/dev` and a missing page each show one footer linking to `/terms` (more in the case)                                                                                |
| [TC-UI-02](#tc-ui-02--landing-page-content-rules)                                            | EXP-CON-04, EXP-DEL-03             | Story De2, P3, version 1.0                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | why Sagas exists comes before how it works; three steps; the corner shop is labelled "Illustrative example, invented"; the only contact is `info@civum.io` as a mail link; no community or organisation is named.                                                                                                                                                                                                                     | These rules for the current page are asserted by `content.test.ts` and `copy-doc.test.ts`, which passed in CI (more in the case)                                                                                                                   |
| [TC-UI-03](#tc-ui-03--dev-stays-off-a-production-build)                                      | EXP-CON-10                         | Story P4, version 3.0                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | 404, then the sandbox.                                                                                                                                                                                                                                                                                                                                                                                                                | Covered by `dev/page.setting.test.tsx` (pass in CI).                                                                                                                                                                                               |
| [TC-UI-04](#tc-ui-04--the-approved-de4de6-passages-on-the-landing-page-planned)              | EXP-UI-04                          | Story De4–De6, version not delivered. Preconditions: the passages are added to the page with a new sponsor approval and copy fingerprint.                                                                                                                                                                                                                                                                                                                                                                               | the page shows the approved passages word for word; the release build accepts the new fingerprint.                                                                                                                                                                                                                                                                                                                                    | Not run (more in the case)                                                                                                                                                                                                                         |
| [TC-UI-05](#tc-ui-05--the-contributing-screens-at-contribute)                                | EXP-UI-07, EXP-INT-01              | Story P9, version 4.0, 5.0                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | the content layer's screens inside the site's header and footer, styled as in their own build; records show the fixtures' real photos, not placeholders; their requests go to the content API setting (`/api/mock/capture/…` while the mock is in use); step 4 opens `/terms`. On the public site (`SAGAS_CONTRIBUTE` off) there is no link and `/contribute` is a 404. Known: audio cannot be saved or played on the preview (K-05). | Covered by `captureCalls.test.ts`, `scopeStyles.test.ts`, `mocks.test.ts`, `page.setting.test.tsx` and `layout.test.tsx` (pass in CI) (more in the case)                                                                                           |
| [TC-NFR-01](#tc-nfr-01--cpu-per-route-on-workers)                                            | EXP-QUA-05                         | Story P4, P7, version 3.0                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | recorded per route against the Free plan's 10 ms; the sponsor decides when a route is over.                                                                                                                                                                                                                                                                                                                                           | Recorded 25 and 27 Nov, twice on 7 Dec, and on 10 Dec (#34) (more in the case)                                                                                                                                                                     |
| [TC-NFR-02](#tc-nfr-02--keyboard-only-walkthrough)                                           | EXP-QUA-01                         | Story all delivered UI, version each cut                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | every control is reachable and operable; focus is always visible; focus returns where it was after closing a panel.                                                                                                                                                                                                                                                                                                                   | Not run as a recorded case.                                                                                                                                                                                                                        |
| [TC-NFR-03](#tc-nfr-03--no-secret-in-the-repository)                                         | EXP-CON-09                         | Story P3, P4, P8, version each cut                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | 0.                                                                                                                                                                                                                                                                                                                                                                                                                                    | Not run as a recorded case.                                                                                                                                                                                                                        |

## Test Design and Procedures

- **Approach:** black-box, step by step, against every fixture state that
  applies (t0 to t3).
- **Risks addressed:** each case's risk is in the master plan's
  [risk-based strategy](./MASTER-TEST-PLAN.md#risk-based-strategy). The
  deepest cases are the privacy ones (TC-MAP-04, TC-MAP-09), which search
  every answer and a browser capture for addresses and coordinates.
- **Pass or fail:** a case passes only when its expected result is seen.
  **Not run** means no recorded manual run yet; it does not mean the feature
  fails. When a status names automated tests that passed in CI, they prove
  only what they assert; the [traceability record](./TRACEABILITY.md) gives
  each requirement's disposition. A case whose preconditions or first checks
  fail is **Blocked**, not passed: a missing page or an error response must
  never count as "nothing found".
- **Recording a run:** write the result in the pull request review or on the
  issue, with the commit and the environment, and link it from the case.

"Local" in a case means the set-up below, with the database seeded.

### 1. Platform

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

### 2. Map and discovery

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

### 3. Narrative page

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

### 4. Site, terms and brand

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

### 5. Non-functional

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

## Environment and Data

| Environment       | Set-up                                                                                                                                                                    |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Local             | Node 22, pnpm 9, Docker; `pnpm --filter @sagas/ui-api db:up` and `db:seed`; `pnpm dev:web`; Mapbox token optional (see the [Installation Guide](./INSTALLATION-GUIDE.md)) |
| Preview           | `test.sagasproject.org` and `sagas-app-preview.stanton-5e3.workers.dev`, serving `main`'s newest commit                                                                   |
| Live landing page | `sagasproject.org`                                                                                                                                                        |
| CI and deploys    | GitHub Actions on the fork                                                                                                                                                |

Browsers and phone sizes are not decided (SRS G09); run the cases in a
current desktop browser and on one phone. Data: the sponsor's fixtures only.

## Results and Anomalies

- Deploys at `655e66c` passed: [preview, run 48922915873](https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/actions/runs/48922915873) and [landing, run 48922915879](https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/actions/runs/48922915879).
- Recorded manual runs: TC-UI-01 (#71), TC-MAP-04 and TC-MAP-07 (#89),
  TC-MAP-09 on the preview (11 Dec, [comment on #88](https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/pull/88#issuecomment-7627197833)),
  TC-PLT-06 (#73), TC-NFR-01 (#34).
- The cases were not run again as a set at the 4.0 and 5.0 cuts: both were cut
  early, 4.0 because the documents are due 12 Dec and 5.0 at release 2.
- Anomalies found at this level: D-01 and K-01 came from the sponsor's
  reviews (#67, #59), and their fixes were confirmed by TC-MAP-04 and
  TC-MAP-07; D-02, found
  in the document review, was closed by TC-MAP-09. Open: K-02 to K-05. All
  anomalies: the [master plan](./MASTER-TEST-PLAN.md#test-management).

## Review

- [x] Scope and entry/exit criteria are defined (above, and in the master plan).
- [x] Cases trace to requirements or design (each case names its requirements and story).
- [x] Functional and applicable non-functional risks are covered (TC-NFR-01 to -03, TC-MAP-09).
- [x] The selected test depth is justified by risk (the master plan's risk-based strategy).
- [ ] Results and anomalies are recorded: partly. Most cases have no recorded manual run; their status says so.
- [ ] Student review is complete: pending the review of the pull request that adds this plan.

## Reference

Tailored from the playbook's Level Test Plan Template (0.7.1), informed by
IEEE 829-2008 (superseded); this plan follows ISO/IEC/IEEE 29119-3:2021,
adapted. See the [tailoring record](./TAILORING.md).
