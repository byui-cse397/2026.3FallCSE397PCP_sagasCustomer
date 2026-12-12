---
title: Installation Guide — Sagas experience layer
version: 0.5.0
status: In review
authors:
  - Ema Guillen (Platform), BYU–Idaho Experience team
last_updated: 2026-12-11
---

# Installation Guide

## Document Control

- Document identifier: IG-5.0
- Project: Sagas experience layer, for Civum (fork `byui-cse397/2026.3FallCSE397PCP_sagasCustomer`)
- Version: 0.5; formerly the Software Installation Plan (SIP 0.4)
- Student-project version: 5.0, the final course version (`655e66c`)
- Playbook baseline: Installation Guide Template 0.2.0, `CSESWEngrPlaybook2026` `main`, `04-Project-Deliverables` at `53809dd`
- Status: In review. SIP 0.3 was approved by Michael Lingard in #88 (11 Dec)
- Owner and author: Ema Guillen (Platform)
- Reviewers and approvers: Michael Lingard (product owner)
- Source evidence: the parts' own READMEs (`apps/web`, `apps/landing`, `apps/db-warmer`, `apps/ui-api`), `AGENTS.md`, and the sponsor's answers on [#11](https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11) and [#106](https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/106)
- Validation: the checks in §5, and the deploy runs recorded in the [System Test Plan](./SYSTEM-TEST-PLAN.md) (TC-PLT-02, TC-PLT-10)
- Standard: MIL-STD-498 Software Installation Plan (DI-IPSC-81428), adapted inside the template; IEEE has no installation-plan standard
- Last updated: 2026-12-11
- Related: [SDD §2.3](./SDD.md#23-deployment-and-resource-view) · [Master Test Plan](./MASTER-TEST-PLAN.md) · [Developer Guide](./DEVELOPER-GUIDE.md) · [Index](./README.md)

## Contents

1. [Purpose and Scope](#1-purpose-and-scope)
2. [Prerequisites](#2-prerequisites)
3. [Installation Procedure](#3-installation-procedure)
4. [Configuration and Deployment](#4-configuration-and-deployment)
5. [Verification and Troubleshooting](#5-verification-and-troubleshooting)
6. [Inventory](#6-inventory)
7. [Revision History](#7-revision-history)

## 1. Purpose and Scope

How to install and run each part of the experience layer: on a developer's
machine, in GitHub Actions, and on the sponsor's Cloudflare. It is for the
team's developers, the next team, and the sponsor when the public site
deploys from `Civum/sagas`.

**Out of scope:** the content and intelligence layers' own installation, and
buying or signing up for any service: the sponsor does those.

### 1.1 What is installed where

| Part              | Where it is installed                                      | Who can install it                                     | State (11 Dec)                               |
| ----------------- | ---------------------------------------------------------- | ------------------------------------------------------ | -------------------------------------------- |
| Development setup | Each developer's machine                                   | Anyone                                                 | —                                            |
| CI                | GitHub Actions in the fork                                 | Automatic on every pull request and merge              | Running                                      |
| Landing page      | Worker `sagas-landing`, `sagasproject.org`                 | The pipeline, after every merge                        | Live since 19 Oct                            |
| Hosted database   | Supabase project `sagas-project`                           | The sponsor (owner); developers can read and load data | Running                                      |
| Hyperdrive        | Configuration `sagas-supabase` on the sponsor's Cloudflare | People the sponsor made Workers or Hyperdrive admins   | Running                                      |
| Database warmer   | Worker `sagas-db-warmer`                                   | The pipeline, run by hand                              | Running                                      |
| Full app preview  | Worker `sagas-app-preview`, `test.sagasproject.org`        | The pipeline, after every merge                        | Live since 7 Dec                             |
| Full app, public  | Worker `sagas-app`, `app.sagasproject.org`                 | Upstream's pipeline (P12)                              | Sent with release 2; deploys after it merges |

## 2. Prerequisites

Who should install what: a developer installs the development set-up on their own machine (§3). The deployed parts are installed only by the pipeline, from `main` (§4); people change their settings.

### 2.1 Software

| Tool           | Version                                   | Check            |
| -------------- | ----------------------------------------- | ---------------- |
| Node.js        | 22.10 or later (`.nvmrc` says 22)         | `node --version` |
| pnpm           | 9                                         | `pnpm --version` |
| Docker Desktop | Current; must be running for the database | `docker info`    |
| Git            | Any recent                                | `git --version`  |

On Windows, WSL (Ubuntu) works well. `SETUP.md` at the repository root has
the macOS, Windows and Ubuntu details.

### 2.2 Accounts and access

- **GitHub:** write access to the fork to open pull requests; maintain access to change its secrets and variables (§4.1); the instructor holds admin.
- **Cloudflare and Supabase:** owned by the sponsor, who does every sign-up and purchase. Team members get only the roles he grants (Workers and Hyperdrive admin; Supabase developer).
- **Mapbox:** each developer's own free account and public token, the one service a team member signs up for.

### 2.3 Credentials handling

Secrets live only as GitHub repository secrets, Worker secrets
or the Hyperdrive configuration. Never put a token or the hosted connection
string in a file, a commit, an issue, a chat or a log, and never export the
hosted connection string in a shell (`AGENTS.md`, "The hosted database").

## 3. Installation Procedure

```bash
git clone https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer.git
cd 2026.3FallCSE397PCP_sagasCustomer
pnpm install                               # also sets the git hooks path
cp .env.example .env                       # then uncomment the experience DATABASE_URL line
pnpm fixtures:build && pnpm acceptance     # environment check, about two minutes
pnpm --filter @sagas/ui-api db:up          # Postgres + PostGIS on 127.0.0.1:5435
pnpm --filter @sagas/ui-api db:verify      # prints the DATABASE_URL line
pnpm --filter @sagas/ui-api db:seed        # loads the fixtures into the read model
pnpm dev:web                               # http://localhost:3000
```

Optional: put your own public Mapbox token (`pk.…`) in `.env` as
`NEXT_PUBLIC_MAPBOX_TOKEN`. Without one, the map area shows the list. Never use
a secret `sk.` token, and never commit `.env`.

The landing page runs on its own: `pnpm --filter @sagas/landing preview`
(builds, then serves `http://localhost:4321`).

## 4. Configuration and Deployment

Each part below says what is already installed, how to install or redeploy it, how to check it, and how to roll it back. Where a part's own README has the full steps, this guide summarizes them and links there, so there is one place to keep up to date.

### 4.1 GitHub repository settings

Already in place in the fork. A new fork or a new team needs the same.

| Setting                           | Value                                                                                           | Set by                       |
| --------------------------------- | ----------------------------------------------------------------------------------------------- | ---------------------------- |
| Actions                           | Enabled for the fork                                                                            | Maintainer                   |
| Required check on `main`          | CI's `check` job must pass, with one approval, and the branch must be up to date before a merge | Instructor (admin)           |
| Merge methods                     | Squash for features; merge commits allowed for upstream syncs                                   | Instructor (admin)           |
| Secret `CLOUDFLARE_API_TOKEN`     | The sponsor's token, Workers only; expires at the end of the semester                           | Maintainer, from the sponsor |
| Secret `SUPABASE_DATABASE_URL`    | The hosted transaction-pooler string, used only by the P4 test workflow                         | Maintainer, from the sponsor |
| Secret `NEXT_PUBLIC_MAPBOX_TOKEN` | A public Mapbox token for the preview's build (Ema's; no URL restrictions)                      | Maintainer                   |
| Variable `LANDING_DEPLOY_ENABLED` | `true` (deploys on); unset means dry runs only. Goes off for good at P12's first deploy         | Maintainer                   |
| Variable `APP_DEPLOY_ENABLED`     | `true` since 7 Dec (the preview deploys on every merge); unset means dry runs only              | Maintainer                   |
| Secrets and variables for P13     | The test bucket's keys, saved 23 Nov; no workflow reads them yet                                | Maintainer, from the sponsor |

### 4.2 The landing page

Full steps: "Deploying" in [`apps/landing/README.md`](../apps/landing/README.md).

- **Installed:** Worker `sagas-landing` (static assets from `apps/landing/dist`),
  connected by the sponsor to `sagasproject.org`, with `www` redirecting.
  Cloudflare's own Git publishing stays off.
- **Redeploy:** merge to `main`. After CI passes, `deploy-landing.yml` runs
  `build --release` and `wrangler deploy`. It publishes only the newest commit
  on `main`, and the release build refuses unapproved or changed copy.
- **Changing words on the page:** needs a new sponsor approval and a new copy
  fingerprint in `src/content.ts` ("How copy gets onto the page" in the README).
- **Check:** [TC-PLT-02 and TC-PLT-03](./SYSTEM-TEST-PLAN.md#1-platform).
- **Roll back:** revert the pull request and merge; the pipeline publishes the
  previous content. Faster, through the sponsor: Cloudflare → `sagas-landing` →
  Deployments → Rollback, followed by the revert. To stop deploys, unset
  `LANDING_DEPLOY_ENABLED`; that does not take the page down.

### 4.3 The hosted database and Hyperdrive

- **Installed:** Supabase organisation "Sagas", project `sagas-project`, West
  US (Oregon), Free plan; Network Restrictions off; SSL enforced; PostGIS in
  the `extensions` schema. One project and one shared model for all three
  layers; a layer's own tables go in its own schema.
- **Access:** the sponsor invites developers. The password comes from the
  sponsor privately (Bitwarden Send this semester), never through an issue.
- **Hyperdrive:** configuration `sagas-supabase` (ID in the Wrangler files),
  to Supabase's Direct connection host, SSL mode Require, caching off. A
  Worker's direct connection fails, because Supabase's certificate chains to its
  own CA; always go through Hyperdrive.
- **Loading the fixtures** is a deliberate step a person takes, never an agent.
  Run the seed once with the hosted string set for that command only, read
  without echo so it stays out of shell history and files:

  ```bash
  read -rs HOSTED && DATABASE_URL="$HOSTED" pnpm --filter @sagas/ui-api db:seed; unset HOSTED
  ```

  The seed empties and reloads `experience_read_model`. Check with
  [TC-DAT-03](./INTEGRATION-TEST-PLAN.md#tc-dat-03--the-hosted-database-holds-the-fixtures) (24 rows). Reload it whenever
  `packages/fixtures` changes, for example after an upstream sync, before the
  next deploy of the app: each deploy checks its data against the commit's
  fixtures. It was loaded on 24 Nov and reloaded on 7 Dec.

- **If it pauses:** a Free project pauses after about a week without activity,
  and only the sponsor can resume it from the Supabase dashboard. The warmer
  (§4.4) prevents this.

### 4.4 The database warmer

Full steps: [`apps/db-warmer/README.md`](../apps/db-warmer/README.md).

- **Installed:** Worker `sagas-db-warmer`, no public address, Cron Trigger
  `17 */6 * * *` (UTC), bound to `sagas-supabase`. It has no secret of its own.
- **Redeploy:** Actions → "Database warmer" → Run workflow on `main` with
  `deploy`. Merging does not deploy it. The run checks that Cloudflare holds the
  schedule in `wrangler.jsonc`.
- **Check:** [TC-PLT-06](./SYSTEM-TEST-PLAN.md#1-platform).
- **Turn off:** delete the Cron Trigger in the dashboard (it returns on the
  next deploy), or set `"crons": []` in a pull request and deploy, or run the
  workflow with `delete`. Once it is off, the database pauses after about a week.
- **Run locally** against the local database: the README's "Run it locally".

### 4.5 The full app

#### 4.5.1 What exists

- `apps/web` builds for Workers with OpenNext (`@opennextjs/cloudflare`), with
  cache interception on (`open-next.config.ts`). The Worker entry
  `apps/web/src/cloudflare/worker.ts` gives the app Hyperdrive's string as
  `DATABASE_URL` and adds `X-Robots-Tag: noindex` unless
  `SAGAS_SEARCH_ENGINES` is `index`.
- One workflow, `deploy-app.yml` ("Deploy app"), publishes the app. Which site
  it publishes depends on the repository: the preview from the fork, the public
  site from `Civum/sagas`.
- The P4 test Worker (`sagas-app-test`, `workers.dev` only, fixture data) was
  run through `p4-test-worker.yml` and deleted after its last run (#34,
  closed 10 Dec). Its files are temporary; the workflow's header lists what to
  remove.

#### 4.5.2 The preview (P7 and P6)

Full steps: "Deploying the preview" in
[`apps/web/README.md`](../apps/web/README.md).

- **Installed:** Worker `sagas-app-preview` (settings in
  `apps/web/wrangler.preview.jsonc`), bound to Hyperdrive `sagas-supabase`,
  with `/dev` and `/contribute` on and search engines told to skip it. It answers at
  `https://sagas-app-preview.stanton-5e3.workers.dev` and, since the sponsor
  attached it on 7 Dec, at `https://test.sagasproject.org`. The Worker holds no
  secret; the build uses a throwaway database of its own.
- **Redeploy:** merge to `main`. After CI passes, "Deploy app" builds and
  publishes the newest commit on `main`; it can also be run by hand. While
  `APP_DEPLOY_ENABLED` is unset it only runs a dry run.
- **Check:** the run's last step, "Check the site", lists the commit and the
  Cloudflare version, and checks HTTP 200 and `noindex` on both addresses,
  `/dev`, `/contribute` (200 or 404 as `SAGAS_CONTRIBUTE` in the Wrangler
  file says), and every read-model response against the commit's fixtures
  ("Checking a deploy" in the README; [TC-PLT-10](./SYSTEM-TEST-PLAN.md#1-platform)).
- **When the fixtures change:** reload the hosted database (§4.3) before the next
  deploy, or its data check fails ("When the hosted data changes").
- **Roll back:** revert and merge, or Cloudflare → `sagas-app-preview` →
  Deployments → the version's ⋯ menu → Rollback, then revert on GitHub
  ("Rolling back"). A rollback does not touch the database.

#### 4.5.3 The public site (P12)

Full steps: "Deploying from upstream" in
[`apps/web/README.md`](../apps/web/README.md).

- **What goes up:** release 2 ([Civum/sagas#15](https://github.com/Civum/sagas/pull/15),
  sent 11 Dec from `655e66c`) carries the same workflow files; in
  `Civum/sagas`, "Deploy app" publishes the Worker `sagas-app` with
  `wrangler.public.jsonc` (`/dev` off, `/contribute` off until the sponsor has
  reread the contributor terms, search engines skipped until the sponsor sets
  `SAGAS_SEARCH_ENGINES` to `index`), and "Deploy landing" publishes
  `sagas-landing`. Until release 2 merges and the switches are on, its runs
  there are dry runs.
- **What `Civum/sagas` needs:** the secrets `CLOUDFLARE_API_TOKEN` (a
  production deploy key) and `NEXT_PUBLIC_MAPBOX_TOKEN` (the sponsor's own
  public token), and the variables `APP_DEPLOY_ENABLED`,
  `LANDING_DEPLOY_ENABLED` and `APP_DOMAIN_ATTACHED`. There is no database
  secret. The sponsor added the secrets on 22 Nov. He turns both deploy
  switches on together when Ema tags him, after the fork's landing switch is
  off, and sets `APP_DOMAIN_ATTACHED` only after the address is attached
  (#106, 11 Dec).
- **The first deploy** (planned for the week of 14 Dec): check that the hosted
  database holds `main`'s fixtures; turn the fork's `LANDING_DEPLOY_ENABLED`
  off for good, since only one repository may publish the landing page; turn
  both switches on in `Civum/sagas`; re-run CI on `main`; check the summary;
  the sponsor attaches `app.sagasproject.org`; set `APP_DOMAIN_ATTACHED` and
  run "Deploy app" once more ([TC-PLT-11](./SYSTEM-TEST-PLAN.md#1-platform)).
- **Roll back:** revert and merge in `Civum/sagas`, or roll back `sagas-app`
  in the dashboard and revert; reload the database first if
  `packages/fixtures` changed since that version ("Rolling back the public
  site").

Each H1 hand-off note says how to deploy from upstream and how to roll back.

### 4.6 After the semester

| Item                                         | What happens                                                                                                   |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `CLOUDFLARE_API_TOKEN` in the fork           | Expires. The fork can no longer deploy; dashboard actions still work for the sponsor                           |
| Team members' Cloudflare and Supabase access | The sponsor removes it                                                                                         |
| `sagas-landing`, `sagas-db-warmer`           | Keep running on the sponsor's Cloudflare; they do not depend on the fork                                       |
| Deploys                                      | The public site and the landing page from upstream only (P12); the fork's preview stops when its token expires |
| A new team                                   | Forks again, follows §3 and §4.1, and asks the sponsor for a new token and database access                     |

## 5. Verification and Troubleshooting

Smoke checks for a developer's machine are below. Each deployed part has its own check in §4, and the step-by-step cases are in the [System Test Plan](./SYSTEM-TEST-PLAN.md) and the [Integration Test Plan](./INTEGRATION-TEST-PLAN.md).

### 5.1 Check a developer's machine

- `http://localhost:3000/` shows six places and the corner shop's article.
- `http://localhost:3000/sites/freight-depot` shows a place's page, with
  "Back to map".
- `http://localhost:3000/contribute` shows the content layer's screens.
- `http://localhost:3000/dev` shows the fixture history control.
- The five CI commands in `AGENTS.md` ("Before every commit") pass.

### 5.2 When something is wrong

| Symptom                                                                                       | Fix                                                                       |
| --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| "Experience database not reachable"                                                           | Start Docker, then `db:up` and `db:seed`, then restart `pnpm dev:web`     |
| Changes to the data do not show                                                               | Restart `pnpm dev:web` after every seed; the read model loads at start-up |
| Data is stale after pulling an upstream sync                                                  | Run `db:seed` again, then restart                                         |
| `connect ECONNREFUSED ::1`, Turbo replaying a pass, an environment variable that does nothing | `docs/DEBUGGING.md`                                                       |
| Start over with an empty database                                                             | `pnpm --filter @sagas/ui-api db:reset`, then `db:up` and `db:seed`        |

### 5.3 Support contacts

The sponsor owns every shared project service and does
every sign-up and purchase for them; the one exception is each developer's own
free Mapbox token (§3). Ask in [issue #11](https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11).
Within the team, the Platform workstream (Ema this semester) owns pipelines and
hosting.

## 6. Inventory

| Item                     | Name or value                                                                                                          | Where it is recorded                  |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| Cloudflare `account_id`  | `5e302dc6f0aa3537025b0e20b28ca23f` (not a secret)                                                                      | `wrangler.jsonc` files                |
| Landing Worker           | `sagas-landing`                                                                                                        | `apps/landing/wrangler.jsonc`         |
| Warmer Worker            | `sagas-db-warmer`                                                                                                      | `apps/db-warmer/wrangler.jsonc`       |
| Preview Worker           | `sagas-app-preview`                                                                                                    | `apps/web/wrangler.preview.jsonc`     |
| Public Worker            | `sagas-app` (not deployed yet)                                                                                         | `apps/web/wrangler.public.jsonc`      |
| Test Worker (deleted)    | `sagas-app-test`                                                                                                       | `apps/web/wrangler.test-worker.jsonc` |
| Hyperdrive configuration | `sagas-supabase`, ID `28a8d4b069ec4421aaede67c2e835519`                                                                | Wrangler files                        |
| Supabase project         | `sagas-project` in organisation "Sagas"                                                                                | #11, 9 Nov                            |
| Domain                   | `sagasproject.org` (landing), `test.` (preview), `app.` (public)                                                       | P6                                    |
| Local database           | `postgresql://sagas:sagas@127.0.0.1:5435/sagas_read`                                                                   | `apps/ui-api/docker-compose.yml`      |
| Workflows                | `ci.yml`, `deploy-landing.yml`, `deploy-app.yml`, `db-warmer.yml`, `p4-test-worker.yml`, `upstream-contract-watch.yml` | `.github/workflows/`                  |
| Release branches         | `release-1` (Civum/sagas#10, merged 6 Dec), `release-2` (`d371177`, Civum/sagas#15)                                    | The fork; #106                        |

## 7. Revision History

| Date       | Version | Description of change                                                                                                                                                                                                       | Author      | Approval              |
| ---------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- | --------------------- |
| 2026-12-02 | SIP 0.1 | First installation plan                                                                                                                                                                                                     | Ema Guillen | Pending               |
| 2026-12-02 | SIP 0.2 | Vocabulary: "account" replaced with the service or ownership meant (Michael's review, #88); Mapbox exception stated                                                                                                         | Ema Guillen | Pending               |
| 2026-12-11 | SIP 0.3 | Rebased on `05e6603` (course version 4.0): the preview is installed (§4.5.2), the public site's steps follow the README (§4.5.3), new repository settings, fixture reloads, check steps for place pages and `/contribute`   | Ema Guillen | Michael, #88 (11 Dec) |
| 2026-12-11 | SIP 0.4 | Rebased on `655e66c` (course version 5.0, the code of release 2): `/contribute`'s setting in the preview and the public site, and in the deploy check (§4.5.2, §4.5.3); release 2 sent; the order of the sponsor's switches | Ema Guillen | Pending               |
| 2026-12-11 | 0.5     | Moved to the playbook's Installation Guide template and renamed from the Software Installation Plan; document control fields added                                                                                          | Ema Guillen | Pending               |
