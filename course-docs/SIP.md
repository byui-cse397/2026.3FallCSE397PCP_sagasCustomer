# Software Installation Plan

## Sagas — Experience Layer

| Document control | Value                                                                                                          |
| ---------------- | -------------------------------------------------------------------------------------------------------------- |
| Course / team    | CSE 397; BYU–Idaho Experience team                                                                             |
| Version          | 0.2 — draft for team review                                                                                    |
| Prepared         | 2026-12-02                                                                                                     |
| Baseline         | Fork `main` at `c0cbc4e` (1 December 2026)                                                                     |
| Standard         | MIL-STD-498 Software Installation Plan (DI-IPSC-81428), adapted; IEEE has no installation-plan standard        |
| Related          | [SDD §11](./SDD.md#11-deployment-and-resource-view) · [STP](./STP.md) · [SDG](./SDG.md) · [Index](./README.md) |

## Contents

1. [Scope](#1-scope)
2. [Installation overview](#2-installation-overview)
3. [A developer's machine](#3-a-developers-machine)
4. [GitHub repository settings](#4-github-repository-settings)
5. [The landing page](#5-the-landing-page)
6. [The hosted database and Hyperdrive](#6-the-hosted-database-and-hyperdrive)
7. [The database warmer](#7-the-database-warmer)
8. [The full app](#8-the-full-app)
9. [After the semester](#9-after-the-semester)
10. [Inventory](#10-inventory)
11. [Change record](#11-change-record)

## 1. Scope

How to install and run each part of the experience layer: on a developer's
machine, in GitHub Actions, and on the sponsor's Cloudflare. Each
section says what is already installed, how to install or redeploy it, how to
check it, and how to roll it back. Where a part's own README has the full
steps, this plan summarizes them and links there, so there is one place to
keep up to date.

## 2. Installation overview

| Part              | Where it is installed                                      | Who can install it                                     | State (2 Dec)     |
| ----------------- | ---------------------------------------------------------- | ------------------------------------------------------ | ----------------- |
| Development setup | Each developer's machine                                   | Anyone                                                 | —                 |
| CI                | GitHub Actions in the fork                                 | Automatic on every pull request and merge              | Running           |
| Landing page      | Worker `sagas-landing`, `sagasproject.org`                 | The pipeline, after every merge                        | Live since 19 Oct |
| Hosted database   | Supabase project `sagas-project`                           | The sponsor (owner); developers can read and load data | Running           |
| Hyperdrive        | Configuration `sagas-supabase` on the sponsor's Cloudflare | People the sponsor made Workers or Hyperdrive admins   | Running           |
| Database warmer   | Worker `sagas-db-warmer`                                   | The pipeline, run by hand                              | Running           |
| Full app preview  | `test.sagasproject.org`                                    | A P7 pipeline                                          | Planned, 7 Dec    |
| Full app, public  | `app.sagasproject.org`                                     | Upstream's pipeline (P12)                              | Week of 14 Dec    |

**Who to contact.** The sponsor owns every shared project service and does
every sign-up and purchase for them; the one exception is each developer's own
free Mapbox token (§3.2). Ask in [issue #11](https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11).
Within the team, the Platform workstream (Ema this semester) owns pipelines and
hosting.

**Security.** Secrets live only as GitHub repository secrets, Worker secrets
or the Hyperdrive configuration. Never put a token or the hosted connection
string in a file, a commit, an issue, a chat or a log, and never export the
hosted connection string in a shell (`AGENTS.md`, "The hosted database").

## 3. A developer's machine

### 3.1 Prerequisites

| Tool           | Version                                   | Check            |
| -------------- | ----------------------------------------- | ---------------- |
| Node.js        | 22.10 or later (`.nvmrc` says 22)         | `node --version` |
| pnpm           | 9                                         | `pnpm --version` |
| Docker Desktop | Current; must be running for the database | `docker info`    |
| Git            | Any recent                                | `git --version`  |

On Windows, WSL (Ubuntu) works well. `SETUP.md` at the repository root has
the macOS, Windows and Ubuntu details.

### 3.2 Steps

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

### 3.3 Check it

- `http://localhost:3000/` shows six places and the corner shop's article.
- `http://localhost:3000/dev` shows the fixture history control.
- The five CI commands in `AGENTS.md` ("Before every commit") pass.

### 3.4 When something is wrong

| Symptom                                                                                       | Fix                                                                       |
| --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| "Experience database not reachable"                                                           | Start Docker, then `db:up` and `db:seed`, then restart `pnpm dev:web`     |
| Changes to the data do not show                                                               | Restart `pnpm dev:web` after every seed; the read model loads at start-up |
| Data is stale after pulling an upstream sync                                                  | Run `db:seed` again, then restart                                         |
| `connect ECONNREFUSED ::1`, Turbo replaying a pass, an environment variable that does nothing | `docs/DEBUGGING.md`                                                       |
| Start over with an empty database                                                             | `pnpm --filter @sagas/ui-api db:reset`, then `db:up` and `db:seed`        |

## 4. GitHub repository settings

Already in place in the fork. A new fork or a new team needs the same.

| Setting                           | Value                                                                                           | Set by                       |
| --------------------------------- | ----------------------------------------------------------------------------------------------- | ---------------------------- |
| Actions                           | Enabled for the fork                                                                            | Maintainer                   |
| Required check on `main`          | CI's `check` job must pass, with one approval, and the branch must be up to date before a merge | Instructor (admin)           |
| Merge methods                     | Squash for features; merge commits allowed for upstream syncs                                   | Instructor (admin)           |
| Secret `CLOUDFLARE_API_TOKEN`     | The sponsor's token, Workers only; expires at the end of the semester                           | Maintainer, from the sponsor |
| Secret `SUPABASE_DATABASE_URL`    | The hosted transaction-pooler string, used by the P4 test workflow                              | Maintainer, from the sponsor |
| Variable `LANDING_DEPLOY_ENABLED` | `true` (deploys on); unset means dry runs only                                                  | Maintainer                   |
| Secrets and variables for P13     | The test bucket's keys, saved 23 Nov; no workflow reads them yet                                | Maintainer, from the sponsor |

## 5. The landing page

Full steps: "Deploying" in [`apps/landing/README.md`](../apps/landing/README.md).

- **Installed:** Worker `sagas-landing` (static assets from `apps/landing/dist`),
  connected by the sponsor to `sagasproject.org`, with `www` redirecting.
  Cloudflare's own Git publishing stays off.
- **Redeploy:** merge to `main`. After CI passes, `deploy-landing.yml` runs
  `build --release` and `wrangler deploy`. It publishes only the newest commit
  on `main`, and the release build refuses unapproved or changed copy.
- **Changing words on the page:** needs a new sponsor approval and a new copy
  fingerprint in `src/content.ts` ("How copy gets onto the page" in the README).
- **Check:** [STP TC-PLT-02 and TC-PLT-03](./STP.md#61-platform).
- **Roll back:** revert the pull request and merge; the pipeline publishes the
  previous content. Faster, through the sponsor: Cloudflare → `sagas-landing` →
  Deployments → Rollback, followed by the revert. To stop deploys, unset
  `LANDING_DEPLOY_ENABLED`; that does not take the page down.

## 6. The hosted database and Hyperdrive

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
  [STP TC-DAT-03](./STP.md#62-data) (24 rows).

- **If it pauses:** a Free project pauses after about a week without activity,
  and only the sponsor can resume it from the Supabase dashboard. The warmer
  (§7) prevents this.

## 7. The database warmer

Full steps: [`apps/db-warmer/README.md`](../apps/db-warmer/README.md).

- **Installed:** Worker `sagas-db-warmer`, no public address, Cron Trigger
  `17 */6 * * *` (UTC), bound to `sagas-supabase`. It has no secret of its own.
- **Redeploy:** Actions → "Database warmer" → Run workflow on `main` with
  `deploy`. Merging does not deploy it. The run checks that Cloudflare holds the
  schedule in `wrangler.jsonc`.
- **Check:** [STP TC-PLT-06](./STP.md#61-platform).
- **Turn off:** delete the Cron Trigger in the dashboard (it returns on the
  next deploy), or set `"crons": []` in a pull request and deploy, or run the
  workflow with `delete`. Once it is off, the database pauses after about a week.
- **Run locally** against the local database: the README's "Run it locally".

## 8. The full app

### 8.1 What exists

- `apps/web` builds for Workers with OpenNext (`@opennextjs/cloudflare`). The
  Worker entry `apps/web/src/cloudflare/worker.ts` gives the app Hyperdrive's
  string as `DATABASE_URL`.
- The P4 test Worker (`sagas-app-test`, `workers.dev` only, fixture data) was
  deployed and deleted through `p4-test-worker.yml`. Its files are temporary;
  the workflow's header lists what to remove.

### 8.2 The preview (P7 and P6, planned for 7 December)

What P7 must install, from the backlog and the sponsor's answers:

1. A workflow that builds `apps/web` with OpenNext and deploys it as its own
   Worker on the sponsor's Cloudflare, from merges to `main`, with the Hyperdrive
   binding `HYPERDRIVE` → `sagas-supabase`.
2. The Mapbox token as a GitHub Actions setting given to the build as
   `NEXT_PUBLIC_MAPBOX_TOKEN`: a team member's public token with no secret
   scopes, limited to `test.sagasproject.org` if Mapbox allows.
3. `SAGAS_DEV_SANDBOX=on` for the preview, as `apps/web/README.md` plans; the
   public site leaves it unset.
4. Once the app answers on its `workers.dev` address, tag the sponsor on #11;
   he attaches `test.sagasproject.org` to the Worker. The token cannot change
   domains.
5. A README section on how to roll back, as for the landing page.

The detailed steps go here when P7 merges. Check with
[STP TC-PLT-10](./STP.md#61-platform).

### 8.3 The public site (P12)

Upstream deploys `sagasproject.org` and `app.sagasproject.org` from
`Civum/sagas`. The deploy workflows go upstream in release 2 (9 Dec), with the
secrets they need named, never valued; the sponsor adds the secrets and a
production deploy key upstream, runs the first deploy in the week of 14 Dec,
and attaches `app.sagasproject.org`. Each H1 hand-off note says how to deploy
from upstream and how to roll back.

## 9. After the semester

| Item                                         | What happens                                                                             |
| -------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `CLOUDFLARE_API_TOKEN` in the fork           | Expires. The fork can no longer deploy; dashboard actions still work for the sponsor     |
| Team members' Cloudflare and Supabase access | The sponsor removes it                                                                   |
| `sagas-landing`, `sagas-db-warmer`           | Keep running on the sponsor's Cloudflare; they do not depend on the fork                 |
| Deploys                                      | From upstream only (P12)                                                                 |
| A new team                                   | Forks again, follows §3 and §4, and asks the sponsor for a new token and database access |

## 10. Inventory

| Item                     | Name or value                                                                                        | Where it is recorded                  |
| ------------------------ | ---------------------------------------------------------------------------------------------------- | ------------------------------------- |
| Cloudflare `account_id`  | `5e302dc6f0aa3537025b0e20b28ca23f` (not a secret)                                                    | `wrangler.jsonc` files                |
| Landing Worker           | `sagas-landing`                                                                                      | `apps/landing/wrangler.jsonc`         |
| Warmer Worker            | `sagas-db-warmer`                                                                                    | `apps/db-warmer/wrangler.jsonc`       |
| Test Worker (deleted)    | `sagas-app-test`                                                                                     | `apps/web/wrangler.test-worker.jsonc` |
| Hyperdrive configuration | `sagas-supabase`, ID `28a8d4b069ec4421aaede67c2e835519`                                              | Wrangler files                        |
| Supabase project         | `sagas-project` in organisation "Sagas"                                                              | #11, 9 Nov                            |
| Domain                   | `sagasproject.org` (landing), `test.` (preview), `app.` (public)                                     | P6                                    |
| Local database           | `postgresql://sagas:sagas@127.0.0.1:5435/sagas_read`                                                 | `apps/ui-api/docker-compose.yml`      |
| Workflows                | `ci.yml`, `deploy-landing.yml`, `db-warmer.yml`, `p4-test-worker.yml`, `upstream-contract-watch.yml` | `.github/workflows/`                  |

## 11. Change record

| Version | Date       | Change                                                                                                              | Approval |
| ------- | ---------- | ------------------------------------------------------------------------------------------------------------------- | -------- |
| 0.1     | 2026-12-02 | First installation plan                                                                                             | Pending  |
| 0.2     | 2026-12-02 | Vocabulary: "account" replaced with the service or ownership meant (Michael's review, #88); Mapbox exception stated | Pending  |
