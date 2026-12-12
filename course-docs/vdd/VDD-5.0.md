---
title: Version Description Document — Sagas experience layer 5.0
version: 1.1.0
status: In review
authors:
  - Ema Guillen (Platform), BYU–Idaho Experience team
last_updated: 2026-12-11
---

# Version Description Document

## Version Information

- Release version: 5.0. It is the course's final delivery, which the Final Project Delivery assignment numbers 1.7.0
- Release owner/product: Student project. The Sagas experience layer, built by the BYU–Idaho CSE 397 Experience team for Civum (sponsor Stanton Dobson), in the fork `byui-cse397/2026.3FallCSE397PCP_sagasCustomer`
- Student-project version: Course version 5.0, the last one; course week 13, cut the night release 2 was sent. This VDD covers the whole semester, with VDDs 1.0 to 4.0 as its history
- Playbook baseline: VDD Template 0.2.0, `CSESWEngrPlaybook2026` `main`, `04-Project-Deliverables` at `53809dd`
- Codename: None
- Status: Released on the fork, where the preview serves it. Release 2 is open upstream, waiting for the sponsor's review; the public site is not deployed yet
- Theme or artifact focus: The semester release: the reading site and its landing page, the pipeline that publishes them, and the complete set of course documents. New in this version: release 2, the course documents, `/contribute` with a setting of its own, and the content layer's second release synced
- Cut: Friday 11 December 2026, 20:02 Mountain time
- Commit: `655e66c11cb9088e18a5c3530759d0b886be7361` (11 Dec 2026, "Give /contribute a setting of its own, with a footer link (#114)")
- Tag: `course-v5.0`, on this commit (see the [index](./README.md#how-a-version-is-cut))
- Previous version: [4.0](./VDD-4.0.md), `05e6603` (cut early, 10 December); earlier: [1.0](./VDD-1.0.md), [2.0](./VDD-2.0.md), [3.0](./VDD-3.0.md)
- Contract: 2.9.0
- Upstream releases: release 1 ([Civum/sagas#10](https://github.com/Civum/sagas/pull/10)), merged 6 Dec; release 2 ([Civum/sagas#15](https://github.com/Civum/sagas/pull/15)), commit `d371177` on the fork's `release-2` branch, sent 11 Dec and open

## Purpose

This release delivers the experience layer of Sagas: the part of the project
that readers see. Over the semester the team built and published:

- **A landing page** at `sagasproject.org`, live since 19 October, with copy
  the sponsor approved before it went live.
- **The reading site**, open as a preview at `test.sagasproject.org`, with
  fixture data only: a map of Boise and a list of the same places, search by a
  place's names (never its address), each place shown inside its
  neighbourhood, and a page for each place. A place's page shows its sections
  and records, who gave each claim, both readings where people remember
  differently, phrases that open the claims behind them, translations,
  partial transcripts and link records.
- **The contributor terms** on every page, and the content layer's
  contributing screens at `/contribute` on the preview.
- **The platform:** CI on every pull request; deploys that check themselves;
  hosting on the sponsor's Cloudflare Workers Free, reaching the shared
  Supabase database through Hyperdrive; a warmer that keeps the free database
  from pausing; and deploy workflows ready to run from `Civum/sagas` (P12).

It matters because the sponsor and the other two layers can now use the
reading site, the sponsor can run it himself after the semester, and the
rule that a place's location is never exposed, because some places are homes,
holds in what the browser receives, not only in what the page shows.

**Why it was cut here.** 5.0 was planned for the end of the semester,
Wednesday 16 December. Release 2 went upstream on Friday 11 December, built
from `655e66c`, so 5.0 is cut at that commit: the code the sponsor receives
and the baseline of the course documents, which are due Saturday 12 December.
It is the course's final delivery, which the Final Project Delivery
assignment numbers 1.7.0; the team's versions run from 1.0 to 5.0, so this
one keeps its own number.
The course versions end here. Anything merged on the fork's `main` after
`655e66c` is outside them; the fork's history and `apps/web/CHANGELOG.md`
record it.

## Included Software and Artifacts

### Working software

| Item                  | Where                                                                                               | State                                                                                                        |
| --------------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Landing page          | Worker `sagas-landing`, `sagasproject.org`                                                          | Live since 19 Oct; published from this commit                                                                |
| Reading site, preview | Worker `sagas-app-preview`, `test.sagasproject.org` and `sagas-app-preview.stanton-5e3.workers.dev` | Live since 7 Dec; this commit published 11 Dec (version `fd4828d5-…`)                                        |
| Reading site, public  | Worker `sagas-app`, `app.sagasproject.org`                                                          | Not deployed: its workflows went upstream with release 2, and the first deploy follows its merge (P12, #106) |
| Database warmer       | Worker `sagas-db-warmer`                                                                            | Running since 21 Nov                                                                                         |
| Hosted database       | Supabase project `sagas-project`, through Hyperdrive `sagas-supabase`                               | Holds the fixtures; the preview's 25 data responses match this commit's                                      |
| Release 2             | [Civum/sagas#15](https://github.com/Civum/sagas/pull/15), commit `d371177`                          | Open; its six folders and three workflows are identical to this commit (below)                               |

**What release 2 carries.** The six folders (`apps/web`, `apps/landing`,
`apps/ui-api`, `apps/db-warmer`, `packages/read-model`, `packages/terms`)
exactly as at this commit, and, named in its description, the files outside
them: `.github/workflows/deploy-app.yml`, `deploy-landing.yml` and
`db-warmer.yml`, `.github/deploy-app/snapshot.mjs`, the two export lines in
`apps/capture-web/src/index.ts`, and `pnpm-lock.yaml`. It deletes
`apps/web/docs/Sagas-Experience-SRS-draft.md`, which release 1 added. It
leaves out the P4 test Worker's workflow and checker and `course-docs/`. Its
lockfile differs from this commit's only in `tooling/eslint`'s Next.js plugin,
which is outside the layer's folders (see Known Limitations). Checked on
11 December by comparing `d371177` with `655e66c`.

### Software contents

| Part                  | What it is                                                                                                                                                                                          |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `apps/web`            | The reading site, Next.js 16 on Workers through OpenNext: `/`, `/sites/[slug]`, `/contribute` (preview only), `/terms`, `/dev` (preview only), `/api/sites`, `/api/sites/[slug]`, the mounted mocks |
| `apps/landing`        | The landing page, static HTML                                                                                                                                                                       |
| `apps/ui-api`         | The local database (Docker, Postgres with PostGIS) and the read model's table                                                                                                                       |
| `apps/db-warmer`      | The scheduled warmer                                                                                                                                                                                |
| `packages/read-model` | Every read of the layer's data, and the public place data (names, neighbourhood, a position inside it)                                                                                              |
| `packages/terms`      | The contributor terms renderer                                                                                                                                                                      |
| Workflows             | `ci.yml`, `deploy-landing.yml`, `deploy-app.yml`, `db-warmer.yml`, `p4-test-worker.yml` (temporary), `upstream-contract-watch.yml`                                                                  |

### Completed artifacts

The course documents, all in [`course-docs/`](../README.md) on the fork, as of this release:

| Artifact                                            | Document                                                                                                                                             | Version |
| --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| Requirements Elicitation Data                       | [ELICITATION.md](../ELICITATION.md)                                                                                                                  | 0.5     |
| Software Requirements Specification                 | [SRS](../Sagas-Experience-SRS-draft.md)                                                                                                              | 0.5     |
| Software Design Description                         | [SDD.md](../SDD.md)                                                                                                                                  | 0.7     |
| Master Test Plan                                    | [MASTER-TEST-PLAN.md](../MASTER-TEST-PLAN.md)                                                                                                        | 0.9     |
| Unit, Integration, System and Acceptance Test Plans | [Unit](../UNIT-TEST-PLAN.md), [Integration](../INTEGRATION-TEST-PLAN.md), [System](../SYSTEM-TEST-PLAN.md), [Acceptance](../ACCEPTANCE-TEST-PLAN.md) | 0.9     |
| Traceability Record                                 | [TRACEABILITY.md](../TRACEABILITY.md)                                                                                                                | 0.9     |
| Installation Guide                                  | [INSTALLATION-GUIDE.md](../INSTALLATION-GUIDE.md)                                                                                                    | 0.5     |
| User Manual                                         | [USER-MANUAL.md](../USER-MANUAL.md)                                                                                                                  | 0.6     |
| Developer Guide                                     | [DEVELOPER-GUIDE.md](../DEVELOPER-GUIDE.md)                                                                                                          | 0.6     |
| Version Description Documents                       | This document, the final one; VDDs 1.0 to 4.0                                                                                                        | —       |
| Release Notes                                       | [REL-5.0](../RELEASE-NOTES-5.0.md)                                                                                                                   | 1.0     |
| Tailoring Record                                    | [TAILORING.md](../TAILORING.md)                                                                                                                      | 0.9     |

The team's documents for the sponsor, which go upstream with the app:
decisions [0001](../../apps/web/docs/decisions/0001-landing-page-as-static-html.md)
to [0004](../../apps/web/docs/decisions/0004-address-search.md); the
[P2](../../apps/web/docs/proposals/P2-hosting-and-domain-proposal.md) and
[P4](../../apps/web/docs/proposals/P4-full-app-hosting-proposal.md) proposals;
the design records De7 to De13 and `LANDING-PAGE-COPY.md` in `apps/web`;
`apps/web/NARRATIVE-GRAPH-READING.md`; the deploy sections of
`apps/web/README.md`; `apps/web/CHANGELOG.md`; and `AGENTS.md` at contract
2.9.0.

New or updated in this version:

| Artifact                  | Where                                                                                                                                                                                                     |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The course documents      | [`course-docs/`](../README.md): Elicitation, SRS, SDD, STP, SIP, USR, SDG and the VDDs, as merged in #88 (fork only); since moved onto the playbook's templates, as listed above                          |
| `apps/web/BACKLOG.md`     | Finished stories marked Done with their pull requests; owner names added (#110)                                                                                                                           |
| `apps/web/README.md`      | The `/contribute` setting (#114)                                                                                                                                                                          |
| `apps/web/docs/README.md` | No longer lists the SRS draft, which moved to `course-docs/` (#88)                                                                                                                                        |
| Tests                     | `contribute/[[...path]]/page.setting.test.tsx` (new, 4), `layout.test.tsx` (1 → 5), `scopeStyles.test.ts` (2 → 3); [Unit](../UNIT-TEST-PLAN.md) and [Integration](../INTEGRATION-TEST-PLAN.md) Test Plans |

### Inherited artifacts

| Artifact                                  | From                                                                                                                                                                                                                     |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `packages/contracts`, `packages/fixtures` | Upstream, synced to contract 2.9.0; shared with the other two layers and not changed in the fork                                                                                                                         |
| `packages/mock-apis`, `packages/brand`    | Upstream; used as they are                                                                                                                                                                                               |
| The sponsor's documents                   | `docs/` at the root, and the statement of work, backlog and page model in `apps/web`                                                                                                                                     |
| The scaffold                              | Upstream baseline `e8e6789` (contract 2.1.0), from which the fork started                                                                                                                                                |
| The content layer's second release        | Civum/sagas#13, in `apps/capture-api` and `apps/capture-web` (#111): audio recording, a profile page, search filters and site types, records on a place's page, three capture-api migrations; their screens use Tailwind |
| `docs/DESIGN-QUESTIONS.md`                | Upstream `54ecd34` (#113): a reported record leaves the public page until someone reviews the report                                                                                                                     |

### Settings

As in [4.0](./VDD-4.0.md#settings), plus:

| Setting            | Where                                             | Value at this version                                                                                   |
| ------------------ | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `SAGAS_CONTRIBUTE` | `wrangler.preview.jsonc`, `wrangler.public.jsonc` | New: `on` for the preview, `off` for the public site; unset, off in a production build and on elsewhere |

In `Civum/sagas`, the secrets are in place and the three repository variables
(`APP_DEPLOY_ENABLED`, `LANDING_DEPLOY_ENABLED`, `APP_DOMAIN_ATTACHED`) are
not set yet (#106).

### Installing this version

```bash
git checkout 655e66c11cb9088e18a5c3530759d0b886be7361    # or: git checkout course-v5.0
pnpm install
```

Then [Installation Guide §3](../INSTALLATION-GUIDE.md#3-installation-procedure); add your Mapbox token to see
the map. The preview and the public site: [Installation Guide §4.5](../INSTALLATION-GUIDE.md#45-the-full-app).

## Changes and Traceability

### The semester, by course version

| Version             | Cut                | Commit    | Contract | Pull requests merged | What it brought                                                                                                 |
| ------------------- | ------------------ | --------- | -------- | -------------------: | --------------------------------------------------------------------------------------------------------------- |
| [1.0](./VDD-1.0.md) | 1 Nov              | `3e40453` | 2.4.0    |                   27 | The landing page live; the first narrative page; the read model on Postgres                                     |
| [2.0](./VDD-2.0.md) | 15 Nov             | `a2ed920` | 2.7.0    |                   15 | Phrases open their claims; a seed for any database; hosting decided; Next.js 16                                 |
| [3.0](./VDD-3.0.md) | 29 Nov             | `882ccaa` | 2.7.2    |                   12 | The map and search; the app on Cloudflare for the first time; the warmer; the terms page                        |
| [4.0](./VDD-4.0.md) | 10 Dec (early)     | `05e6603` | 2.9.0    |                   20 | Release 1 upstream; the preview online; a page for each place; neighbourhoods; the freight depot; `/contribute` |
| 5.0 (this document) | 11 Dec (release 2) | `655e66c` | 2.9.0    |                    6 | Release 2 sent; the course documents; `/contribute`'s own setting                                               |

80 pull requests in all. Each VDD lists them, with who wrote and who
approved each one. Who delivered which stories, version by version, is in
[SRS §6.1](../Sagas-Experience-SRS-draft.md#61-versions-and-feature-allocation).

### Completed Issues

| Issue | Story                                                                                | Closed |
| ----- | ------------------------------------------------------------------------------------ | ------ |
| #4    | P1 · Run existing CI checks on every PR                                              | 13 Oct |
| #5    | P2 · Compare hosting and domain options                                              | 13 Oct |
| #6    | P3 · Build and deploy the static landing app                                         | 19 Oct |
| #27   | N1                                                                                   | 23 Oct |
| #48   | N2 and N3 · Phrases open their claims, step through t0–t3                            | 4 Nov  |
| #61   | Move the fork to Next.js 16, before P7                                               | 13 Nov |
| #44   | Da2                                                                                  | 19 Nov |
| #73   | P8 · Keep the hosted database awake                                                  | 21 Nov |
| #79   | Da12 · Mount the shared mocks                                                        | 30 Nov |
| #60   | N4–N5 · Where a record came from; how a narrative page reads the graph               | 1 Dec  |
| #87   | R1 · Our first release                                                               | 2 Dec  |
| #92   | P7 · Publish the full app, and decide on staging                                     | 7 Dec  |
| #35   | P6 · An address for the full app                                                     | 7 Dec  |
| #91   | N6–N9 · The freight depot as a page, translations, partial transcripts, link records | 9 Dec  |
| #103  | P9 · Bring the contributing screens into the site                                    | 9 Dec  |
| #34   | P4 · Host the full app, free, and not on Vercel                                      | 10 Dec |

Also closed: the upstream contract watch's issues for each new contract
version, #2, #21, #32, #46, #52, #65, #77, #84 and #98. Still open: #11
(questions for the sponsor), #26 (Da1's note), #30 (B1), #43 (Da8), #67 (B2
and M3 review), #75 (De13) and #106 (P12).

None of them closed in this version's own window, after 4.0's cut.

### Changes since 4.0

#### Stories

| PR   | Merged | By  | Approved by | Story                                   | Change                                                                                                                                                                                                                            |
| ---- | ------ | --- | ----------- | --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| #112 | 11 Dec | Ema | Michael     | P9                                      | `/contribute` keeps the content layer's styles after their move to Tailwind: the site's config also scans their files, which brings back the 128 of their 273 rules it had dropped; a test checks their component classes survive |
| #114 | 11 Dec | Ema | Michael     | P9 (the sponsor's request, #11, 11 Dec) | `/contribute` and a "Contribute" footer link follow `SAGAS_CONTRIBUTE`: on for the preview, off for the public site until the sponsor has reread the contributor terms; separate from `/dev`'s setting                            |

#### Operational milestones

| Date   | By  | Story                    | Milestone                                                                                      | Evidence                |
| ------ | --- | ------------------------ | ---------------------------------------------------------------------------------------------- | ----------------------- |
| 11 Dec | Ema | R1 (second release), P12 | Release 2 sent upstream from the fork's `release-2` branch (`d371177`), built from this commit | [#106, 11 Dec][c106rel] |

#### Platform, documents and upstream syncs

**Platform and documents:** the course documents in the fork-only
`course-docs/`, with the SRS draft removed from `apps/web/docs` (#88, merged
11 Dec, approved by Michael); finished stories marked Done in the backlog,
owner names added and a changelog line for `test.sagasproject.org` (#110,
documents only, approved by Michael).

**Upstream syncs** (each approved by Michael, contract still 2.9.0): #111
brought upstream `main` through `80b1e7a`: the content layer's second release
(Civum/sagas#13), the sponsor's place-pin changes in the content layer, and
one postcss version in the lockfile; no conflicts. #113 brought `54ecd34`, one
change to `docs/DESIGN-QUESTIONS.md`. The sponsor cleared the sync and release
2 on #106, then asked on #11 for the second sync before release 2.

#### Visible changes

From `apps/web/CHANGELOG.md`, 11 Dec: on the preview, the footer links to the
contributing screens at `/contribute`, and the public site leaves them off
(#114). #110 also added the missing 7 Dec line: the preview answers at
`test.sagasproject.org` (P6, #35).

### Decisions

| Decision                                                                                                   | Authority                     | Record                                                                    |
| ---------------------------------------------------------------------------------------------------------- | ----------------------------- | ------------------------------------------------------------------------- |
| The landing page is static HTML                                                                            | The team                      | [0001](../../apps/web/docs/decisions/0001-landing-page-as-static-html.md) |
| The landing page on Cloudflare Workers Free, on the sponsor's account (P2)                                 | The sponsor, 9 Oct            | #8                                                                        |
| The full app opens on the map and its list                                                                 | Proposed; team review pending | [0002](../../apps/web/docs/decisions/0002-full-app-home.md)               |
| Move to Next.js 16 this semester                                                                           | The sponsor, 6 Nov            | [0003](../../apps/web/docs/decisions/0003-move-to-nextjs-16.md)           |
| Cloudflare for every layer, starting on Workers Free (P4)                                                  | The sponsor, 8 Nov            | #42; #11                                                                  |
| Address search only moves the map; search by a place's names only                                          | The sponsor, 20 Nov           | [0004](../../apps/web/docs/decisions/0004-address-search.md); #67         |
| The fork publishes `test.sagasproject.org`; the public app deploys from upstream to `app.sagasproject.org` | The sponsor, 22–23 Nov        | #76                                                                       |
| Public names for the Hays places                                                                           | The sponsor, 4 Dec            | #11                                                                       |
| A reported record stays off the public page until reviewed                                                 | The sponsor, 11 Dec           | #11; `docs/DESIGN-QUESTIONS.md`                                           |
| `/contribute` behind a setting of its own, off on the public site                                          | The sponsor, 11 Dec           | #11; #114                                                                 |

### Customer approvals

The sponsor's decisions on the delivered work across the semester, with his
own words linked, are in the [Acceptance Test Plan](../ACCEPTANCE-TEST-PLAN.md).
Those in this version's window:

| Date   | What the sponsor decided or approved                                                                                                                                                           | Record                               |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| 11 Dec | Sync and open release 2, now that the content layer's release has merged; both deploy switches go on together after Ema tags him, and `APP_DOMAIN_ATTACHED` only after the address is attached | [#106][c106clear]; [#106][c106order] |
| 11 Dec | Answers to the two N6 questions (a reported record, an upload still processing); neither needed in release 2                                                                                   | [#11][c11n6]                         |
| 11 Dec | Asked for a link to `/contribute` on the preview only; then approved a setting of its own, `SAGAS_CONTRIBUTE`, for release 2                                                                   | [#11][c11link]; [#11][c11ok]         |
| 11 Dec | His last upstream change before release 2 (`54ecd34`), with a request to sync first                                                                                                            | [#11][c11last]                       |

## Engineering Evidence

| Evidence                            | Link                                                                                                       | What it demonstrates                                                                                                                                                        |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Evidence index                      | [Traceability record](../TRACEABILITY.md); [test summary](../MASTER-TEST-PLAN.md#test-summary-at-50)       | Each of the 95 requirements with its tests and disposition: Verified 32 · Partly verified 29 · Fails 0 · Awaiting evidence 8 · Planned 10 · Not delivered 15 · Superseded 1 |
| CI at the commit                    | [Run 48922774238][ci]                                                                                      | Fixture drift, typecheck, lint, the sponsor's acceptance tests and the team's automated tests passed on `655e66c`                                                           |
| Preview deploy at the commit        | [Run 48922915873][deploy-app]                                                                              | HTTP 200 and `noindex` on both addresses; `/`, `/terms`, `/api/sites`, `/dev` and `/contribute` 200; all 25 data responses match the fixtures                               |
| Landing deploy at the commit        | [Run 48922915879][deploy-landing]                                                                          | The approved landing page published from this commit                                                                                                                        |
| Release 2's contents                | [Civum/sagas#15](https://github.com/Civum/sagas/pull/15); [What release 2 carries](#working-software)      | The six folders and the three workflows are identical to this commit, compared on 11 Dec                                                                                    |
| Privacy in the browser (TC-MAP-09)  | [Comment on #88][tcmap09], 11 Dec                                                                          | No address, coordinates or record location in eight answers and a browser capture. It ran on 4.0's code; no file it covers changed in 5.0                                   |
| Hosting on Workers Free (TC-NFR-01) | [#34](https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/34)                          | CPU per route, three runs; no request cut off in run 3                                                                                                                      |
| Acceptance                          | [Acceptance Test Plan](../ACCEPTANCE-TEST-PLAN.md#results-and-anomalies)                                   | Eight items accepted by the sponsor in writing or by his merge; one decided; one with changes requested and delivered; two pending or planned; two not run or not approved  |
| Reviews                             | Each VDD's Stories table                                                                                   | Every pull request was approved by a teammate before it merged, except four early ones (#1, #3, #9, #10) with no recorded approval                                          |
| Unresolved findings                 | [Findings and Disposition](#findings-and-disposition); [anomalies](../MASTER-TEST-PLAN.md#test-management) | What is known to be wrong at this release                                                                                                                                   |
| Other manual test cases             | Not run as a set for this version                                                                          | Nothing: the version was cut the day before the documents are due                                                                                                           |

## Known Limitations

- **Release 2 is open, not merged.** Until the sponsor merges it, upstream
  keeps release 1's code, with D-01 and D-02.
- **The public site is not deployed.** After release 2 merges, the deploy runs
  in `Civum/sagas` are dry runs. The sponsor turns both deploy switches on
  together when Ema tags him, once the fork's landing switch is off (only one
  repository may publish the landing page), and sets `APP_DOMAIN_ATTACHED`
  only after `app.sagasproject.org` is attached (#106).
- **`/contribute` is off on the public site** until the sponsor has reread the
  contributor terms.
- **Audio at `/contribute` does not work on the preview.** The capture mock,
  from upstream, has no `/records/audio` routes, and their player links to
  `/api/records/audio/<id>/file` on the site, which the site's fetch
  rerouting cannot redirect (#111). Whether their map now shows pins against
  the mock was not checked after #111.
- **The ESLint and `.gitignore` follow-up.** Release 2's lockfile keeps
  upstream's entry for `tooling/eslint`. The follow-up, which ignores the
  Cloudflare build and local Wrangler secrets and moves ESLint's Next.js
  plugin to 16, is on the branch `upstream-gitignore-eslint` and goes upstream
  after release 2 merges (#106).
- **The test Worker's files.** Two of them go upstream inside `apps/web`
  (`wrangler.test-worker.jsonc` and `/api/test-worker/connection` with its
  test); its workflow and checker stay on the fork. The clean-up pull request
  has not been made.
- **Passovers are not saved:** Da8 is open (#96) and Da10 is a stretch goal.
- **Checks without a recorded result:** the phone and screen-reader checks for
  M5, M6 and B2 (#90, #101); the N8 keyboard check (#105); most system cases
  (see the [System Test Plan](../SYSTEM-TEST-PLAN.md)); the usability session
  (De8).
- **Hand-off notes** (H1, `apps/web/HANDOFF.md`) are not written at this
  commit.
- **Fixture data only.** No real place, person or record has been loaded.
- **The other layers through their mocks.** Their real APIs are not running
  for the site to call.
- **Stories not finished.** Stories taken and not finished, and stories
  nobody took, are listed in
  [SRS §6.1](../Sagas-Experience-SRS-draft.md#61-versions-and-feature-allocation).

## Findings and Disposition

| ID       | Finding                                                                                                                                                                                                                | Owner                   | Impact                                                                                                      | Rationale                                                                                | Authority                                   | Disposition                                                                                      | Target resolution                                 |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- | ----------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------- |
| G17      | Contributors' words that match an address field are masked, as on Gaskell's page ("9th and Bannock")                                                                                                                   | Sponsor                 | A contributor's own words can be hidden on the page                                                         | The code masks the address string in every text value (`maskAddressInValue`)             | Sponsor's question, SRS G17, Elicitation Q9 | Open question                                                                                    | The sponsor's answer                              |
| K-02     | C2's placeholder ("TODO: 1 contested detail(s), …") shows as text under the freight depot's three claims with a disputed detail; `SourcePanel` shows raw source types and no date; `VersionTimeline` is an unused stub | None (C2, C3 not taken) | A reader sees placeholder text and internal values; release 2 carries it                                    | The stories were not taken; release 2 went without hiding it                             | Backlog C2, C3; Michael's review of #88     | Known; recorded here and in [Master Test Plan anomalies](../MASTER-TEST-PLAN.md#test-management) | Not set                                           |
| K-03     | Map icons are chosen by place, not by the site's `type`                                                                                                                                                                | Sam (M3)                | Any place other than the three named in the code gets the generic icon                                      | `type` arrived with contract 2.9.0 on 7 Dec                                              | Contract 2.9.0 (#99's follow-ups)           | Known                                                                                            | Not set                                           |
| K-04     | The freight depot page shows neither a reported record nor an upload still processing                                                                                                                                  | —                       | The freight depot's fixtures have an open report and an upload still processing, and the page shows neither | The sponsor answered how to show them, and said neither needs to be in release 2         | Sponsor, [#11, 11 Dec][c11n6]               | Answered; not built                                                                              | Not set                                           |
| K-05     | Audio at `/contribute` cannot be saved or played on the preview                                                                                                                                                        | —                       | The content layer cannot demonstrate audio on the site                                                      | The capture mock has no audio routes, and the player's link bypasses the fetch rerouting | #111                                        | Known                                                                                            | Not set                                           |
| CPU      | Workers Free CPU as measured for 4.0 (#34, 10 Dec); not measured again for 5.0                                                                                                                                         | Ema                     | Requests over 10 ms can be cut off                                                                          | The measured pages changed only by the footer's link to `/contribute`                    | Sponsor, #11 (25–27 Nov)                    | Accepted at 4.0; P4 closed                                                                       | Not set                                           |
| Warmer   | The warmer's two recorded runs used 11 and 8 ms against 10 ms                                                                                                                                                          | Ema                     | A run could be cut off                                                                                      | Both runs finished                                                                       | #73                                         | Known                                                                                            | Not set                                           |
| Token    | The preview's Mapbox token has no URL restrictions                                                                                                                                                                     | Ema                     | Anyone who copies it can spend its requests                                                                 | Mapbox asked for a payment method to make a restricted one                               | Ema's note on #11, 7 Dec                    | Known; kept for the preview                                                                      | The sponsor's own token for the public site (P12) |
| Da1 note | Da1's data-model note (events versus snapshots, where weight lives) was not written                                                                                                                                    | Zane                    | Readers of the read model have no written account of its shape                                              | Da1 merged without it (#20); the note is tracked on #26                                  | Backlog story Da1                           | Open                                                                                             | Not set (#26)                                     |

Closed during the semester:

| ID   | Finding                                                               | Closed                | Evidence                                |
| ---- | --------------------------------------------------------------------- | --------------------- | --------------------------------------- |
| D-01 | Search matched and the list showed a place's address                  | 4.0 (#89, #90)        | TC-MAP-04 passed on `1f66813`, 3 Dec    |
| D-02 | Full place records, with address and coordinates, reached the browser | 4.0 (#90, #101, #105) | TC-MAP-09 passed on the preview, 11 Dec |
| K-01 | Pins and list entries linked to a page that did not exist             | 4.0 (#89)             | TC-MAP-07 passed, 3 Dec                 |

## Review and Approval

| Item                                                         | Reviewer                        | Decision         | Evidence                                                 | Date               |
| ------------------------------------------------------------ | ------------------------------- | ---------------- | -------------------------------------------------------- | ------------------ |
| Code in this release                                         | A teammate on each pull request | Approved         | Each VDD's Stories table                                 | 9 Oct–11 Dec 2026  |
| Delivered work                                               | Stanton Dobson (sponsor)        | Accepted in part | [Acceptance Test Plan](../ACCEPTANCE-TEST-PLAN.md)       | 19 Oct–11 Dec 2026 |
| Release 1                                                    | Stanton Dobson                  | Merged           | `97cc359`                                                | 6 Dec 2026         |
| Release 2                                                    | Stanton Dobson                  | Pending          | [Civum/sagas#15](https://github.com/Civum/sagas/pull/15) | —                  |
| The course documents' content                                | Michael Lingard (product owner) | Approved         | Review of #88                                            | 11 Dec 2026        |
| This document, and the documents on the playbook's templates | A teammate                      | Pending          | The pull request that adds them                          | —                  |

## Change record

| Version | Date       | Change                                                                                                                                                                                                                            |
| ------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0.1.0   | 2026-12-11 | Stub: 5.0 to be written when the semester ends                                                                                                                                                                                    |
| 1.0.0   | 2026-12-11 | Cut at `655e66c`, the commit release 2 is built from; written on the course VDD template                                                                                                                                          |
| 1.1.0   | 2026-12-11 | Made the final, cumulative VDD for the semester: every completed issue, artifact, decision and finding, with the changes since 4.0 in their own subsection. It is the course's final delivery, which the assignment numbers 1.7.0 |

[c106clear]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/106#issuecomment-7639746107
[c106order]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/106#issuecomment-7640151635
[c106rel]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/106#issuecomment-7643695582
[c11last]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-7641570257
[c11link]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-7641224032
[c11n6]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-7640415116
[c11ok]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-7641998716
[ci]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/actions/runs/48922774238
[deploy-app]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/actions/runs/48922915873
[deploy-landing]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/actions/runs/48922915879
[tcmap09]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/pull/88#issuecomment-7627197833
