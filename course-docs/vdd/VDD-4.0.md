# Version Description Document — Version 4.0

> **Cut early.** Version 4.0 was cut on Thursday 10 December, three days
> before course week 13 ends, because the course documents are due Saturday
> 12 December. It is the code that release 2 to `Civum/sagas` is built from.
> Anything merged on the fork's `main` after `05e6603` belongs to
> [version 5.0](./VDD-5.0.md).

| Document control | Value                                                                                                                         |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Product          | Sagas experience layer (fork `byui-cse397/2026.3FallCSE397PCP_sagasCustomer`)                                                 |
| Version          | 4.0 · course week 13                                                                                                          |
| Cut              | Early: Thursday 10 December 2026, 23:33 Mountain time (week 13 ends Sunday 13 December)                                       |
| Commit           | `05e6603850abfb0be6b0cef166288871a0b9af43` (10 Dec 2026, "Merge pull request #109 from byui-cse397/sync-upstream-2026-12-10") |
| Previous version | [3.0](./VDD-3.0.md), `882ccaa`                                                                                                |
| Contract         | 2.9.0                                                                                                                         |
| Status           | Released (cut early)                                                                                                          |
| Standard         | MIL-STD-498 Software Version Description (DI-IPSC-81442), adapted                                                             |

## 1. Scope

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

**Why it was cut early, and what follows.** The rule in the
[index](./README.md#how-a-version-is-cut) puts the cut at the end of the
course week. The course documents are due Saturday 12 December, so this
version was cut at the last merge before they were finished: `05e6603`, the
upstream sync that release 2 needed. That commit is the code release 2 is built
from. Anything merged after it, including the release itself, the hand-off
notes and any fix, is listed in [version 5.0](./VDD-5.0.md), cut when the
semester ends on Wednesday 16 December.

## 2. Referenced documents

[SRS v0.3 §6.4](../Sagas-Experience-SRS-draft.md#64-versions-and-feature-allocation) ·
[STP](../STP.md) · [SIP](../SIP.md) · [SDD §11](../SDD.md#11-deployment-and-resource-view) ·
`apps/web/README.md` ("Deploying the preview", "Deploying from upstream") ·
`docs/WORKING-TOGETHER.md` ("Releases at the end of the semester") ·
[index](./README.md)

## 3. Version description

### 3.1 Inventory of materials released

| Item                  | Where                                                                                                                                                          |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Source                | The fork at the commit above                                                                                                                                   |
| Release 1             | [Civum/sagas#10](https://github.com/Civum/sagas/pull/10), sent 2 Dec from `release-1`; merged upstream 6 Dec (`97cc359`)                                       |
| Release 2             | Not sent at the cut. It is built from this commit; see §3.7 for what it also needs                                                                             |
| Full app, preview     | Worker `sagas-app-preview` at `sagas-app-preview.stanton-5e3.workers.dev` and `test.sagasproject.org`; this commit published 10 Dec (version `bd18ad5c-…`, §4) |
| Landing page, live    | `sagasproject.org`, published from this commit                                                                                                                 |
| Database warmer, live | Worker `sagas-db-warmer`, as in 3.0                                                                                                                            |
| Hosted database       | Fixtures reloaded 7 Dec after the 2.9.0 sync (#34, 7 Dec)                                                                                                      |
| Test Worker           | `sagas-app-test`, run 7 and 10 Dec and deleted after the last run; results on #34, closed 10 Dec                                                               |
| Documents             | `AGENTS.md` at contract 2.9.0 (#100); `NARRATIVE-GRAPH-READING.md` (#80); the app README's deploy sections (#93, #107)                                         |

### 3.2 Inventory of software contents

| Part                  | At this version                                                                                                                                                                                                                                      |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `apps/web`            | Next.js `^16.4.6`. Routes `/`, `/sites/[slug]` (new; the six place pages, built ahead of time), `/contribute/[[...path]]` (new), `/dev`, `/terms`, `/api/sites`, `/api/sites/[slug]`, `/api/mock/[layer]/[[...path]]`, `/api/test-worker/connection` |
| `apps/web` on Workers | `src/cloudflare/worker.ts` with `search-engines.ts` (new: `noindex` on every response); `open-next.config.ts` with cache interception on (new); `wrangler.preview.jsonc` and `wrangler.public.jsonc` (new); `wrangler.test-worker.jsonc` (temporary) |
| `packages/read-model` | New: `discovery.ts` (public names, positions inside a neighbourhood, the public narrative without address or record locations) and `boise.ts` (the Boise neighbourhoods, bounds and the discovery cache)                                             |
| `apps/capture-web`    | Two export lines in `src/index.ts`, for `/contribute`. The content layer's folder: release 2 names this file (sponsor, #11, 8 Dec)                                                                                                                   |
| `apps/landing`        | Unchanged in behaviour                                                                                                                                                                                                                               |
| `apps/db-warmer`      | Unchanged                                                                                                                                                                                                                                            |
| Workflows             | `ci.yml`, `deploy-landing.yml`, `deploy-app.yml` (new; "Deploy app"), `db-warmer.yml`, `p4-test-worker.yml` (temporary), `upstream-contract-watch.yml`; helpers in `.github/deploy-app/` and `.github/p4-test-worker/`                               |

### 3.3 Changes installed

**Stories**

| PR   | Merged | By    | Story                             | Change                                                                                                                                                                                                                       |
| ---- | ------ | ----- | --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| #81  | 30 Nov | Ema   | Da12                              | The site mounts the shared mocks and finds each other layer through a setting                                                                                                                                                |
| #80  | 1 Dec  | Canon | N4, N5                            | Records show who handed them over and the collection they came in, with a link; `NARRATIVE-GRAPH-READING.md`                                                                                                                 |
| #89  | 3 Dec  | Sam   | M4 (with Da7's navigation)        | Pins and list entries open `/sites/<slug>`; Back to map and the browser's Back return to the same map state; an unknown place is a 404; search by names only; no address lines                                               |
| #90  | 4 Dec  | Sam   | M6, M7, M8, with M2, B2, M3, De13 | Boise neighbourhood boundaries, credited; the map kept on Boise; each pin placed inside its neighbourhood; search by name and other names; no address or exact coordinates in public data; Engraved icons; the brand palette |
| #93  | 7 Dec  | Ema   | P7                                | The full app published from every merge as the Worker `sagas-app-preview`, with `noindex`, and each deploy's data checked against the commit's fixtures                                                                      |
| #95  | 7 Dec  | Ema   | P4                                | The test Worker's checker updated for M6–M8, and the single place page measured                                                                                                                                              |
| #94  | 7 Dec  | Ema   | P4                                | OpenNext's cache interception turned on                                                                                                                                                                                      |
| #102 | 7 Dec  | Ema   | P7                                | The preview's changelog line, after the first live deploy                                                                                                                                                                    |
| #104 | 8 Dec  | Ema   | P9                                | The content layer's screens at `/contribute`, calling the content API through `SAGAS_CAPTURE_API`; the fixture photos and recordings served by the site (sponsor's request, #11, 6 Dec)                                      |
| #105 | 9 Dec  | Canon | N6, N7, N8, N9                    | The freight depot as a page; a French claim with its translations and the objection; the transcribed part of a recording; a link record's preview; the address hidden in claim text                                          |
| #107 | 9 Dec  | Ema   | P12 (workflows)                   | "Deploy app", "Deploy landing" and the warmer can run in `Civum/sagas`; there the app publishes the public site, `sagas-app`, for `app.sagasproject.org`                                                                     |
| #101 | 10 Dec | Sam   | M5                                | The place list easier to reach on a phone; the public names Hays Shoe Repair and Hays Bakery; neighbourhood discovery computed once per loaded state; the six place pages built ahead of time                                |
| #108 | 10 Dec | Ema   | P4                                | The test Worker's checker expects the public names and N7's claim text                                                                                                                                                       |

**Operational milestones** (outside a merge to `main`, with their evidence):

| Date   | By           | Story   | Milestone                                                                                                                          | Evidence                                                      |
| ------ | ------------ | ------- | ---------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| 2 Dec  | Ema          | R1      | Release 1 sent upstream from `release-1`; its CI checks passed and the app answered on every route (reported)                      | [Civum/sagas#10](https://github.com/Civum/sagas/pull/10); #87 |
| 6 Dec  | Sponsor      | R1      | Release 1 merged upstream                                                                                                          | `97cc359` on `Civum/sagas` `main`                             |
| 7 Dec  | Ema          | Da4, P4 | Hosted database reloaded from the 2.9.0 fixtures; P4 baseline and cache-interception runs                                          | #34, 7 Dec (two comments)                                     |
| 7 Dec  | Ema          | P7      | First live deploy of the preview on `workers.dev`: `/`, `/terms`, `/api/sites`, `/dev` answered 200; all 25 data responses matched | #102; deploy run 47955002106                                  |
| 7 Dec  | Sponsor, Ema | P6, P7  | The sponsor attached `test.sagasproject.org`; the acceptance run confirmed it serves the same preview; #92 and #35 closed          | #11, 7 Dec; #92; run 47982778310                              |
| 10 Dec | Ema          | P4      | Run 3 with the discovery cache and prebuilt place pages; P4 closed                                                                 | #34, 10 Dec (two comments)                                    |

**Platform and documents:** `AGENTS.md` updated for contract 2.9.0 (#100, Ema,
7 Dec). The sponsor rewrote Da10 (saving passovers) and D2 (the explore
screen) for contract 2.9.0; both are still stretch goals (#97, 7 Dec).

**Release documentation from upstream:** #83 (30 Nov) brought in the
sponsor's upstream commit `2872927`, "Correct the release steps, add release
stories" (26 Nov). It corrected "Sending a release" in `docs/GIT.md`, added
`apps/ui-api` and `apps/db-warmer` to the release list in
`docs/WORKING-TOGETHER.md`, and added release stories to the other two layers'
backlogs. Documents only: no code and no contract change. Ema opened it as an
upstream sync and squash-merged it, so `main` shows the upstream title.

**Upstream syncs:** #85 (contract 2.8.0: `detailScore.contested` and the
`contests` helper are gone) and #86, 30 Nov–1 Dec. #99 (7 Dec, contract
2.9.0): passovers carry `sessionId`, `step` and `undoneAt`; a site has an
optional `type`; the content mock gives a neighbourhood and its bounds instead
of coordinates; no agreement count on the page; the fixtures' media files;
both first releases merged upstream. #109 (10 Dec, contract still 2.9.0): the
Hays places renamed in the fixtures, the capture mock's guest routes, and the
intelligence layer's second release.

**Visible changes** (`apps/web/CHANGELOG.md`, entries dated 25 Nov to 9 Dec):
the mocks at `/api/mock/capture` and `/api/mock/graph`; records linked to their
collections; a pin or list entry opens its place's page, and Back to map
returns to the same spot; Boise neighbourhood boundaries with the City of
Boise credited; the map fitted to the pins and kept on Boise; suggestions
within Boise; pins inside their neighbourhoods and neighbourhood names in the
list and on the page; engraved icons and the Sagas palette; the list easier to
reach on a phone; Hays Shoe Repair and Hays Bakery; the preview online; the
contributing screens at `/contribute` with real photos; the freight depot
page, with translations, transcript parts and link previews.

### 3.4 Adaptation data

| Setting                                | Where                                             | Value at this version                                                              |
| -------------------------------------- | ------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `CLOUDFLARE_API_TOKEN`                 | Repository secret                                 | Set; deploys the landing page, the preview, the warmer and the test Worker         |
| `NEXT_PUBLIC_MAPBOX_TOKEN`             | Repository secret (new)                           | Ema's public demo-trial token, for the preview's build; no URL restrictions (§3.7) |
| `SUPABASE_DATABASE_URL`                | Repository secret                                 | Read only by `p4-test-worker.yml`                                                  |
| `APP_DEPLOY_ENABLED`                   | Repository variable (new)                         | On since 7 Dec: every merge publishes the preview                                  |
| `LANDING_DEPLOY_ENABLED`               | Repository variable                               | `true`                                                                             |
| `APP_DOMAIN_ATTACHED`                  | Repository variable, `Civum/sagas` only           | Not set yet (sponsor, #106, 10 Dec)                                                |
| `HYPERDRIVE` binding                   | Wrangler files                                    | `sagas-supabase`; the preview's Worker has no database secret                      |
| `SAGAS_DEV_SANDBOX`                    | `wrangler.preview.jsonc`, `wrangler.public.jsonc` | `on` for the preview, `off` for the public site                                    |
| `SAGAS_SEARCH_ENGINES`                 | Same files                                        | `skip` for both (new)                                                              |
| `SAGAS_CAPTURE_API`, `SAGAS_GRAPH_API` | Environment                                       | Unset: the mounted mocks, on the preview too                                       |
| `DATABASE_URL`                         | Local `.env`; Worker gets Hyperdrive's            | Local database by default                                                          |
| S3 settings for P13                    | Repository secrets and variables                  | Saved 23 Nov; no workflow reads them yet                                           |

### 3.5 Related documents

`apps/web/README.md`, "Deploying the preview" and "Deploying from upstream";
`AGENTS.md` (contract 2.9.0); `apps/web/NARRATIVE-GRAPH-READING.md`; P4
results on [#34](https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/34);
decision [0004](../../apps/web/docs/decisions/0004-address-search.md), now
marked approved; the root `CHANGELOG.md` entries from 6 to 8 December.

### 3.6 Installation instructions

```bash
git checkout 05e6603850abfb0be6b0cef166288871a0b9af43
pnpm install
```

Then [SIP §3](../SIP.md#3-a-developers-machine); add your Mapbox token to see
the map. The preview and the public site: [SIP §8](../SIP.md#8-the-full-app).

### 3.7 Possible problems and known errors

Fixed in this version: **D-01** (search and the list no longer use a place's
address: #89, #90), **K-01** (every pin and list entry opens a page: #89) and
**D-02** (only the neighbourhood and a position inside it reach the browser:
#90, #101, #105; STP TC-MAP-09 passed on the preview on 11 Dec). Release 1
upstream still has D-01 and D-02 until release 2 merges.

- **Contributors' words that match an address field are masked.** Gaskell's
  contributors wrote "on the corner of 9th and Bannock", and "9th and Bannock"
  is his address field, so his page shows block characters there. Whether
  contributors' own words should be masked is still open (SRS G17).
- **Workers Free CPU (P4 run 3, 10 Dec, 601 requests, all `ok`).** No request
  was cut off and none exceeded the CPU limit. A place's page uses about 2 ms
  of CPU per request (it was 22 ms). The home page has a 9 ms median, with 33
  of 99 requests at 10 ms or more, and `/dev`, which only the preview serves,
  a 26 ms median (p99 297 ms). The first two `/api/sites` requests used 111
  and 104 ms, likely while the snapshot cache was built; the rest used 11 ms or
  less. By the P4 proposal's strict target (p99 under 8 ms) only `/terms`
  passes; the pages visitors read fit the sponsor's sizing for a handful of
  visitors (#34).
- **The warmer is at the CPU limit's edge:** its two recorded runs used 11 and
  8 ms against 10 ms, both `ok` (#73).
- **Phone and screen-reader checks** for M5, M6 and B2 are still outstanding
  (#90, #101); the N8 keyboard check has no recorded result (#105).
- **The freight depot page** shows neither an unreviewed report nor an upload
  still processing (questions on #11, 9 Dec, unanswered). Its three claims with
  a disputed detail, the office's opening year among them, each show C2's
  unfinished placeholder as visible text ("TODO: 1 contested detail(s), …"),
  on the preview too (`DetailDisputes`, used by `ClaimView`; seen 11 Dec). A
  claim's `SourcePanel` shows its source type as a raw value
  (`community_oral`, `family_oral`, `firsthand`) and not its date;
  `VersionTimeline` is still an unused stub.
- **Map icons** are chosen by place, not by the site's `type` that contract
  2.9.0 adds (#99's follow-ups).
- **`/contribute`:** the content layer's own map shows no pins against the mock
  until their second release (Civum/sagas#13) merges; their audio demo uses
  files the site does not serve (#104).
- **The preview's Mapbox token has no URL restrictions,** because Mapbox asked
  for a payment method to make a restricted one. The public site will use the
  sponsor's own token (P12).
- **Release 2** needs the two export lines in `apps/capture-web/src/index.ts`
  named in its description, and the content layer's release merged first
  (sponsor, #11, 8 Dec). If #88 merges before the release branch is made, the
  release also removes the SRS draft that release 1 put in `apps/web/docs`;
  at this commit that draft is still there.
- **The public site is not deployed yet.** The sponsor added the secrets on
  22 Nov and will set the variables (#106, 10 Dec); the first deploy from
  upstream is planned for the week of 14 Dec (P12).
- **The test Worker's files** (`p4-test-worker.yml`, `.github/p4-test-worker/`,
  `wrangler.test-worker.jsonc` and `/api/test-worker/connection`) remain until
  their clean-up pull request, although #34 is closed.
- **Passovers are not saved yet:** Da8 is open (#96) and Da10 is a stretch goal.

## 4. Verification

| Check                                 | Result                                                                                                                                                              |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CI at the commit                      | Passed (fixture drift, typecheck, lint, acceptance, tests), 10 Dec 23:33                                                                                            |
| Landing deploy at the commit          | Passed                                                                                                                                                              |
| Preview deploy at the commit          | Passed twice, automatically (23:36) and by hand (23:48): HTTP 200 and `noindex` on both addresses, `/dev` 200, all 25 data responses match the fixtures (TC-PLT-10) |
| Release 1 branch (TC-PLT-09)          | CI checks passed (93 web tests); route walkthrough reported as passed, routes not listed (#87, 2 Dec)                                                               |
| Place pages (TC-MAP-07)               | Passed on 3 Dec, recorded in Ema's reviews of #89: all six places by mouse, keyboard and tap, on a laptop and an Android phone                                      |
| Place data in the browser (TC-MAP-09) | Passed on the preview on 11 Dec, serving this commit (run after the cut): eight answers and a browser capture hold no address, coordinates or record location       |
| Workers CPU (TC-NFR-01)               | Recorded 7 Dec (twice) and 10 Dec on #34; see §3.7                                                                                                                  |
| Other STP manual cases                | Not run as a set: the version was cut early. Run them on the preview for 5.0                                                                                        |

## 5. Change record

| Date       | Change                                                                                                       |
| ---------- | ------------------------------------------------------------------------------------------------------------ |
| 2026-12-02 | Opened with what had merged by 1 December                                                                    |
| 2026-12-02 | #83 moved from upstream syncs to release documentation; release results split                                |
| 2026-12-11 | Cut early at `05e6603` because the course documents are due 12 December; every section completed for the cut |
| 2026-12-11 | TC-MAP-09 passed on the preview, so D-02 is closed; raw source types added to the known problems             |
