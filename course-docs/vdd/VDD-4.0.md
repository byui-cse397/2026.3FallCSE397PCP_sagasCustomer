---
title: Version Description Document — Sagas experience layer 4.0
version: 1.1.0
status: In review
authors:
  - Ema Guillen (Platform), BYU–Idaho Experience team
last_updated: 2026-12-11
---

# Version Description Document

## Version Information

- Release version: 4.0
- Release owner/product: Student project. The Sagas experience layer, built by the BYU–Idaho CSE 397 Experience team for Civum (sponsor Stanton Dobson), in the fork `byui-cse397/2026.3FallCSE397PCP_sagasCustomer`
- Student-project version: Course version 4.0, course week 13 (cut early)
- Playbook baseline: VDD Template 0.2.0, `CSESWEngrPlaybook2026` `main`, `04-Project-Deliverables` at `53809dd`
- Codename: None
- Status: Released (cut early)
- Theme or artifact focus: Release 1 upstream; the preview online; a page for each place; neighbourhoods; the freight depot; `/contribute`; P12's workflows
- Cut: Early: Thursday 10 December 2026, 23:33 Mountain time (week 13 ends Sunday 13 December)
- Commit: `05e6603850abfb0be6b0cef166288871a0b9af43` (10 Dec 2026, "Merge pull request #109 from byui-cse397/sync-upstream-2026-12-10")
- Previous version: [3.0](./VDD-3.0.md), `882ccaa`
- Contract: 2.9.0
- Upstream release: Release 1 ([Civum/sagas#10](https://github.com/Civum/sagas/pull/10)), sent 2 Dec from `release-1` and merged upstream on 6 Dec (`97cc359`)

## Purpose

The version in which the layer's work went upstream and the full app went
online. Release 1 went to `Civum/sagas` on 2 December and the sponsor merged
it on 6 December. The full app is published from the fork as a preview at
`test.sagasproject.org`, with fixture data only, and every merge publishes it
again. Pins and list entries open a page for each place, each place is shown
inside its Boise neighbourhood, and no address or exact location reaches the
browser. The freight depot has its page, with translations, partial
transcripts and a link record. The content layer's contributing screens open
at `/contribute`. The deploy workflows can now run in `Civum/sagas` (P12), and
the P4 hosting work is closed.

It matters because the sponsor, the other layers and anyone with the link can
now use the reading site, and because the privacy rule set in 3.0 now holds
in what the browser receives, not only in what the page shows.

**Why it was cut early.** The rule in the
[index](./README.md#how-a-version-is-cut) puts the cut at the end of the
course week. The course documents are due Saturday 12 December, so this
version was cut on Thursday 10 December at `05e6603`, the upstream sync (#109)
made for release 2. Release 2 was then sent on Friday 11 December, after two
more upstream syncs and four more pull requests, from `655e66c`. That commit
is [version 5.0](./VDD-5.0.md), so everything merged after `05e6603` is
described there.

## Included Software and Artifacts

### Working software

| Item                  | Where                                                                                                                                                                                                                                                |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Source                | The fork at the commit above                                                                                                                                                                                                                         |
| Full app, preview     | Worker `sagas-app-preview` at `sagas-app-preview.stanton-5e3.workers.dev` and `test.sagasproject.org`; this commit published 10 Dec (version `bd18ad5c-…`)                                                                                           |
| Landing page, live    | `sagasproject.org`, published from this commit                                                                                                                                                                                                       |
| Database warmer, live | Worker `sagas-db-warmer`, as in 3.0                                                                                                                                                                                                                  |
| Hosted database       | Fixtures reloaded 7 Dec after the 2.9.0 sync (#34, 7 Dec). #109's Hays renames needed another reload (its description); the deploy's data check at this commit matched all 25 responses, so the hosted database held them                            |
| Test Worker           | `sagas-app-test`, run 7 and 10 Dec and deleted after the last run; results on #34, closed 10 Dec                                                                                                                                                     |
| `apps/web`            | Next.js `^16.4.6`. Routes `/`, `/sites/[slug]` (new; the six place pages, built ahead of time), `/contribute/[[...path]]` (new), `/dev`, `/terms`, `/api/sites`, `/api/sites/[slug]`, `/api/mock/[layer]/[[...path]]`, `/api/test-worker/connection` |
| `apps/web` on Workers | `src/cloudflare/worker.ts` with `search-engines.ts` (new: `noindex` on every response); `open-next.config.ts` with cache interception on (new); `wrangler.preview.jsonc` and `wrangler.public.jsonc` (new); `wrangler.test-worker.jsonc` (temporary) |
| `apps/landing`        | Unchanged in behaviour                                                                                                                                                                                                                               |
| `apps/db-warmer`      | Unchanged                                                                                                                                                                                                                                            |
| Workflows             | `ci.yml`, `deploy-landing.yml`, `deploy-app.yml` (new; "Deploy app"), `db-warmer.yml`, `p4-test-worker.yml` (temporary), `upstream-contract-watch.yml`; helpers in `.github/deploy-app/` and `.github/p4-test-worker/`                               |

### Newly completed or updated artifacts

| Artifact                        | Where                                                                                                                                                                                                    |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `packages/read-model`           | New: `discovery.ts` (public names, positions inside a neighbourhood, the public narrative without address or record locations) and `boise.ts` (the Boise neighbourhoods, bounds and the discovery cache) |
| `apps/capture-web/src/index.ts` | Two export lines, for `/contribute`. The content layer's folder: release 2 names this file (sponsor, #11, 8 Dec)                                                                                         |
| App guide                       | `apps/web/README.md`, "Deploying the preview" (#93) and "Deploying from upstream" (#107)                                                                                                                 |
| `AGENTS.md`                     | At contract 2.9.0 (#100)                                                                                                                                                                                 |
| Narrative reading guide         | `apps/web/NARRATIVE-GRAPH-READING.md` (#80)                                                                                                                                                              |
| Decision 0004                   | [Address search](../../apps/web/docs/decisions/0004-address-search.md), marked approved (#90)                                                                                                            |
| P4 results                      | [#34](https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/34), closed 10 Dec                                                                                                         |

### Inherited artifacts

| Artifact                                  | From                                                                                                           |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `packages/contracts`, `packages/fixtures` | Upstream, synced to contract 2.9.0 (#85, #86, #99, #109); the root `CHANGELOG.md` entries from 6 to 8 December |
| `packages/mock-apis`                      | Upstream; mounted at `/api/mock/capture` and `/api/mock/graph` (Da12)                                          |
| The content layer's screens               | `apps/capture-web`, from their first release, shown at `/contribute`                                           |
| Everything listed in 3.0                  | [VDD 3.0](./VDD-3.0.md#included-software-and-artifacts)                                                        |

### Settings

| Setting                                | Where                                             | Value at this version                                                                          |
| -------------------------------------- | ------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `CLOUDFLARE_API_TOKEN`                 | Repository secret                                 | Set; deploys the landing page, the preview, the warmer and the test Worker                     |
| `NEXT_PUBLIC_MAPBOX_TOKEN`             | Repository secret (new)                           | Ema's public demo-trial token, for the preview's build; no URL restrictions (see the findings) |
| `SUPABASE_DATABASE_URL`                | Repository secret                                 | Read only by `p4-test-worker.yml`                                                              |
| `APP_DEPLOY_ENABLED`                   | Repository variable (new)                         | On since 7 Dec: every merge publishes the preview                                              |
| `LANDING_DEPLOY_ENABLED`               | Repository variable                               | `true`                                                                                         |
| `APP_DOMAIN_ATTACHED`                  | Repository variable, `Civum/sagas` only           | Not set yet (sponsor, #106, 10 Dec)                                                            |
| `HYPERDRIVE` binding                   | Wrangler files                                    | `sagas-supabase`; the preview's Worker has no database secret                                  |
| `SAGAS_DEV_SANDBOX`                    | `wrangler.preview.jsonc`, `wrangler.public.jsonc` | `on` for the preview, `off` for the public site                                                |
| `SAGAS_SEARCH_ENGINES`                 | Same files                                        | `skip` for both (new)                                                                          |
| `SAGAS_CAPTURE_API`, `SAGAS_GRAPH_API` | Environment                                       | Unset: the mounted mocks, on the preview too                                                   |
| `DATABASE_URL`                         | Local `.env`; Worker gets Hyperdrive's            | Local database by default                                                                      |
| S3 settings for P13                    | Repository secrets and variables                  | Saved 23 Nov; no workflow reads them yet                                                       |

### Installing this version

```bash
git checkout 05e6603850abfb0be6b0cef166288871a0b9af43
pnpm install
```

Then [Installation Guide §3](../INSTALLATION-GUIDE.md#3-installation-procedure); add your Mapbox token to see
the map. The preview and the public site: [Installation Guide §4.5](../INSTALLATION-GUIDE.md#45-the-full-app).

## Changes and Traceability

### Issues closed

#79 (Da12); #84 and #98 (contract watch: 2.8.0, 2.9.0); #60 (N4–N5); #87
(R1); #92 (P7) and #35 (P6), both 7 Dec; #91 (N6–N9); #103 (P9); #34 (P4,
10 Dec).

### Stories

| PR   | Merged | By    | Approved by  | Story                             | Change                                                                                                                                                                                                                       |
| ---- | ------ | ----- | ------------ | --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| #81  | 30 Nov | Ema   | Michael      | Da12                              | The site mounts the shared mocks and finds each other layer through a setting                                                                                                                                                |
| #80  | 1 Dec  | Canon | Ema          | N4, N5                            | Records show who handed them over and the collection they came in, with a link; `NARRATIVE-GRAPH-READING.md`                                                                                                                 |
| #89  | 3 Dec  | Sam   | Ema          | M4 (with Da7's navigation)        | Pins and list entries open `/sites/<slug>`; Back to map and the browser's Back return to the same map state; an unknown place is a 404; search by names only; no address lines                                               |
| #90  | 4 Dec  | Sam   | Ema          | M6, M7, M8, with M2, B2, M3, De13 | Boise neighbourhood boundaries, credited; the map kept on Boise; each pin placed inside its neighbourhood; search by name and other names; no address or exact coordinates in public data; Engraved icons; the brand palette |
| #93  | 7 Dec  | Ema   | Michael      | P7                                | The full app published from every merge as the Worker `sagas-app-preview`, with `noindex`, and each deploy's data checked against the commit's fixtures                                                                      |
| #95  | 7 Dec  | Ema   | Michael      | P4                                | The test Worker's checker updated for M6–M8, and the single place page measured                                                                                                                                              |
| #94  | 7 Dec  | Ema   | Michael      | P4                                | OpenNext's cache interception turned on                                                                                                                                                                                      |
| #102 | 7 Dec  | Ema   | Michael      | P7                                | The preview's changelog line, after the first live deploy                                                                                                                                                                    |
| #104 | 8 Dec  | Ema   | Michael      | P9                                | The content layer's screens at `/contribute`, calling the content API through `SAGAS_CAPTURE_API`; the fixture photos and recordings served by the site (sponsor's request, #11, 6 Dec)                                      |
| #105 | 9 Dec  | Canon | Michael, Ema | N6, N7, N8, N9                    | The freight depot as a page; a French claim with its translations and the objection; the transcribed part of a recording; a link record's preview; the address hidden in claim text                                          |
| #107 | 9 Dec  | Ema   | Michael      | P12 (workflows)                   | "Deploy app", "Deploy landing" and the warmer can run in `Civum/sagas`; there the app publishes the public site, `sagas-app`, for `app.sagasproject.org`                                                                     |
| #101 | 10 Dec | Sam   | Ema          | M5                                | The place list easier to reach on a phone; the public names Hays Shoe Repair and Hays Bakery; neighbourhood discovery computed once per loaded state; the six place pages built ahead of time                                |
| #108 | 10 Dec | Ema   | Michael      | P4                                | The test Worker's checker expects the public names and N7's claim text                                                                                                                                                       |

### Operational milestones

| Date   | By           | Story   | Milestone                                                                                                                          | Evidence                                                      |
| ------ | ------------ | ------- | ---------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| 2 Dec  | Ema          | R1      | Release 1 sent upstream from `release-1`; its CI checks passed and the app answered on every route (reported)                      | [Civum/sagas#10](https://github.com/Civum/sagas/pull/10); #87 |
| 6 Dec  | Sponsor      | R1      | Release 1 merged upstream                                                                                                          | `97cc359` on `Civum/sagas` `main`                             |
| 7 Dec  | Ema          | Da4, P4 | Hosted database reloaded from the 2.9.0 fixtures; P4 baseline and cache-interception runs                                          | #34, 7 Dec (two comments)                                     |
| 7 Dec  | Ema          | P7      | First live deploy of the preview on `workers.dev`: `/`, `/terms`, `/api/sites`, `/dev` answered 200; all 25 data responses matched | #102; deploy run 47955002106                                  |
| 7 Dec  | Sponsor, Ema | P6, P7  | The sponsor attached `test.sagasproject.org`; the acceptance run confirmed it serves the same preview; #92 and #35 closed          | #11, 7 Dec; #92; run 47982778310                              |
| 10 Dec | Ema          | P4      | Run 3 with the discovery cache and prebuilt place pages; P4 closed                                                                 | #34, 10 Dec (two comments)                                    |

### Platform, documents and upstream syncs

**Platform and documents:** `AGENTS.md` updated for contract 2.9.0 (#100, Ema,
7 Dec, approved by Michael). The sponsor rewrote Da10 (saving passovers) and
D2 (the explore screen) for contract 2.9.0; both are still stretch goals
(#97, 7 Dec, approved by Ema).

**Release documentation from upstream:** #83 (30 Nov, approved by Michael)
brought in the sponsor's upstream commit `2872927`, "Correct the release
steps, add release stories" (26 Nov). It corrected "Sending a release" in
`docs/GIT.md`, added `apps/ui-api` and `apps/db-warmer` to the release list in
`docs/WORKING-TOGETHER.md`, and added release stories to the other two layers'
backlogs. Documents only: no code and no contract change. Ema opened it as an
upstream sync and squash-merged it, so `main` shows the upstream title.

**Upstream syncs** (each approved by Michael): #85 (contract 2.8.0:
`detailScore.contested` and the `contests` helper are gone) and #86, 30 Nov–1
Dec. #99 (7 Dec, contract 2.9.0): passovers carry `sessionId`, `step` and
`undoneAt`; a site has an optional `type`; the content mock gives a
neighbourhood and its bounds instead of coordinates; no agreement count on the
page; the fixtures' media files; both first releases merged upstream. #109
(10 Dec, contract still 2.9.0): the Hays places renamed in the fixtures, the
capture mock's guest routes, and the intelligence layer's second release.

### Decisions

- Decision [0004](../../apps/web/docs/decisions/0004-address-search.md) marked
  approved by the sponsor (#90).
- Public names for the two Hays places: the descriptor, never the house
  number ("Hays Shoe Repair", "Hays Bakery"), renamed in the fixtures too
  (sponsor, #11, 4 Dec).
- Release 2 carries the two export lines in `apps/capture-web/src/index.ts`,
  named in its description, after the content layer's release merges
  (sponsor, #11, 8 Dec).
- P4 closed with cache interception and prebuilt place pages; no R2 bucket or
  tag cache while the site shows fixture data (#34, 10 Dec).

### Customer approvals

| Date   | What the sponsor decided or approved                                                             | Record                                |
| ------ | ------------------------------------------------------------------------------------------------ | ------------------------------------- |
| 3 Dec  | All three first releases open upstream; P9 can start from the content layer's                    | [#11, 3 Dec][c3dec]                   |
| 4 Dec  | The Hays places' public names                                                                    | [#11, 4 Dec][c4dec]                   |
| 6 Dec  | Contract 2.9.0, and the first releases merged upstream, release 1 included                       | Root `CHANGELOG.md`, 2.9.0; issue #98 |
| 6 Dec  | Copy the fixtures' media into the site and point the capture mock at it                          | [#11, 6 Dec][c6dec]                   |
| 7 Dec  | `test.sagasproject.org` attached to the preview by the sponsor, after Ema's request              | [#11, 7 Dec][c7dec]; [7 Dec][c7decb]  |
| 8 Dec  | The release 2 plan for the content layer's export lines; P11 narrowed                            | [#11, 8 Dec][c8dec]; [8 Dec][c8decb]  |
| 10 Dec | The deploy secrets already in `Civum/sagas`; the sponsor sets the variables following the README | [#106][c106]                          |

### Visible changes

From `apps/web/CHANGELOG.md`, entries dated 25 Nov to 9 Dec: the mocks at
`/api/mock/capture` and `/api/mock/graph`; records linked to their
collections; a pin or list entry opens its place's page, and Back to map
returns to the same spot; Boise neighbourhood boundaries with the City of
Boise credited; the map fitted to the pins and kept on Boise; suggestions
within Boise; pins inside their neighbourhoods and neighbourhood names in the
list and on the page; engraved icons and the Sagas palette; the list easier to
reach on a phone; Hays Shoe Repair and Hays Bakery; the preview online; the
contributing screens at `/contribute` with real photos; the freight depot
page, with translations, transcript parts and link previews.

## Engineering Evidence

| Evidence                              | Link                                                                                                        | What it demonstrates                                                                                                                                |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Evidence index                        | [Traceability record](../TRACEABILITY.md), [test summary](../MASTER-TEST-PLAN.md#test-summary-at-50)        | Each requirement's disposition and evidence at the documents' baseline (5.0)                                                                        |
| CI at the commit                      | [Run 48729307314][ci]                                                                                       | Fixture drift, typecheck, lint, acceptance and tests passed on `05e6603`, 10 Dec 23:33                                                              |
| Landing deploy at the commit          | [Run 48729577893][deploy-landing]                                                                           | The landing page was published again from this commit                                                                                               |
| Preview deploy at the commit          | [Run 48729577839][deploy-app] (automatic, 23:36); [run 48731269460][deploy-app-2] (by hand, 23:48)          | Passed twice: HTTP 200 and `noindex` on both addresses, `/dev` 200, all 25 data responses match the fixtures (TC-PLT-10)                            |
| Release 1 branch (TC-PLT-09)          | #87, 2 Dec                                                                                                  | CI checks passed (93 web tests); route walkthrough reported as passed, routes not listed                                                            |
| Place pages (TC-MAP-07)               | Ema's reviews of #89, 3 Dec                                                                                 | Passed: all six places by mouse, keyboard and tap, on a laptop and an Android phone                                                                 |
| Place data in the browser (TC-MAP-09) | [Comment on #88][tcmap09], 11 Dec                                                                           | Passed on the preview, serving this commit (run after the cut): eight answers and a browser capture hold no address, coordinates or record location |
| Workers CPU (TC-NFR-01)               | [#34](https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/34), 7 Dec (twice) and 10 Dec | Recorded; the figures are in the findings below                                                                                                     |
| Reviews                               | [Stories](#stories) and [platform, documents and upstream syncs](#platform-documents-and-upstream-syncs)    | Who approved each pull request before it merged                                                                                                     |
| Customer approvals                    | [Customer approvals](#customer-approvals)                                                                   | The sponsor's written decisions in this version                                                                                                     |
| Other manual test cases               | Not run as a set                                                                                            | Nothing: the version was cut early                                                                                                                  |
| Unresolved findings                   | [Findings and Disposition](#findings-and-disposition)                                                       | What was known to be wrong at the cut                                                                                                               |

## Known Limitations

- **The public site is not deployed yet.** The sponsor added the secrets on
  22 Nov and will set the variables (#106, 10 Dec); the first deploy from
  upstream is planned for the week of 14 Dec (P12).
- **Release 1 upstream** still has D-01 and D-02 until release 2 merges.
- **Release 2** needs the two export lines in `apps/capture-web/src/index.ts`
  named in its description, and the content layer's release merged first
  (sponsor, #11, 8 Dec). At this commit the SRS draft that release 1 put in
  `apps/web/docs` is still there.
- **`/contribute`:** the content layer's own map shows no pins against the mock
  until their second release (Civum/sagas#13) merges; their audio demo uses
  files the site does not serve (#104).
- **The test Worker's files** (`p4-test-worker.yml`, `.github/p4-test-worker/`,
  `wrangler.test-worker.jsonc` and `/api/test-worker/connection`) remain until
  their clean-up pull request, although #34 is closed.
- **Passovers are not saved yet:** Da8 is open (#96) and Da10 is a stretch goal.
- **Phone and screen-reader checks** for M5, M6 and B2 are still outstanding
  (#90, #101); the N8 keyboard check has no recorded result (#105).

## Findings and Disposition

| ID       | Finding                                                                                                                                                                                                                                                                                                                                                                                                                                     | Owner                   | Impact                                                                 | Rationale                                                                    | Authority                                   | Disposition                                  | Target resolution                                            |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- | ---------------------------------------------------------------------- | ---------------------------------------------------------------------------- | ------------------------------------------- | -------------------------------------------- | ------------------------------------------------------------ |
| D-01     | Search matched and the list showed a place's address                                                                                                                                                                                                                                                                                                                                                                                        | Sam                     | Some places are homes                                                  | Search by names only                                                         | Sponsor, #67 (20 Nov)                       | **Fixed in this version** (#89, #90)         | Done; upstream gets it with release 2                        |
| D-02     | Full place records, with address and coordinates, reached the browser                                                                                                                                                                                                                                                                                                                                                                       | Sam (M8), Canon (#105)  | Must be fixed before real place data                                   | Only the neighbourhood and a position inside it may reach the browser        | SRS EXP-CON-12 (derived)                    | **Closed in this version** (#90, #101, #105) | Done: STP TC-MAP-09 passed on the preview on 11 Dec          |
| K-01     | Pins and list entries linked to a page that did not exist                                                                                                                                                                                                                                                                                                                                                                                   | Sam                     | A reader who opened a place got a not-found page                       | The page is its own story                                                    | Sponsor, #59 (12 Nov)                       | **Closed in this version** (M4, #89)         | Done                                                         |
| G17      | Contributors' words that match an address field are masked: Gaskell's contributors wrote "on the corner of 9th and Bannock", and "9th and Bannock" is his address field, so his page shows block characters there                                                                                                                                                                                                                           | Sponsor                 | A contributor's own words can be hidden on the page                    | The code masks the address string in every text value (`maskAddressInValue`) | Sponsor's question, SRS G17, Elicitation Q9 | Open question                                | The sponsor's answer                                         |
| K-02     | C2's unfinished placeholder shows as visible text ("TODO: 1 contested detail(s), …") under the freight depot's three claims with a disputed detail, on the preview too (`DetailDisputes`, used by `ClaimView`; seen 11 Dec). `SourcePanel` shows a claim's source type as a raw value (`community_oral`, `family_oral`, `firsthand`) and not its date; `VersionTimeline` is an unused stub                                                  | None (C2, C3 not taken) | A reader sees placeholder text and internal values                     | The stories were not taken                                                   | Backlog C2, C3                              | Known                                        | Not set; Michael's review of #88 asks to hide or document it |
| K-03     | Map icons are chosen by place, not by the site's `type` that contract 2.9.0 adds                                                                                                                                                                                                                                                                                                                                                            | Sam (M3)                | Any place other than the three named in the code gets the generic icon | `type` arrived with 2.9.0 on 7 Dec                                           | Contract 2.9.0 (#99's follow-ups)           | Known                                        | Not set                                                      |
| K-04     | The freight depot page shows neither an unreviewed report nor an upload still processing                                                                                                                                                                                                                                                                                                                                                    | —                       | Readers are not told about either state                                | The sponsor had not answered how to show them                                | Questions on [#11, 9 Dec][c9dec]            | Waiting on the sponsor                       | Answered on 11 Dec, in 5.0's window                          |
| CPU      | Workers Free CPU, P4 run 3 (10 Dec, 601 requests, all `ok`): no request cut off. A place's page about 2 ms (it was 22 ms); the home page a 9 ms median, with 33 of 99 requests at 10 ms or more; `/dev`, which only the preview serves, 26 ms median (p99 297 ms). The first two `/api/sites` requests used 111 and 104 ms, likely while the snapshot cache was built. Only `/terms` meets the P4 proposal's strict target (p99 under 8 ms) | Ema                     | Requests over the limit can be cut off                                 | The pages visitors read fit the sponsor's sizing for a handful of visitors   | Sponsor, #11 (25–27 Nov)                    | Accepted; P4 closed (#34)                    | Not set                                                      |
| Warmer   | The warmer's two recorded runs used 11 and 8 ms against 10 ms, both `ok`                                                                                                                                                                                                                                                                                                                                                                    | Ema                     | A run could be cut off                                                 | Both runs finished                                                           | #73                                         | Known                                        | Not set                                                      |
| Token    | The preview's Mapbox token has no URL restrictions                                                                                                                                                                                                                                                                                                                                                                                          | Ema                     | Anyone who copies it can spend its requests                            | Mapbox asked for a payment method to make a restricted one                   | Ema's note on [#11, 7 Dec][c7dec]           | Known; kept for the preview                  | The public site uses the sponsor's own token (P12)           |
| Da1 note | Da1's data-model note (events versus snapshots, where weight lives) was not written                                                                                                                                                                                                                                                                                                                                                         | Zane                    | Readers of the read model have no written account of its shape         | Da1 merged without it (#20); the note is tracked on #26                      | Backlog story Da1                           | Open                                         | Not set; still open at 5.0 (#26)                             |

## Review and Approval

| Item                    | Reviewer                        | Decision | Evidence                                                    | Date          |
| ----------------------- | ------------------------------- | -------- | ----------------------------------------------------------- | ------------- |
| Code in this version    | A teammate on each pull request | Approved | [Stories](#stories): approver per pull request              | 30 Nov–10 Dec |
| Release 1               | Stanton Dobson (sponsor)        | Merged   | `97cc359` on `Civum/sagas` `main`                           | 6 Dec 2026    |
| This document's content | Michael Lingard (product owner) | Approved | Review of #88                                               | 11 Dec 2026   |
| This document's layout  | A teammate                      | Pending  | The pull request that moved the VDDs to the course template | —             |

## Change record

| Version | Date       | Change                                                                                                                                 |
| ------- | ---------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| 0.1.0   | 2026-12-02 | Opened with what had merged by 1 December                                                                                              |
| 0.2.0   | 2026-12-02 | #83 moved from upstream syncs to release documentation; release results split                                                          |
| 1.0.0   | 2026-12-11 | Cut early at `05e6603` because the course documents are due 12 December; every section completed for the cut                           |
| 1.0.1   | 2026-12-11 | TC-MAP-09 passed on the preview, so D-02 is closed; raw source types added to the known problems                                       |
| 1.1.0   | 2026-12-11 | Moved to the course VDD template; release 2 was sent from 5.0 (`655e66c`), not from this commit; approvers, issues and decisions added |

[c3dec]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-7379001517
[c4dec]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-7428726025
[c6dec]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-7473483910
[c7dec]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-7501290428
[c7decb]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-7505106781
[c8dec]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-7534554527
[c8decb]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-7535011719
[c9dec]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-7569134353
[c106]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/106#issuecomment-7607087879
[ci]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/actions/runs/48729307314
[deploy-landing]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/actions/runs/48729577893
[deploy-app]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/actions/runs/48729577839
[deploy-app-2]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/actions/runs/48731269460
[tcmap09]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/pull/88#issuecomment-7627197833
