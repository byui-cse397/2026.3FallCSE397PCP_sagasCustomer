# Software Developer Guide

## Sagas — Experience Layer

| Document control | Value                                                                                                               |
| ---------------- | ------------------------------------------------------------------------------------------------------------------- |
| Course / team    | CSE 397; BYU–Idaho Experience team                                                                                  |
| Version          | 0.5 — draft for team review                                                                                         |
| Prepared         | 2026-12-02; updated 2026-12-11                                                                                      |
| Baseline         | Fork `main` at `655e66c` (11 December 2026; course version 5.0, the code of release 2), contract 2.9.0              |
| Standard         | No dedicated IEEE standard; organized as task-based information for developers, after ISO/IEC/IEEE 26514:2022       |
| Related          | [SDD](./SDD.md) · [SIP](./SIP.md) · [STP](./STP.md) · [SRS](./Sagas-Experience-SRS-draft.md) · [Index](./README.md) |

This guide is for whoever works on the experience layer next, in this team or
a later one. Most rules already live in the sponsor's documents and in
`AGENTS.md`; this guide puts them in the order you need them, adds what the
team settled on this semester, and links to the source instead of copying it.
Where this guide and `AGENTS.md` disagree, `AGENTS.md` wins and this guide
should be fixed.

## Contents

1. [Your first day](#1-your-first-day)
2. [The repository](#2-the-repository)
3. [How the team works](#3-how-the-team-works)
4. [Before every commit](#4-before-every-commit)
5. [Rules the code depends on](#5-rules-the-code-depends-on)
6. [Working with data](#6-working-with-data)
7. [Building a story, start to finish](#7-building-a-story-start-to-finish)
8. [Testing](#8-testing)
9. [Upstream: syncs and releases](#9-upstream-syncs-and-releases)
10. [Deploying](#10-deploying)
11. [Secrets and AI tools](#11-secrets-and-ai-tools)
12. [Keeping the documents current](#12-keeping-the-documents-current)
13. [When something goes wrong](#13-when-something-goes-wrong)
14. [Change record](#14-change-record)

## 1. Your first day

1. Set up your machine: [SIP §3](./SIP.md#3-a-developers-machine).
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

## 2. The repository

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

## 3. How the team works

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
- **Squash** feature pull requests. Use a **merge commit** for upstream syncs (§9).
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

## 4. Before every commit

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

## 5. Rules the code depends on

The full list, with the reasons, is in `AGENTS.md` and [SDD §5](./SDD.md#5-dependency-and-logical-view).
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
  `@sagas/read-model/discovery` ([SDD §6.4](./SDD.md#64-public-place-data);
  SRS EXP-CON-07, EXP-CON-12).
- Readers never see a passover count, not even with a qualifier beside it.
  A page shows a claim's confidence label and how many independent records
  back it (contract 2.9.0).
- A map marker's icon comes from the optional `site.type`, a missing type read
  as `other` (contract 2.9.0). The map does not do this yet (SDD §14, K-03).
- Never show a score, a vote tally or a winner. Agreement is not
  corroboration. A thin record is not a failed one. An untranslated claim is
  never sorted lower. Attribution is never optional.
- WCAG 2.1 AA contrast, and everything works from the keyboard. The list is
  how the map reaches a screen reader; it ships either way.
- Contract terms change between versions; `packages/contracts/src/model.ts` is
  the authority. Words that are gone (for example `affirmation`, `topics`,
  `disputedClaimId`, `stateId`) must not come back. "Account" is not a project
  term.

## 6. Working with data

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
  deliberate step a person takes ([SIP §6](./SIP.md#6-the-hosted-database-and-hyperdrive));
  an AI agent never does it. Never save its connection string in `.env` or
  export it in a shell. When an upstream sync changes `packages/fixtures`, it
  needs reloading before the next deploy of the app, whose check compares the
  data with the commit's fixtures.

## 7. Building a story, start to finish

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
6. Write or update the story's test case in the [STP](./STP.md) and its row in
   [SRS §6.4](./Sagas-Experience-SRS-draft.md#64-versions-and-feature-allocation).
7. Run §4's checks; open a draft pull request that names the story and maps
   each "Done when" to a test or a manual check; add the changelog line.
8. When CI is green, mark it ready; a teammate reviews and runs the test case.
9. Demo it at the next specification meeting.

## 8. Testing

| To run                                  | Command                               |
| --------------------------------------- | ------------------------------------- |
| Everything, as CI does                  | The five commands in §4               |
| The web app's tests                     | `pnpm --filter @sagas/web test`       |
| The landing page's tests                | `pnpm --filter @sagas/landing test`   |
| The warmer's tests (no database needed) | `pnpm --filter @sagas/db-warmer test` |
| The terms renderer's tests              | `pnpm --filter @sagas/terms test`     |
| The fixture acceptance cases            | `pnpm acceptance`                     |

Web tests render with `react-dom/server` and happy-dom; there are no browser
end-to-end tests and no automated accessibility checks yet, so the manual
cases in the [STP](./STP.md#6-test-cases) matter. When you fix a defect, change
any test that asserted the wrong behaviour: D-01's fix changed
`MapUnavailable.test.ts`, which had asserted address search. Record a manual
check in the pull request with what you ran, on which commit and what you saw,
so the STP can cite it.

## 9. Upstream: syncs and releases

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

## 10. Deploying

Everything about where the site runs and how to deploy, check and roll back
each part is in the [SIP](./SIP.md). In short: the landing page and the full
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

## 11. Secrets and AI tools

- Secrets live only in GitHub repository secrets, Worker secrets and the
  Hyperdrive configuration. Never in a file, a commit, an issue, a pull
  request, a chat or a log.
- Mapbox tokens are your own public `pk.` token in your `.env`, never
  committed. Never use an `sk.` token.
- AI tools: each person runs their own, under their own login. A
  person reviews, decides on and validates all AI output before it is
  committed, and records the help in their AI Interaction Log. Never commit an
  AI key, or add one to the repository's secrets.

## 12. Keeping the documents current

| When this happens                                | Update                                                                                                                          |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| The sponsor adds or changes a story              | [Elicitation §4](./ELICITATION.md#4-elicitation-log); the SRS requirement                                                       |
| A story merges                                   | Changelog line; [SRS §6.4](./Sagas-Experience-SRS-draft.md#64-versions-and-feature-allocation) status; its [STP](./STP.md) case |
| A design choice is made                          | A decision record; [SDD §12](./SDD.md#12-design-decisions)                                                                      |
| Something is installed or redeployed differently | [SIP](./SIP.md) and the part's README                                                                                           |
| A reader can do something new                    | [User guide](./USR.md)                                                                                                          |
| A version is cut (normally at its week's end)    | A new [VDD](./vdd/README.md)                                                                                                    |
| The semester ends                                | Your section of `apps/web/HANDOFF.md` (H1), pointing here for what is already written                                           |

## 13. When something goes wrong

- Setup and runtime problems: [SIP §3.4](./SIP.md#34-when-something-is-wrong)
  and `docs/DEBUGGING.md` (Turbo replaying a cached pass, an environment
  variable that needs a restart, hydration errors, `ECONNREFUSED ::1`).
- A merge conflict after a sync: "If the merge conflicts" in `docs/GIT.md`.
- Blocked or disagreeing: "What to do when you are blocked or disagree" in
  `docs/WORKING-TOGETHER.md`.

## 14. Change record

| Version | Date       | Change                                                                                                                                                                                                                                                                  | Approval              |
| ------- | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| 0.1     | 2026-12-02 | First developer guide                                                                                                                                                                                                                                                   | Pending               |
| 0.2     | 2026-12-02 | Rule on place data sent to the browser                                                                                                                                                                                                                                  | Pending               |
| 0.3     | 2026-12-02 | Vocabulary: "account" replaced with the service or ownership meant (Michael's review, #88); the sign-up rule covers shared project services, with the Mapbox exception                                                                                                  | Pending               |
| 0.4     | 2026-12-11 | Rebased on `05e6603` (course version 4.0) and contract 2.9.0: public place data, passover counts and site type rules; reloading the hosted database after a sync; recording manual checks; releases and deploys as they now run; the P9 exception in `apps/capture-web` | Michael, #88 (11 Dec) |
| 0.5     | 2026-12-11 | Rebased on `655e66c` (course version 5.0, the code of release 2): release 2 and what it carries outside the six folders; `/contribute`'s setting                                                                                                                        | Pending               |
