---
title: Developer Guide — Sagas experience layer
version: 0.6.0
status: In review
authors:
  - Ema Guillen (Platform), BYU–Idaho Experience team
last_updated: 2026-12-11
---

# Developer Guide

## Document Control

- Document identifier: DG-5.0
- Project: Sagas experience layer, for Civum (fork `byui-cse397/2026.3FallCSE397PCP_sagasCustomer`)
- Version: 0.6; formerly the Software Developer Guide (SDG 0.5)
- Student-project version: 5.0, the final course version (`655e66c`, contract 2.9.0)
- Playbook baseline: Developer Guide Template 0.2.0, `CSESWEngrPlaybook2026` `main`, `04-Project-Deliverables` at `53809dd`
- Status: In review. SDG 0.4 was approved by Michael Lingard in #88 (11 Dec)
- Owner and author: Ema Guillen (Platform)
- Reviewers and approvers: Michael Lingard (product owner)
- Source evidence: `AGENTS.md`, the sponsor's documents in `docs/` and `apps/web/`, and the team's decisions in `apps/web/docs/decisions/`
- Validation: the checks in §4.3 are the ones CI runs on every pull request; the deploy steps are checked by each deploy run (TC-PLT-10)
- Standard: no dedicated standard; task-based information for developers, after ISO/IEC/IEEE 26514:2022
- Last updated: 2026-12-11
- Related: [SDD](./SDD.md) · [Installation Guide](./INSTALLATION-GUIDE.md) · [Master Test Plan](./MASTER-TEST-PLAN.md) · [SRS](./Sagas-Experience-SRS-draft.md) · [Index](./README.md)

## Contents

1. [Purpose and Audience](#1-purpose-and-audience)
2. [Development Environment](#2-development-environment)
3. [Architecture and Code Organization](#3-architecture-and-code-organization)
4. [Development Workflow](#4-development-workflow)
5. [Maintenance and Troubleshooting](#5-maintenance-and-troubleshooting)
6. [Revision History](#6-revision-history)

## 1. Purpose and Audience

This guide is for whoever works on the experience layer next, in this team or
a later one. Most rules already live in the sponsor's documents and in
`AGENTS.md`; this guide puts them in the order you need them, adds what the
team settled on this semester, and links to the source instead of copying it.
Where this guide and `AGENTS.md` disagree, `AGENTS.md` wins and this guide
should be fixed.

## 2. Development Environment

Prerequisites and the full installation are in the [Installation Guide](./INSTALLATION-GUIDE.md); this section is the order to do things in on your first day, and how to work with the data.

### 2.1 Your first day

1. Set up your machine: [Installation Guide §3](./INSTALLATION-GUIDE.md#3-installation-procedure).
2. Read, in this order:
   - `README.md` (root): the problem, the terms, the three layers.
   - `docs/START-EXPERIENCE-LAYER.md`: the layer's guide.
   - `apps/web/STATEMENT-OF-WORK.md`: scope, limits, how the work is judged. It wins over the start guide.
   - `AGENTS.md` (root): current vocabulary (contract 2.9.0) and the rules below. Read it even if you never use an AI tool.
   - `apps/web/BACKLOG.md`: the stories.
   - `packages/fixtures/README.md`: the situations your interface has to handle.
   - `docs/GIS.md`: before any map or spatial work.
3. Run the app, open `/`, a place's page from the list, `/contribute` and
   `/dev`, and step through t0 to t3.
4. Read the finished examples the sponsor left: `src/app/page.tsx`,
   `features/site/IntegrityBadge.tsx`, `features/article/ConfidenceIndicator.tsx`
   and `features/map/MapUnavailable.tsx`.

### 2.2 Working with data

- **Where it comes from.** `packages/read-model` reads the table
  `experience_read_model`: one JSON row per site per fixture state. It loads
  every row when the server starts. `discovery.ts` and `boise.ts` turn the
  sites into what the browser may see: public names, the neighbourhood and a
  position inside it, computed once per loaded state.
- **After a seed or an upstream sync,** run
  `pnpm --filter @sagas/ui-api db:seed` and restart `pnpm dev:web`.
- **The fixtures** are the test data: six sites, four moments each. The
  corner shop and the freight depot carry the hard cases. States are generated
  from event logs; never edit `packages/fixtures/states/` by hand.
- **Need data the fixtures lack?** It is a change to the shared fixtures or
  contract: propose it upstream with your reason. Do not add a local copy.
- **The hosted database** is shared by three layers. Loading it is a
  deliberate step a person takes ([Installation Guide §4.3](./INSTALLATION-GUIDE.md#43-the-hosted-database-and-hyperdrive));
  an AI agent never does it. Never save its connection string in `.env` or
  export it in a shell. When an upstream sync changes `packages/fixtures`, it
  needs reloading before the next deploy of the app, whose check compares the
  data with the commit's fixtures.

## 3. Architecture and Code Organization

The design of each part, its interfaces and the decisions behind it are in the [SDD](./SDD.md). This section is where things are and the rules the code depends on.

### 3.1 The repository

| Folder                                                                                               | Owner                                            | You may                                                                                                                                                           |
| ---------------------------------------------------------------------------------------------------- | ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `apps/web`, `apps/landing`, `apps/ui-api`, `apps/db-warmer`, `packages/read-model`, `packages/terms` | This layer                                       | Change through pull requests; these are what a release carries                                                                                                    |
| `apps/web/docs/`                                                                                     | This team                                        | Add decisions and proposals; upstream never edits it                                                                                                              |
| `course-docs/`                                                                                       | This team                                        | Keep these course documents; fork only, never sent upstream                                                                                                       |
| `packages/contracts`, `packages/fixtures`, `packages/mock-apis`, `packages/brand`                    | The sponsor                                      | Use as they are; send changes upstream as a pull request                                                                                                          |
| `apps/capture-api`, `apps/capture-web`                                                               | Content layer                                    | Do not touch. The one exception: the two export lines P9 added to `apps/capture-web/src/index.ts`, which release 2 names in its description (sponsor, #11, 8 Dec) |
| `apps/graph-api`                                                                                     | Intelligence layer                               | Do not touch                                                                                                                                                      |
| `docs/` (root), root `CHANGELOG.md`, `README.md`, `SETUP.md`                                         | The sponsor                                      | Do not edit in the fork; point out a mismatch in your pull request                                                                                                |
| `.github/workflows/`                                                                                 | This team (except `ci.yml`, which is upstream's) | Change through pull requests                                                                                                                                      |

The design of each part is in the [SDD](./SDD.md).

### 3.2 Rules the code depends on

The full list, with the reasons, is in `AGENTS.md` and [SDD §3.1](./SDD.md#31-dependency-and-logical-view).
The ones that break most often:

- Server components import `@sagas/read-model`; they never fetch the site's own
  API. Components take props; pages read.
- Nothing in `src/components/ui` imports `@sagas/contracts`.
- Other layers are settings (`SAGAS_CAPTURE_API`, `SAGAS_GRAPH_API`). Use
  `callLayerApi()` on the server; never write a mock's path into a page, and
  never fall back to a mock when a real call fails.
- Coordinates are `[longitude, latitude]`.
- Show a place by its neighbourhood: never show or search its address, and
  never send its address, its coordinates or a record's location to the
  browser, not even as props to a client component. Pages and API routes hand
  the browser the discovery entries and `publicNarrativeState()` from
  `@sagas/read-model/discovery` ([SDD §4.1.4](./SDD.md#414-public-place-data);
  SRS EXP-CON-07, EXP-CON-12).
- Readers never see a passover count, not even with a qualifier beside it.
  A page shows a claim's confidence label and how many independent records
  back it (contract 2.9.0).
- A map marker's icon comes from the optional `site.type`, a missing type read
  as `other` (contract 2.9.0). The map does not do this yet (SDD §5.2, K-03).
- Never show a score, a vote tally or a winner. Agreement is not
  corroboration. A thin record is not a failed one. An untranslated claim is
  never sorted lower. Attribution is never optional.
- WCAG 2.1 AA contrast, and everything works from the keyboard. The list is
  how the map reaches a screen reader; it ships either way.
- Contract terms change between versions; `packages/contracts/src/model.ts` is
  the authority. Words that are gone (for example `affirmation`, `topics`,
  `disputedClaimId`, `stateId`) must not come back. "Account" is not a project
  term.

## 4. Development Workflow

Issues and stories, branches, commits, pull requests, reviews, testing, AI tools and their log, and releases, in the order a story meets them.

### 4.1 How the team works

**Stories.** The sponsor writes stories in `apps/web/BACKLOG.md` through pull
requests. Take one by adding your name to its heading in a small pull request
and opening an issue for it in the fork. Say what you took in the product
owner's Friday update. A story that turns out wrong, too big or unclear gets
rewritten; say so on its issue.

**Branches and pull requests.**

- `git pull` from `origin` before you branch, so you start from what the team merged.
- Small pull requests, opened early as drafts, into the fork's `main`.
- The description names the story ("Implements N2 from `apps/web/BACKLOG.md`", or "Closes #12") and says which test or manual check covers each "Done when" bullet. When a story says "write down why", it goes here.
- Mark it ready only when every CI check is green. One teammate's approval merges it.
- **Squash** feature pull requests. Use a **merge commit** for upstream syncs (§4.5).
- For each story that visibly works, add a line to `apps/web/CHANGELOG.md` in the format at its top, with the pull request number. Never edit the root `CHANGELOG.md`.

**The sponsor.** He does not watch the fork. Questions go in
[issue #11](https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11)
with an @mention, plus email if urgent. Questions for a specification meeting
go up by 4 pm the day before. He prefers writing, so post what a meeting
decided on #11 for him to confirm. For small calls he has said you can go
ahead, and he will see them when he reviews.

**Decisions.** A choice someone else would otherwise relitigate gets a
one-page record in `apps/web/docs/decisions/`, numbered in order. A proposal
with costs goes in `apps/web/docs/proposals/` and says whether it was approved
and where.

**Services and money.** The sponsor signs up for and pays for every shared
project service. Nobody on the team signs up for a shared service, buys
anything, or enters a payment method for Sagas. The one exception the sponsor
approved: each developer gets a free Mapbox token of their own (`SETUP.md`,
"Getting a Mapbox token"; #67, 20 Nov), and the preview uses one of them.

### 4.2 Building a story, start to finish

Using M4 ("a pin opens its site", built in #89) as the example:

1. Read the story in `BACKLOG.md`, its "Read first" documents, and the
   fixture cases that touch the screen. Add your name and open an issue.
2. Branch from an up-to-date `main`.
3. Put the route in `src/app/` (here, `src/app/sites/[slug]/page.tsx`); have it
   call the read model and pass data to components in `src/features/`.
4. Put any judgment in a pure function next to its component, and test the
   behaviour, not the markup.
5. Check the screen at t0 to t3 on `/dev`, with and without a Mapbox token,
   with the keyboard, and on a phone.
6. Write or update the story's test case in the [System Test Plan](./SYSTEM-TEST-PLAN.md) and its row in
   [SRS §6.1](./Sagas-Experience-SRS-draft.md#61-versions-and-feature-allocation).
7. Run §4.3's checks; open a draft pull request that names the story and maps
   each "Done when" to a test or a manual check; add the changelog line.
8. When CI is green, mark it ready; a teammate reviews and runs the test case.
9. Demo it at the next specification meeting.

### 4.3 Before every commit

CI runs these on every pull request, and a failure blocks the merge. Run them
from the repository root, in this order:

```sh
pnpm fixtures:build && git diff --exit-code -- packages/fixtures/states
pnpm typecheck
pnpm lint
pnpm acceptance
pnpm test
```

- Vitest strips types without checking them and does not lint; passing tests
  alone are not enough.
- Do not silence a check with `!`, `any`, `@ts-ignore` or `eslint-disable`.
- Stage files by name. Never `git add -A`, `git add .` or `git commit -a`.
- Read `git diff --cached --stat --summary`. Unstage any `mode change` you did
  not mean; `.githooks/pre-commit` and `scripts/*.sh` stay executable.
- If you changed a `package.json`, commit `pnpm-lock.yaml` with it.
- Check each "Done when" against every fixture state, t0 to t3, and against
  merged stories that share the screen.

### 4.4 Testing

| To run                                  | Command                               |
| --------------------------------------- | ------------------------------------- |
| Everything, as CI does                  | The five commands in §4.3             |
| The web app's tests                     | `pnpm --filter @sagas/web test`       |
| The landing page's tests                | `pnpm --filter @sagas/landing test`   |
| The warmer's tests (no database needed) | `pnpm --filter @sagas/db-warmer test` |
| The terms renderer's tests              | `pnpm --filter @sagas/terms test`     |
| The fixture acceptance cases            | `pnpm acceptance`                     |

Web tests render with `react-dom/server` and happy-dom; there are no browser
end-to-end tests and no automated accessibility checks yet, so the manual
cases in the [System Test Plan](./SYSTEM-TEST-PLAN.md) matter. When you fix a defect, change
any test that asserted the wrong behaviour: D-01's fix changed
`MapUnavailable.test.ts`, which had asserted address search. Record a manual
check in the pull request with what you ran, on which commit and what you saw,
so its test case can cite it.

### 4.5 Upstream: syncs and releases

**Syncs.** The fork is pinned to a contract version on purpose. When upstream
moves, the "Upstream contract watch" workflow opens an issue ("Upstream
contract is at vX.Y.Z"). Pulling forward is decided at a specification
meeting, or done before a release. One person does it, on its own branch and
pull request, merged with a merge commit. Steps: "Pulling upstream forward" in
`docs/GIT.md`. Never resolve `pnpm-lock.yaml` or `packages/fixtures/states/`
by hand: take ours and run `pnpm install`, or run `pnpm fixtures:build`.
After a sync, reseed and restart.

**Releases.** A release is a pull request from a `release-N` branch on the
fork to `Civum/sagas`, carrying only `apps/web`, `apps/landing`, `apps/ui-api`,
`apps/db-warmer`, `packages/read-model` and `packages/terms`, plus
`pnpm-lock.yaml`. A person sends it, following "Sending a release" in
`docs/GIT.md`. This semester: release 1 on 2 December
([Civum/sagas#10](https://github.com/Civum/sagas/pull/10), merged by the
sponsor on 6 December); release 2 on 11 December
([Civum/sagas#15](https://github.com/Civum/sagas/pull/15)), built from course
version 5.0 (`655e66c`), carrying P12's deploy workflows. Files outside the
six folders that a release carries (release 2's workflows, the two export
lines in `apps/capture-web/src/index.ts`) are named in its description.
Changes to `packages/contracts` or `packages/fixtures` never ride in a
release; they go as their own pull request. Anything else outside the six
folders, such as `course-docs/` and the P4 test Worker's workflow, stays in
the fork. A fix to a file outside them, such as release 2's `.gitignore` and
ESLint follow-up, goes upstream as its own small pull request after the
release merges.

### 4.6 Deploying

Everything about where the site runs and how to deploy, check and roll back
each part is in the [Installation Guide](./INSTALLATION-GUIDE.md). In short: the landing page and the full
app's preview (`deploy-app.yml`) deploy on every merge after CI, and each
"Deploy app" run checks the site it published; the warmer deploys by hand from
Actions; the public site deploys from upstream with the same workflows (P12).
Only the pipeline publishes; Cloudflare's own Git publishing stays off.

What each site serves is set in its Wrangler file, not in code:
`wrangler.preview.jsonc` turns `/dev` and `/contribute` on, and
`wrangler.public.jsonc` turns both off (`SAGAS_DEV_SANDBOX`,
`SAGAS_CONTRIBUTE`). Opening `/contribute` on the public site, once the sponsor
has reread the contributor terms, is one line in that file. A page built ahead
of time reads these settings during the build, so a new setting that a
prebuilt page uses must also be passed to the build in `deploy-app.yml`, as
`SAGAS_CONTRIBUTE` is.

### 4.7 Secrets, AI tools and the AI Interaction Log

- Secrets live only in GitHub repository secrets, Worker secrets and the
  Hyperdrive configuration. Never in a file, a commit, an issue, a pull
  request, a chat or a log.
- Mapbox tokens are your own public `pk.` token in your `.env`, never
  committed. Never use an `sk.` token.
- AI tools: each person runs their own, under their own login. A
  person reviews, decides on and validates all AI output before it is
  committed, and records the help in their AI Interaction Log. Never commit an
  AI key, or add one to the repository's secrets.

### 4.8 Keeping the documents current

| When this happens                                | Update                                                                                                                                                    |
| ------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The sponsor adds or changes a story              | [Elicitation §3.2](./ELICITATION.md#32-evidence-register); the SRS requirement                                                                            |
| A story merges                                   | Changelog line; [SRS §6.1](./Sagas-Experience-SRS-draft.md#61-versions-and-feature-allocation) status; its [System Test Plan](./SYSTEM-TEST-PLAN.md) case |
| A design choice is made                          | A decision record; [SDD §7.1](./SDD.md#71-design-decisions)                                                                                               |
| Something is installed or redeployed differently | [Installation Guide](./INSTALLATION-GUIDE.md) and the part's README                                                                                       |
| A reader can do something new                    | [User Manual](./USER-MANUAL.md)                                                                                                                           |
| A version is cut (normally at its week's end)    | A new [VDD](./vdd/README.md)                                                                                                                              |
| The semester ends                                | Your section of `apps/web/HANDOFF.md` (H1), pointing here for what is already written                                                                     |

## 5. Maintenance and Troubleshooting

### 5.1 When something goes wrong

- Setup and runtime problems: [Installation Guide §5.2](./INSTALLATION-GUIDE.md#52-when-something-is-wrong)
  and `docs/DEBUGGING.md` (Turbo replaying a cached pass, an environment
  variable that needs a restart, hydration errors, `ECONNREFUSED ::1`).
- A merge conflict after a sync: "If the merge conflicts" in `docs/GIT.md`.
- Blocked or disagreeing: "What to do when you are blocked or disagree" in
  `docs/WORKING-TOGETHER.md`.

### 5.2 Known constraints and technical debt

Known constraints, debt and the open problems a maintainer inherits:

- **Workers Free CPU:** 10 ms per request. The home page sits at a 9 ms median
  and `/dev` at 26 ms; after any change to a route, measure again
  (TC-NFR-01, results on #34).
- **The warmer** runs near the same limit (11 and 8 ms in its recorded runs,
  #73).
- **The P4 test Worker's files** are still in the fork, and two of them went
  upstream inside `apps/web` with release 2; the workflow's header lists what
  to remove.
- **Unfinished panels:** C2's placeholder text on claims with a disputed
  detail, raw source types in `SourcePanel`, and the unused `VersionTimeline`
  (K-02).
- **Icons by place, not by `site.type`** (K-03).
- **Passovers are not saved** (Da8 open as #96; Da10 a stretch goal).
- **Masking contributors' words** that match an address field waits on the
  sponsor (SRS G17).

The full lists: the anomalies in the
[Master Test Plan](./MASTER-TEST-PLAN.md#test-management), the known design
issues in [SDD §5.2](./SDD.md#52-known-design-issues), and the known
limitations in [VDD 5.0](./vdd/VDD-5.0.md#known-limitations).

## 6. Revision History

| Date       | Version | Description of change                                                                                                                                                                                                                                                   | Author      | Approval              |
| ---------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- | --------------------- |
| 2026-12-02 | SDG 0.1 | First developer guide                                                                                                                                                                                                                                                   | Ema Guillen | Pending               |
| 2026-12-02 | SDG 0.2 | Rule on place data sent to the browser                                                                                                                                                                                                                                  | Ema Guillen | Pending               |
| 2026-12-02 | SDG 0.3 | Vocabulary: "account" replaced with the service or ownership meant (Michael's review, #88); the sign-up rule covers shared project services, with the Mapbox exception                                                                                                  | Ema Guillen | Pending               |
| 2026-12-11 | SDG 0.4 | Rebased on `05e6603` (course version 4.0) and contract 2.9.0: public place data, passover counts and site type rules; reloading the hosted database after a sync; recording manual checks; releases and deploys as they now run; the P9 exception in `apps/capture-web` | Ema Guillen | Michael, #88 (11 Dec) |
| 2026-12-11 | SDG 0.5 | Rebased on `655e66c` (course version 5.0, the code of release 2): release 2 and what it carries outside the six folders; `/contribute`'s setting                                                                                                                        | Ema Guillen | Pending               |
| 2026-12-11 | 0.6     | Moved to the playbook's Developer Guide template and renamed from the Software Developer Guide; document control fields; known constraints and technical debt                                                                                                           | Ema Guillen | Pending               |
