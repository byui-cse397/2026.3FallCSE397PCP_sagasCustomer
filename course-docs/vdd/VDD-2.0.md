---
title: Version Description Document — Sagas experience layer 2.0
version: 1.1.0
status: In review
authors:
  - Ema Guillen (Platform), BYU–Idaho Experience team
last_updated: 2026-12-11
---

# Version Description Document

## Version Information

- Release version: 2.0
- Release owner/product: Student project. The Sagas experience layer, built by the BYU–Idaho CSE 397 Experience team for Civum (sponsor Stanton Dobson), in the fork `byui-cse397/2026.3FallCSE397PCP_sagasCustomer`
- Student-project version: Course version 2.0, course week 9
- Playbook baseline: VDD Template 0.2.0, `CSESWEngrPlaybook2026` `main`, `04-Project-Deliverables` at `53809dd`
- Codename: None
- Status: Released
- Theme or artifact focus: Phrases open their claims; a seed for any database; hosting decided; Next.js 16
- Cut: End of Sunday 15 November 2026 (Mountain time)
- Commit: `a2ed9205356a9f76887d7eb9e8a3d632c393be2d` (13 Nov 2026, "Sync upstream 2026 11 13 (#63)")
- Previous version: [1.0](./VDD-1.0.md), `3e40453`
- Contract: 2.7.0
- Upstream release: None

## Purpose

Phrases in a narrative passage now open the claims behind them, and `/dev`
steps through t0 to t3. The seed loads any Postgres database. Hosting for the
full app was decided (Cloudflare Workers) and the app moved to Next.js 16 to
prepare for it. The contract moved from 2.4.0 to 2.7.0.

It matters because a reader can now go from a sentence to the claims and
people behind it, and because the decisions the full app's hosting needed
(platform, framework version, one shared database) were made and recorded.

## Included Software and Artifacts

### Working software

| Item               | Where                                                                                  |
| ------------------ | -------------------------------------------------------------------------------------- |
| Source             | The fork at the commit above                                                           |
| Landing page, live | `sagasproject.org`, redeployed on each merge                                           |
| Hosted database    | Supabase `sagas-project`, created by the sponsor on 8–9 Nov; empty of the layer's data |
| `apps/web`         | Next.js `^16.4.6` (locked 16.4.6); routes `/`, `/dev`, `/api/sites`                    |
| `apps/landing`     | Unchanged in behaviour; tap target enlarged (#47)                                      |
| Workflows          | `ci.yml`, `deploy-landing.yml`, `upstream-contract-watch.yml`                          |

### Newly completed or updated artifacts

| Artifact                     | Where                                                                                                                                      |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `packages/read-model`        | Seed reads every site and state from the fixture index (Da2)                                                                               |
| P4 full-app hosting proposal | [`apps/web/docs/proposals/P4-full-app-hosting-proposal.md`](../../apps/web/docs/proposals/P4-full-app-hosting-proposal.md); approved 8 Nov |
| Decisions 0002 and 0003      | [0002](../../apps/web/docs/decisions/0002-full-app-home.md) (proposed), [0003](../../apps/web/docs/decisions/0003-move-to-nextjs-16.md)    |
| Design records               | `DE7-COMPONENT-DESIGN.md` (updated), `DE8-OLDER-READER-REVIEW.md`, `DE9-FULL-APP-LINK-DRAFT.md` (#47)                                      |
| `AGENTS.md`                  | At contract 2.7.0 (#58)                                                                                                                    |

### Inherited artifacts

| Artifact                                  | From                                                    |
| ----------------------------------------- | ------------------------------------------------------- |
| `packages/contracts`, `packages/fixtures` | Upstream, synced to contract 2.7.0 (#49, #53, #63)      |
| Everything listed in 1.0                  | [VDD 1.0](./VDD-1.0.md#included-software-and-artifacts) |
| `apps/db-warmer`, `packages/terms`        | Not yet present                                         |

### Settings

Unchanged from [1.0](./VDD-1.0.md#settings). `DATABASE_URL` can now point the
seed at any Postgres database.

### Installing this version

```bash
git checkout a2ed9205356a9f76887d7eb9e8a3d632c393be2d
pnpm install    # Next.js 16 changed the lockfile
```

Then [Installation Guide §3](../INSTALLATION-GUIDE.md#3-installation-procedure), and re-run `db:seed` (the
contract changed).

## Changes and Traceability

### Issues closed

#46 and #52 (contract watch: 2.5.0, 2.7.0); #48 (N2 and N3); #61 (the move to
Next.js 16).

### Stories

| PR  | Merged | By      | Approved by | Story    | Change                                                                                                |
| --- | ------ | ------- | ----------- | -------- | ----------------------------------------------------------------------------------------------------- |
| #47 | 3 Nov  | Michael | Ema         | De7–De10 | Component designs, older-reader review record, invented preview copy, map-first entry (decision 0002) |
| #45 | 4 Nov  | Zane    | Ema         | Da2      | Seed any Postgres database from the fixture index; idempotent, one row per site and state             |
| #33 | 4 Nov  | Canon   | Ema         | N2, N3   | A phrase opens its claims, strongest first, extensions nested, words highlighted; `/dev` steps t0–t3  |
| #50 | 5 Nov  | Michael | Ema         | De7–De10 | Changelog line for the larger "How it works" tap target                                               |
| #42 | 7 Nov  | Ema     | Michael     | P4       | Full-app hosting proposal; the sponsor chose Cloudflare on 8 Nov                                      |
| #62 | 13 Nov | Ema     | Michael     | P4 (#61) | `apps/web` moves to Next.js 16 (decision 0003); no application code changed                           |

### Platform, documents and upstream syncs

**Platform and documents:** `AGENTS.md` updated to contract 2.7.0 (#58,
approved by Michael); backlog ownership (#57, approved by Ema); sponsor
backlog batches (#51 sprint three second batch, #54 Da8 rewritten and P8, #55
D2 as the explore screen, #59 sprint three third batch; each approved by Ema).

**Upstream syncs:** #49 (contract 2.6.0: a claim's edge is its `relation` and
`target`; transcripts and translations are records; approved by Zane), #53
(contract 2.7.0: `graphState` keeps `asOf`, loses `stateId` and `label`;
approved by Canon), #63 (approved by Michael). Contract 2.5.0 (details as
excerpts, references) arrived with #49.

### Decisions

- Decision [0002](../../apps/web/docs/decisions/0002-full-app-home.md): the
  full app opens on the map and its list (proposed in #47; team review pending).
- Decision [0003](../../apps/web/docs/decisions/0003-move-to-nextjs-16.md):
  move to Next.js 16 this semester, in its own pull request (#62).
- P4: Cloudflare is the platform for every layer, starting on Workers Free
  (the sponsor, 8 Nov).

### Customer approvals

| Date    | What the sponsor decided or approved                                                                                              | Record                                          |
| ------- | --------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| 2 Nov   | De4–De6 approved with two wording changes; a temporary test Worker approved with fixture data and no route                        | [#11, 2 Nov][c2nov]                             |
| 6–7 Nov | The move to Next.js 16; Workers Paid acceptable if Workers hold the whole app; one Supabase project and one shared model          | [#11, 7 Nov][c7nov] (confirmed [7 Nov][c7novb]) |
| 8–9 Nov | Cloudflare for every layer, starting on Workers Free; the hosted database created (organisation "Sagas", project `sagas-project`) | [#11, 9 Nov][c9nov]; [9 Nov][c9novb]            |

### Visible changes

From `apps/web/CHANGELOG.md`: a phrase in a corner shop passage shows the
claims behind it, and `/dev` marks and steps through t0–t3 (28 Oct entry,
merged 4 Nov); the landing page's "How it works" link is taller on a phone
(3 Nov).

## Engineering Evidence

| Evidence                     | Link                                                                                                     | What it demonstrates                                                         |
| ---------------------------- | -------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Evidence index               | [Traceability record](../TRACEABILITY.md), [test summary](../MASTER-TEST-PLAN.md#test-summary-at-50)     | Each requirement's disposition and evidence at the documents' baseline (5.0) |
| CI at the commit             | [Run 43532423075][ci]                                                                                    | Fixture drift, typecheck, lint, acceptance and tests passed on `a2ed920`     |
| Landing deploy at the commit | [Run 43532570539][deploy]                                                                                | The landing page was published again from this commit                        |
| Reviews                      | [Stories](#stories) and [platform, documents and upstream syncs](#platform-documents-and-upstream-syncs) | Who approved each pull request before it merged                              |
| Customer approvals           | [Customer approvals](#customer-approvals)                                                                | The sponsor's written decisions in this version                              |
| Manual test cases            | Not recorded for this version                                                                            | Nothing: no manual results were written down at the time                     |
| Unresolved findings          | [Findings and Disposition](#findings-and-disposition)                                                    | What was known to be wrong at the cut                                        |

## Known Limitations

- With a Mapbox token, the map area still shows a placeholder (M1 was in
  review as #56). Without a token, the list shows.
- The app was not hosted; the test Worker came in 3.0.
- Expect lockfile conflicts on upstream syncs until upstream also moves to
  Next.js 16 (sponsor, 8 Nov).
- De4–De6 were approved on 2 Nov but not published on the landing page.

## Findings and Disposition

| ID       | Finding                                                                             | Owner | Impact                                                         | Rationale                                               | Authority         | Disposition | Target resolution                |
| -------- | ----------------------------------------------------------------------------------- | ----- | -------------------------------------------------------------- | ------------------------------------------------------- | ----------------- | ----------- | -------------------------------- |
| Da1 note | Da1's data-model note (events versus snapshots, where weight lives) was not written | Zane  | Readers of the read model have no written account of its shape | Da1 merged without it (#20); the note is tracked on #26 | Backlog story Da1 | Open        | Not set; still open at 5.0 (#26) |

## Review and Approval

| Item                    | Reviewer                        | Decision | Evidence                                                    | Date         |
| ----------------------- | ------------------------------- | -------- | ----------------------------------------------------------- | ------------ |
| Code in this version    | A teammate on each pull request | Approved | [Stories](#stories): approver per pull request              | 3–13 Nov     |
| Hosting (P4)            | Stanton Dobson (sponsor)        | Approved | [#11, 9 Nov][c9nov]                                         | 8–9 Nov 2026 |
| This document's content | Michael Lingard (product owner) | Approved | Review of #88                                               | 11 Dec 2026  |
| This document's layout  | A teammate                      | Pending  | The pull request that moved the VDDs to the course template | —            |

## Change record

| Version | Date       | Change                                                                                           |
| ------- | ---------- | ------------------------------------------------------------------------------------------------ |
| 1.0.0   | 2026-12-02 | Written after the cut, from the fork's history                                                   |
| 1.1.0   | 2026-12-11 | Moved to the course VDD template; approvers, issues, decisions and the sponsor's approvals added |

[c2nov]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-6572631996
[c7nov]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-6699564780
[c7novb]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-6699764717
[c9nov]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-6733027441
[c9novb]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-6733892555
[ci]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/actions/runs/43532423075
[deploy]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/actions/runs/43532570539
