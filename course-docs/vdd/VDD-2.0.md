# Version Description Document — Version 2.0

| Document control | Value                                                                                      |
| ---------------- | ------------------------------------------------------------------------------------------ |
| Product          | Sagas experience layer (fork `byui-cse397/2026.3FallCSE397PCP_sagasCustomer`)              |
| Version          | 2.0 · course week 9                                                                        |
| Cut              | End of Sunday 15 November 2026 (Mountain time)                                             |
| Commit           | `a2ed9205356a9f76887d7eb9e8a3d632c393be2d` (13 Nov 2026, "Sync upstream 2026 11 13 (#63)") |
| Previous version | [1.0](./VDD-1.0.md), `3e40453`                                                             |
| Contract         | 2.7.0                                                                                      |
| Status           | Released                                                                                   |
| Standard         | MIL-STD-498 Software Version Description (DI-IPSC-81442), adapted                          |

## 1. Scope

Phrases in a narrative passage now open the claims behind them, and `/dev`
steps through t0 to t3. The seed loads any Postgres database. Hosting for the
full app was decided (Cloudflare Workers) and the app moved to Next.js 16 to
prepare for it. The contract moved from 2.4.0 to 2.7.0.

## 2. Referenced documents

[SRS v0.2 §6.4](../Sagas-Experience-SRS-draft.md#64-versions-and-feature-allocation) ·
[STP](../STP.md) · [SIP](../SIP.md) · `apps/web/CHANGELOG.md` · [index](./README.md)

## 3. Version description

### 3.1 Inventory of materials released

| Item               | Where                                                                                                                         |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| Source             | The fork at the commit above                                                                                                  |
| Landing page, live | `sagasproject.org`, redeployed on each merge                                                                                  |
| Hosted database    | Supabase `sagas-project`, created by the sponsor on 8–9 Nov; empty of the layer's data                                        |
| Documents          | P4 proposal (approved 8 Nov), decision 0002 (proposed), decision 0003, De7–De10 design records, `AGENTS.md` at contract 2.7.0 |

### 3.2 Inventory of software contents

| Part                               | At this version                                                     |
| ---------------------------------- | ------------------------------------------------------------------- |
| `apps/web`                         | Next.js `^16.4.6` (locked 16.4.6); routes `/`, `/dev`, `/api/sites` |
| `apps/landing`                     | Unchanged in behaviour; tap target enlarged (#47)                   |
| `packages/read-model`              | Seed reads every site and state from the fixture index (Da2)        |
| `apps/db-warmer`, `packages/terms` | Not yet present                                                     |
| Workflows                          | `ci.yml`, `deploy-landing.yml`, `upstream-contract-watch.yml`       |

### 3.3 Changes installed

**Stories**

| PR  | Merged | By      | Story    | Change                                                                                                |
| --- | ------ | ------- | -------- | ----------------------------------------------------------------------------------------------------- |
| #47 | 3 Nov  | Michael | De7–De10 | Component designs, older-reader review record, invented preview copy, map-first entry (decision 0002) |
| #45 | 4 Nov  | Zane    | Da2      | Seed any Postgres database from the fixture index; idempotent, one row per site and state             |
| #33 | 4 Nov  | Canon   | N2, N3   | A phrase opens its claims, strongest first, extensions nested, words highlighted; `/dev` steps t0–t3  |
| #50 | 5 Nov  | Michael | De7–De10 | Changelog line for the larger "How it works" tap target                                               |
| #42 | 7 Nov  | Ema     | P4       | Full-app hosting proposal; the sponsor chose Cloudflare on 8 Nov                                      |
| #62 | 13 Nov | Ema     | P4 (#61) | `apps/web` moves to Next.js 16 (decision 0003); no application code changed                           |

**Platform and documents:** `AGENTS.md` updated to contract 2.7.0 (#58);
backlog ownership (#57); sponsor backlog batches (#51 sprint three second
batch, #54 Da8 rewritten and P8, #55 D2 as the explore screen, #59 sprint three
third batch).

**Upstream syncs:** #49 (contract 2.6.0: a claim's edge is its `relation` and
`target`; transcripts and translations are records), #53 (contract 2.7.0:
`graphState` keeps `asOf`, loses `stateId` and `label`), #63. Contract 2.5.0
(details as excerpts, references) arrived with #49.

**Visible changes** (`apps/web/CHANGELOG.md`): a phrase in a corner shop
passage shows the claims behind it, and `/dev` marks and steps through t0–t3
(28 Oct entry, merged 4 Nov); the landing page's "How it works" link is
taller on a phone (3 Nov).

### 3.4 Adaptation data

Unchanged from [1.0](./VDD-1.0.md#34-adaptation-data). `DATABASE_URL` can now
point the seed at any Postgres database.

### 3.5 Related documents

[P4 proposal](../../apps/web/docs/proposals/P4-full-app-hosting-proposal.md);
decisions [0002](../../apps/web/docs/decisions/0002-full-app-home.md) and
[0003](../../apps/web/docs/decisions/0003-move-to-nextjs-16.md); `DE7-COMPONENT-DESIGN.md` (updated),
`DE8-OLDER-READER-REVIEW.md`, `DE9-FULL-APP-LINK-DRAFT.md`.

### 3.6 Installation instructions

```bash
git checkout a2ed9205356a9f76887d7eb9e8a3d632c393be2d
pnpm install    # Next.js 16 changed the lockfile
```

Then [SIP §3](../SIP.md#3-a-developers-machine), and re-run `db:seed` (the
contract changed).

### 3.7 Possible problems and known errors

- With a Mapbox token, the map area still shows a placeholder (M1 was in
  review as #56). Without a token, the list shows.
- The app was not hosted; the test Worker came in 3.0.
- Expect lockfile conflicts on upstream syncs until upstream also moves to
  Next.js 16 (sponsor, 8 Nov).
- Da1's data-model note still not written (#26). De4–De6 approved on 2 Nov but
  not published on the landing page.

## 4. Verification

| Check                        | Result                        |
| ---------------------------- | ----------------------------- |
| CI at the commit             | Passed                        |
| Landing deploy at the commit | Passed                        |
| STP manual cases             | Not recorded for this version |

## 5. Change record

| Date       | Change                                         |
| ---------- | ---------------------------------------------- |
| 2026-12-02 | Written after the cut, from the fork's history |
