# Version Description Document — Version 1.0

| Document control | Value                                                                                       |
| ---------------- | ------------------------------------------------------------------------------------------- |
| Product          | Sagas experience layer (fork `byui-cse397/2026.3FallCSE397PCP_sagasCustomer`)               |
| Version          | 1.0 · course week 7                                                                         |
| Cut              | End of Sunday 1 November 2026 (Mountain time)                                               |
| Commit           | `3e404538a902be73c3988fc0a5d05b1d42e45795` (30 Oct 2026, "Draft De4–De7 design work (#40)") |
| Previous version | None (fork baseline: upstream `e8e6789`, contract 2.1.0)                                    |
| Contract         | 2.4.0                                                                                       |
| Status           | Released                                                                                    |
| Standard         | MIL-STD-498 Software Version Description (DI-IPSC-81442), adapted                           |

## 1. Scope

The first course version. The landing page went live at `sagasproject.org`;
the full app read its data from Postgres for the first time; the corner shop
rendered as a narrative page; and the hosting for the landing page was decided
and deployed through a pipeline.

## 2. Referenced documents

[SRS v0.2 §6.4](../Sagas-Experience-SRS-draft.md#64-versions-and-feature-allocation) ·
[STP](../STP.md) · [SIP](../SIP.md) · `apps/web/CHANGELOG.md` · [index](./README.md)

## 3. Version description

### 3.1 Inventory of materials released

| Item               | Where                                                                                                     |
| ------------------ | --------------------------------------------------------------------------------------------------------- |
| Source             | The fork at the commit above                                                                              |
| Landing page, live | `sagasproject.org`, Worker `sagas-landing`, since 19 October                                              |
| Documents          | SRS v0.1, P2 proposal, decision 0001, `LANDING-PAGE-COPY.md`, `LANDING-PAGE-WIREFRAME.md`, De4–De7 drafts |

### 3.2 Inventory of software contents

| Part                               | At this version                                                      |
| ---------------------------------- | -------------------------------------------------------------------- |
| `apps/web`                         | Next.js `^15.1.6` (locked 15.5.23); routes `/`, `/dev`, `/api/sites` |
| `apps/landing`                     | New in this version                                                  |
| `apps/ui-api`                      | Local database (Docker, port 5435) and the read-model table          |
| `packages/read-model`              | Reads Postgres (Da1)                                                 |
| `apps/db-warmer`, `packages/terms` | Not yet present                                                      |
| Workflows                          | `ci.yml`, `deploy-landing.yml`, `upstream-contract-watch.yml`        |
| Toolchain                          | Node 22.10.0 (`.nvmrc`), pnpm 9                                      |

### 3.3 Changes installed

**Stories**

| PR  | Merged | By              | Story    | Change                                                                                 |
| --- | ------ | --------------- | -------- | -------------------------------------------------------------------------------------- |
| #7  | 9 Oct  | Ema             | P1       | Deploy workflow added, switched off until P3; CI runs on every pull request            |
| #8  | 9 Oct  | Ema             | P2       | Hosting and domain proposal (approved 9 Oct)                                           |
| #9  | 10 Oct | Michael         | De1, De2 | Landing page wireframe and first copy                                                  |
| #12 | 14 Oct | Ema, with Canon | P3-a     | Landing page shell in `apps/landing`, draft only; decision 0001                        |
| #18 | 16 Oct | Michael         | De2      | Revised copy, against the sponsor's brief                                              |
| #19 | 19 Oct | Ema             | P3-c     | Deploy with Wrangler after CI; dry run until the copy is approved                      |
| #22 | 19 Oct | Ema             | P3-b     | Revised copy shown as a draft                                                          |
| #24 | 19 Oct | Michael         | De2      | Label "Illustrative example, invented"                                                 |
| #25 | 19 Oct | Ema             | P3       | Copy approved and recorded; the page goes live                                         |
| #31 | 23 Oct | Canon           | N1       | The corner shop at t3 as a page: sections, records, both readings of the disputed date |
| #20 | 23 Oct | Zane            | Da1      | The read model reads Postgres; idempotent seed command                                 |
| #40 | 30 Oct | Michael         | De4–De7  | Draft passages and component designs                                                   |

**Platform and documents:** SRS v0.1 (#3); `AGENTS.md` (#1) and its CI
checklist (#37); team documents moved to `apps/web/docs` (#13); backlog
ownership (#14, #29, #36, #39); sponsor backlog batches (#28 sprint two, #38
sprint three first batch).

**Upstream syncs:** #10, #15, #16 (history repair), #23 (contract 2.3.0:
affirmations become `sounds_right` passovers; a dispute is a claim), #41
(contract 2.4.0: record choices, links as records, collections, time windows).

**Visible changes** (`apps/web/CHANGELOG.md`): the landing page built locally
as a draft (14 Oct); deploys dry-run on every merge (16 Oct); the revised copy
as a draft (16 Oct); the landing page live (19 Oct); the corner shop page with
its sections, records and both readings of the disputed date (23 Oct).

### 3.4 Adaptation data

| Setting                    | Where               | Value at this version                                |
| -------------------------- | ------------------- | ---------------------------------------------------- |
| `CLOUDFLARE_API_TOKEN`     | Repository secret   | Set (Workers only)                                   |
| `LANDING_DEPLOY_ENABLED`   | Repository variable | `true` since 19 October                              |
| `DATABASE_URL`             | Local `.env`        | `postgresql://sagas:sagas@127.0.0.1:5435/sagas_read` |
| `NEXT_PUBLIC_MAPBOX_TOKEN` | Local `.env`        | Optional; the map itself was not built yet           |

### 3.5 Related documents

Decision [0001](../../apps/web/docs/decisions/0001-landing-page-as-static-html.md);
[P2 proposal](../../apps/web/docs/proposals/P2-hosting-and-domain-proposal.md); SRS v0.1.

### 3.6 Installation instructions

```bash
git checkout 3e404538a902be73c3988fc0a5d05b1d42e45795
```

Then [SIP §3](../SIP.md#3-a-developers-machine): this version already needs the
local database (`db:up`, `db:seed`) before `pnpm dev:web`.

### 3.7 Possible problems and known errors

- With a Mapbox token, the map area shows a placeholder: the map was not built
  yet (M1). Without a token, the list shows.
- Da1's data-model note (events versus snapshots, where weight lives) was not
  written (#26).
- The full app was not hosted anywhere; P4 started 29 Oct.
- De4–De7 passages were drafts, not on the page.

## 4. Verification

| Check                        | Result                        |
| ---------------------------- | ----------------------------- |
| CI at the commit             | Passed                        |
| Landing deploy at the commit | Passed                        |
| Live landing page            | Up since 19 October           |
| STP manual cases             | Not recorded for this version |

## 5. Change record

| Date       | Change                                         |
| ---------- | ---------------------------------------------- |
| 2026-12-02 | Written after the cut, from the fork's history |
