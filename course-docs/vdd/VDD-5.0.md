---
title: Version Description Document — Sagas experience layer 5.0
version: 1.0.0
status: In review
authors:
  - Ema Guillen (Platform), BYU–Idaho Experience team
last_updated: 2026-12-11
---

# Version Description Document

## Version Information

- Release version: 5.0
- Release owner/product: Student project. The Sagas experience layer, built by the BYU–Idaho CSE 397 Experience team for Civum (sponsor Stanton Dobson), in the fork `byui-cse397/2026.3FallCSE397PCP_sagasCustomer`
- Student-project version: Course version 5.0, the last; course week 13, cut the night release 2 was sent
- Playbook baseline: Course VDD template 0.2.0 (2026-09-02)
- Codename: None
- Status: Released on the fork; release 2 open upstream, waiting for the sponsor's review
- Theme or artifact focus: Release 2 to `Civum/sagas`; the course documents; `/contribute` with a setting of its own; the content layer's second release synced
- Cut: Friday 11 December 2026, 20:02 Mountain time
- Commit: `655e66c11cb9088e18a5c3530759d0b886be7361` (11 Dec 2026, "Give /contribute a setting of its own, with a footer link (#114)")
- Previous version: [4.0](./VDD-4.0.md), `05e6603` (cut early, 10 December)
- Contract: 2.9.0
- Upstream release: Release 2 ([Civum/sagas#15](https://github.com/Civum/sagas/pull/15)), commit `d371177` on the fork's `release-2` branch, sent the same evening

## Purpose

The last course version, and the code release 2 carries. Release 2 brings
upstream everything 4.0 described: the fixes for D-01 and D-02, a page for
each place, the neighbourhoods, the freight depot, `/contribute`, and the
deploy workflows that let the sponsor publish the landing page and the app
from `Civum/sagas` (P12). On the fork, this version adds the course documents
in `course-docs/`, brings in the content layer's second release, keeps their
screens styled at `/contribute`, and puts `/contribute` behind a setting of
its own, on for the preview and off for the public site.

It matters because it is what the sponsor and the next team inherit: one
commit that the preview serves, that release 2 copies, and that these
documents describe.

**Why it was cut here.** 5.0 was planned for the end of the semester,
Wednesday 16 December. Release 2 went upstream on Friday 11 December, built
from `655e66c`, so 5.0 is cut at that commit: the code the sponsor receives
and the baseline of the course documents, which are due Saturday 12 December.
The course versions end here. Anything merged on the fork's `main` after
`655e66c` is outside them; the fork's history and `apps/web/CHANGELOG.md`
record it.

## Included Software and Artifacts

### Working software

| Item                  | Where                                                                                                                                                                                                                |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Source                | The fork at the commit above                                                                                                                                                                                         |
| Release 2             | [Civum/sagas#15](https://github.com/Civum/sagas/pull/15): one commit, `d371177`, on upstream `main` at `54ecd34`; contents below                                                                                     |
| Full app, preview     | Worker `sagas-app-preview` at `sagas-app-preview.stanton-5e3.workers.dev` and `test.sagasproject.org`; this commit published 11 Dec (version `fd4828d5-…`)                                                           |
| Landing page, live    | `sagasproject.org`, published from this commit                                                                                                                                                                       |
| Database warmer, live | Worker `sagas-db-warmer`, as in 3.0                                                                                                                                                                                  |
| Hosted database       | Holds this commit's fixtures: no fixture changed in 5.0 (#111, #113), and the preview's 25 data responses match them                                                                                                 |
| `apps/web`            | As in 4.0, plus: `/contribute` answers only where `SAGAS_CONTRIBUTE` is on, and the footer links to it under the same setting (`src/lib/contribute-setting.ts`); the Tailwind config also scans `../capture-web/src` |
| Workflows             | As in 4.0; "Deploy app" gives the build `SAGAS_CONTRIBUTE` from the Wrangler file and checks that `/contribute` answers 200 or 404 as the file says                                                                  |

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

### Newly completed or updated artifacts

| Artifact                  | Where                                                                                                                                                    |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The course documents      | [`course-docs/`](../README.md): Elicitation, SRS, SDD, STP, SIP, USR, SDG and these VDDs; on the fork only (#88)                                         |
| `apps/web/BACKLOG.md`     | Finished stories marked Done with their pull requests; owner names added (#110)                                                                          |
| `apps/web/README.md`      | The `/contribute` setting (#114)                                                                                                                         |
| `apps/web/docs/README.md` | No longer lists the SRS draft, which moved to `course-docs/` (#88)                                                                                       |
| Tests                     | `contribute/[[...path]]/page.setting.test.tsx` (new, 4), `layout.test.tsx` (1 → 5), `scopeStyles.test.ts` (2 → 3); [STP §5](../STP.md#5-automated-tests) |

### Inherited artifacts

| Artifact                                                        | From                                                                                                                                                                                                                     |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| The content layer's second release                              | Civum/sagas#13, in `apps/capture-api` and `apps/capture-web` (#111): audio recording, a profile page, search filters and site types, records on a place's page, three capture-api migrations; their screens use Tailwind |
| `docs/DESIGN-QUESTIONS.md`                                      | Upstream `54ecd34` (#113): a reported record leaves the public page until someone reviews the report                                                                                                                     |
| `packages/contracts`, `packages/fixtures`, `packages/mock-apis` | Unchanged since 4.0: contract 2.9.0                                                                                                                                                                                      |
| Everything listed in 4.0                                        | [VDD 4.0](./VDD-4.0.md#included-software-and-artifacts)                                                                                                                                                                  |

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
git checkout 655e66c11cb9088e18a5c3530759d0b886be7361
pnpm install
```

Then [SIP §3](../SIP.md#3-a-developers-machine); add your Mapbox token to see
the map. The preview and the public site: [SIP §8](../SIP.md#8-the-full-app).

## Changes and Traceability

### Issues closed

None. Open at the cut: #106 (P12, the first deploy from upstream), #43 (Da8),
#26 (Da1's note), #30 (B1), #67 (B2 and M3 review), #75 (De13) and #11.

### Stories

| PR   | Merged | By  | Approved by | Story                                   | Change                                                                                                                                                                                                                            |
| ---- | ------ | --- | ----------- | --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| #112 | 11 Dec | Ema | Michael     | P9                                      | `/contribute` keeps the content layer's styles after their move to Tailwind: the site's config also scans their files, which brings back the 128 of their 273 rules it had dropped; a test checks their component classes survive |
| #114 | 11 Dec | Ema | Michael     | P9 (the sponsor's request, #11, 11 Dec) | `/contribute` and a "Contribute" footer link follow `SAGAS_CONTRIBUTE`: on for the preview, off for the public site until the sponsor has reread the contributor terms; separate from `/dev`'s setting                            |

### Operational milestones

| Date   | By  | Story                    | Milestone                                                                                      | Evidence                |
| ------ | --- | ------------------------ | ---------------------------------------------------------------------------------------------- | ----------------------- |
| 11 Dec | Ema | R1 (second release), P12 | Release 2 sent upstream from the fork's `release-2` branch (`d371177`), built from this commit | [#106, 11 Dec][c106rel] |

### Platform, documents and upstream syncs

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

### Decisions

- `/contribute` has a setting of its own, `SAGAS_CONTRIBUTE`, so opening it on
  the public site later is one line and never opens `/dev` (sponsor, #11,
  11 Dec; #114).
- A reported record stays off the public place page until someone reviews the
  report; it is not deleted. An upload still processing stays on the page,
  shown as being prepared, not as an error. Neither needs to be in release 2
  (sponsor, #11, 11 Dec; `docs/DESIGN-QUESTIONS.md` through #113).
- The course documents stay on the fork, in `course-docs/`, and release 2
  removes the SRS draft from `apps/web/docs` upstream (#88).

### Customer approvals

| Date   | What the sponsor decided or approved                                                                                                                                                           | Record                               |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| 11 Dec | Sync and open release 2, now that the content layer's release has merged; both deploy switches go on together after Ema tags him, and `APP_DOMAIN_ATTACHED` only after the address is attached | [#106][c106clear]; [#106][c106order] |
| 11 Dec | Answers to the two N6 questions (a reported record, an upload still processing); neither needed in release 2                                                                                   | [#11][c11n6]                         |
| 11 Dec | Asked for a link to `/contribute` on the preview only; then approved a setting of its own, `SAGAS_CONTRIBUTE`, for release 2                                                                   | [#11][c11link]; [#11][c11ok]         |
| 11 Dec | His last upstream change before release 2 (`54ecd34`), with a request to sync first                                                                                                            | [#11][c11last]                       |

### Visible changes

From `apps/web/CHANGELOG.md`, 11 Dec: on the preview, the footer links to the
contributing screens at `/contribute`, and the public site leaves them off
(#114). #110 also added the missing 7 Dec line: the preview answers at
`test.sagasproject.org` (P6, #35).

## Engineering Evidence

| Evidence                              | Link                                                                                                     | What it demonstrates                                                                                                                                                                                 |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Evidence index                        | [STP §7](../STP.md#7-requirements-coverage), [STP §9](../STP.md#9-test-status-at-the-baseline)           | Each requirement's disposition and evidence at this version                                                                                                                                          |
| CI at the commit                      | [Run 48922774238][ci]                                                                                    | Fixture drift, typecheck, lint, acceptance and tests passed on `655e66c`, 11 Dec 20:04                                                                                                               |
| Landing deploy at the commit          | [Run 48922915879][deploy-landing]                                                                        | The landing page was published again from this commit                                                                                                                                                |
| Preview deploy at the commit          | [Run 48922915873][deploy-app]                                                                            | Passed: HTTP 200 and `noindex` on both addresses; `/`, `/terms`, `/api/sites`, `/dev` and `/contribute` 200; `/api/test-worker/connection` 404; all 25 data responses match the fixtures (TC-PLT-10) |
| Release 2's contents                  | [Civum/sagas#15](https://github.com/Civum/sagas/pull/15), `d371177`                                      | The six folders and the three workflows are identical to this commit; see [What release 2 carries](#working-software)                                                                                |
| Place data in the browser (TC-MAP-09) | [Comment on #88][tcmap09], 11 Dec                                                                        | Passed on 4.0's code. No file it covers changed in 5.0: `packages/read-model`, the APIs, the place pages and the map are the same as at `05e6603`                                                    |
| Reviews                               | [Stories](#stories) and [platform, documents and upstream syncs](#platform-documents-and-upstream-syncs) | Michael Lingard approved all six pull requests before they merged                                                                                                                                    |
| Customer approvals                    | [Customer approvals](#customer-approvals)                                                                | The sponsor's written decisions in this version                                                                                                                                                      |
| Other STP manual cases                | Not run as a set for this version                                                                        | Nothing: the version was cut the day before the documents are due                                                                                                                                    |
| Unresolved findings                   | [Findings and Disposition](#findings-and-disposition)                                                    | What was known to be wrong at the cut                                                                                                                                                                |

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
  M5, M6 and B2 (#90, #101), and the N8 keyboard check (#105).
- **Hand-off notes** (H1, `apps/web/HANDOFF.md`) are not written at this
  commit.

## Findings and Disposition

| ID       | Finding                                                                                                                                                                                                                | Owner                   | Impact                                                                                                      | Rationale                                                                                | Authority                                   | Disposition                                                                | Target resolution                                 |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- | ----------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------- |
| G17      | Contributors' words that match an address field are masked, as on Gaskell's page ("9th and Bannock")                                                                                                                   | Sponsor                 | A contributor's own words can be hidden on the page                                                         | The code masks the address string in every text value (`maskAddressInValue`)             | Sponsor's question, SRS G17, Elicitation Q9 | Open question                                                              | The sponsor's answer                              |
| K-02     | C2's placeholder ("TODO: 1 contested detail(s), …") shows as text under the freight depot's three claims with a disputed detail; `SourcePanel` shows raw source types and no date; `VersionTimeline` is an unused stub | None (C2, C3 not taken) | A reader sees placeholder text and internal values; release 2 carries it                                    | The stories were not taken; release 2 went without hiding it                             | Backlog C2, C3; Michael's review of #88     | Known; recorded here and in [STP §8](../STP.md#8-defects-and-known-issues) | Not set                                           |
| K-03     | Map icons are chosen by place, not by the site's `type`                                                                                                                                                                | Sam (M3)                | Any place other than the three named in the code gets the generic icon                                      | `type` arrived with contract 2.9.0 on 7 Dec                                              | Contract 2.9.0 (#99's follow-ups)           | Known                                                                      | Not set                                           |
| K-04     | The freight depot page shows neither a reported record nor an upload still processing                                                                                                                                  | —                       | The freight depot's fixtures have an open report and an upload still processing, and the page shows neither | The sponsor answered how to show them, and said neither needs to be in release 2         | Sponsor, [#11, 11 Dec][c11n6]               | Answered; not built                                                        | Not set                                           |
| K-05     | Audio at `/contribute` cannot be saved or played on the preview                                                                                                                                                        | —                       | The content layer cannot demonstrate audio on the site                                                      | The capture mock has no audio routes, and the player's link bypasses the fetch rerouting | #111                                        | Known                                                                      | Not set                                           |
| CPU      | Workers Free CPU as measured for 4.0 (#34, 10 Dec); not measured again for 5.0                                                                                                                                         | Ema                     | Requests over 10 ms can be cut off                                                                          | The measured pages changed only by the footer's link to `/contribute`                    | Sponsor, #11 (25–27 Nov)                    | Accepted at 4.0; P4 closed                                                 | Not set                                           |
| Warmer   | The warmer's two recorded runs used 11 and 8 ms against 10 ms                                                                                                                                                          | Ema                     | A run could be cut off                                                                                      | Both runs finished                                                                       | #73                                         | Known                                                                      | Not set                                           |
| Token    | The preview's Mapbox token has no URL restrictions                                                                                                                                                                     | Ema                     | Anyone who copies it can spend its requests                                                                 | Mapbox asked for a payment method to make a restricted one                               | Ema's note on #11, 7 Dec                    | Known; kept for the preview                                                | The sponsor's own token for the public site (P12) |
| Da1 note | Da1's data-model note (events versus snapshots, where weight lives) was not written                                                                                                                                    | Zane                    | Readers of the read model have no written account of its shape                                              | Da1 merged without it (#20); the note is tracked on #26                                  | Backlog story Da1                           | Open                                                                       | Not set (#26)                                     |

## Review and Approval

| Item                 | Reviewer                        | Decision | Evidence                                                 | Date        |
| -------------------- | ------------------------------- | -------- | -------------------------------------------------------- | ----------- |
| Code in this version | Michael Lingard (product owner) | Approved | [Stories](#stories): #88 and #110 to #114                | 11 Dec 2026 |
| Release 2            | Stanton Dobson (sponsor)        | Pending  | [Civum/sagas#15](https://github.com/Civum/sagas/pull/15) | —           |
| This document        | A teammate                      | Pending  | The pull request that adds it                            | —           |

## Change record

| Version | Date       | Change                                                                                   |
| ------- | ---------- | ---------------------------------------------------------------------------------------- |
| 0.1.0   | 2026-12-11 | Stub: 5.0 to be written when the semester ends                                           |
| 1.0.0   | 2026-12-11 | Cut at `655e66c`, the commit release 2 is built from; written on the course VDD template |

[c106rel]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/106#issuecomment-7643695582
[c106clear]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/106#issuecomment-7639746107
[c106order]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/106#issuecomment-7640151635
[c11n6]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-7640415116
[c11link]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-7641224032
[c11ok]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-7641998716
[c11last]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-7641570257
[ci]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/actions/runs/48922774238
[deploy-landing]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/actions/runs/48922915879
[deploy-app]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/actions/runs/48922915873
[tcmap09]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/pull/88#issuecomment-7627197833
