# Version Description Document — Version 3.0

| Document control | Value                                                                                                          |
| ---------------- | -------------------------------------------------------------------------------------------------------------- |
| Product          | Sagas experience layer (fork `byui-cse397/2026.3FallCSE397PCP_sagasCustomer`)                                  |
| Version          | 3.0 · course week 11                                                                                           |
| Cut              | End of Sunday 29 November 2026 (Mountain time)                                                                 |
| Commit           | `882ccaa046a013b8eb9fe17b20b99d839a38f019` (26 Nov 2026, "Merge pull request #82 from Civum/r1-release-story") |
| Previous version | [2.0](./VDD-2.0.md), `a2ed920`                                                                                 |
| Contract         | 2.7.2                                                                                                          |
| Status           | Released                                                                                                       |
| Standard         | MIL-STD-498 Software Version Description (DI-IPSC-81442), adapted                                              |

## 1. Scope

The map arrived: pins, a searchable list that follows the map area, and an
address search that moves the map. The app ran on Cloudflare for the first
time, on a temporary test Worker that reached the hosted database through
Hyperdrive. A warmer keeps the free database from pausing. Every page of the
app links to the contributor terms. The hosted database was loaded with the
fixtures.

## 2. Referenced documents

[SRS v0.2 §6.4](../Sagas-Experience-SRS-draft.md#64-versions-and-feature-allocation) ·
[STP](../STP.md) · [SIP](../SIP.md) · [SDD §11](../SDD.md#11-deployment-and-resource-view) ·
`apps/web/CHANGELOG.md` · [index](./README.md)

## 3. Version description

### 3.1 Inventory of materials released

| Item                  | Where                                                              |
| --------------------- | ------------------------------------------------------------------ |
| Source                | The fork at the commit above                                       |
| Landing page, live    | `sagasproject.org`                                                 |
| Database warmer, live | Worker `sagas-db-warmer`, deployed 21 Nov, every six hours         |
| Hyperdrive            | Configuration `sagas-supabase`, created 20 Nov                     |
| Hosted database       | Fixtures loaded 24 Nov (24 rows in `public.experience_read_model`) |
| Test Worker           | `sagas-app-test`, run 21 and 25 Nov, then deleted; results on #34  |
| Documents             | Decision 0004 (address search), `DE13-BRAND-DESIGN.md`             |

### 3.2 Inventory of software contents

| Part                                   | At this version                                                                                                                                                        |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `apps/web`                             | Next.js `^16.4.6`; routes `/`, `/dev` (now behind `SAGAS_DEV_SANDBOX`), `/terms`, `/api/sites`, `/api/test-worker/connection`; Worker entry `src/cloudflare/worker.ts` |
| `apps/landing`                         | Unchanged in behaviour                                                                                                                                                 |
| `apps/db-warmer`                       | New                                                                                                                                                                    |
| `packages/terms`                       | New: renders `docs/TERMS.md`                                                                                                                                           |
| `packages/mock-apis`, `packages/brand` | Arrived from upstream; not yet mounted or used                                                                                                                         |
| Workflows                              | `ci.yml`, `deploy-landing.yml`, `db-warmer.yml` (new), `p4-test-worker.yml` (new, temporary), `upstream-contract-watch.yml`                                            |

### 3.3 Changes installed

**Stories**

| PR  | Merged | By      | Story                  | Change                                                                                                                                                                                                               |
| --- | ------ | ------- | ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| #64 | 16 Nov | Michael | De12                   | Contributor terms page, rendered safely from `docs/TERMS.md`                                                                                                                                                         |
| #56 | 19 Nov | Sam     | M1, M2, B2, part of M3 | Mapbox map fitted to the places, keyboard-operable pins; searchable list; "Filter to map area" / "Show all places"; address search with Search Box sessions; provisional documentation symbols; list without a token |
| #66 | 20 Nov | Ema     | P4                     | Test Worker for the full app through OpenNext and Hyperdrive; `/dev` behind a setting                                                                                                                                |
| #70 | 20 Nov | Ema     | P4                     | The test Worker is deleted through the API                                                                                                                                                                           |
| #74 | 21 Nov | Ema     | P8                     | Database warmer: read-only query every six hours through Hyperdrive                                                                                                                                                  |
| #71 | 21 Nov | Michael | De12                   | A footer link to the terms on every page of the app                                                                                                                                                                  |
| #72 | 22 Nov | Michael | De13                   | Brand design record (palette, logo, type); tokens not yet applied                                                                                                                                                    |

**Operational milestones** (outside a merge to `main`, with their evidence):

| Date       | By  | Story | Milestone                                                          | Evidence           |
| ---------- | --- | ----- | ------------------------------------------------------------------ | ------------------ |
| 21, 25 Nov | Ema | P4    | Test Worker runs against the hosted database through Hyperdrive    | Runs linked on #34 |
| 22 Nov     | Ema | P8    | Two scheduled warmer runs recorded                                 | #73                |
| 24 Nov     | Ema | Da4   | Fixtures loaded into the hosted database with Da2's seed (24 rows) | #34, 25 Nov        |

**Platform and documents:** sponsor backlog changes (#68 search never by
address, M8, Da12, P9, P10, E1; #76 finishing-the-semester stories; #82 R1).

**Upstream syncs:** #69 (contract 2.7.1, a comment on `collection`), #78
(contract 2.7.2, a comment on `claimScore`). Both are documentation changes in
the contract.

**Visible changes** (`apps/web/CHANGELOG.md`): the terms open from the app's
footer (14 Nov entry); the map and searchable list (16 Nov entry); a terms
link on every page, including the not-found page (21 Nov).

### 3.4 Adaptation data

| Setting                    | Where                                  | Value at this version                             |
| -------------------------- | -------------------------------------- | ------------------------------------------------- |
| `CLOUDFLARE_API_TOKEN`     | Repository secret                      | Set; also deploys the warmer and the test Worker  |
| `SUPABASE_DATABASE_URL`    | Repository secret                      | New; read only by `p4-test-worker.yml`            |
| `LANDING_DEPLOY_ENABLED`   | Repository variable                    | `true`                                            |
| `HYPERDRIVE` binding       | Wrangler files                         | `sagas-supabase`                                  |
| `SAGAS_DEV_SANDBOX`        | Environment                            | New; off in a production build unless `on`        |
| `NEXT_PUBLIC_MAPBOX_TOKEN` | Local `.env`                           | Each person's own public token; now draws the map |
| `DATABASE_URL`             | Local `.env`; Worker gets Hyperdrive's | Local database by default                         |

### 3.5 Related documents

Decision [0004](../../apps/web/docs/decisions/0004-address-search.md);
[`apps/db-warmer/README.md`](../../apps/db-warmer/README.md); P4 results on
[#34](https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/34);
`DE13-BRAND-DESIGN.md`.

### 3.6 Installation instructions

```bash
git checkout 882ccaa046a013b8eb9fe17b20b99d839a38f019
pnpm install
```

Then [SIP §3](../SIP.md#3-a-developers-machine); add your Mapbox token to see
the map. The warmer and the hosted database: [SIP §6–§7](../SIP.md#6-the-hosted-database-and-hyperdrive).

### 3.7 Possible problems and known errors

- **D-01:** the list's search matches a place's address and the list shows it.
  The sponsor asked for the fix on #67 (20 Nov); it is open.
- **D-02:** each full `Site`, with its address and exact coordinates, reaches
  the browser, and pins sit at those coordinates. Harmless with invented
  fixtures; must be fixed before real place data (STP TC-MAP-09).
- **K-01:** pins and list entries link to `/sites/<slug>`, which does not exist
  until M4.
- On Workers Free, `/dev` used about 14 ms of CPU per request against a 10 ms
  limit (25 Nov); `/` about 7 ms. The sponsor chose to stay on Free.
- Final map icons and the brand tokens are not applied yet.
- The test Worker's files remain in the fork until their clean-up pull
  request.

## 4. Verification

| Check                           | Result                        |
| ------------------------------- | ----------------------------- |
| CI at the commit                | Passed                        |
| Landing deploy at the commit    | Passed                        |
| Test Worker (STP TC-PLT-05)     | Passed, 21 and 25 Nov         |
| Warmer (STP TC-PLT-06)          | Passed, 22 Nov (two runs)     |
| Hosted fixtures (STP TC-DAT-03) | Passed, 25 Nov                |
| Other STP manual cases          | Not recorded for this version |

## 5. Change record

| Date       | Change                                         |
| ---------- | ---------------------------------------------- |
| 2026-12-02 | Written after the cut, from the fork's history |
