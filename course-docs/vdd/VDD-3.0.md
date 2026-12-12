---
title: Version Description Document — Sagas experience layer 3.0
version: 1.1.0
status: In review
authors:
  - Ema Guillen (Platform), BYU–Idaho Experience team
last_updated: 2026-12-11
---

# Version Description Document

## Version Information

- Release version: 3.0
- Release owner/product: Student project. The Sagas experience layer, built by the BYU–Idaho CSE 397 Experience team for Civum (sponsor Stanton Dobson), in the fork `byui-cse397/2026.3FallCSE397PCP_sagasCustomer`
- Student-project version: Course version 3.0, course week 11
- Playbook baseline: VDD Template 0.2.0, `CSESWEngrPlaybook2026` `main`, `04-Project-Deliverables` at `53809dd`
- Codename: None
- Status: Released
- Theme or artifact focus: The map and search; the app on Cloudflare for the first time; the database warmer; the terms page
- Cut: End of Sunday 29 November 2026 (Mountain time)
- Commit: `882ccaa046a013b8eb9fe17b20b99d839a38f019` (26 Nov 2026, "Merge pull request #82 from Civum/r1-release-story")
- Previous version: [2.0](./VDD-2.0.md), `a2ed920`
- Contract: 2.7.2
- Upstream release: None (release 1 was sent on 2 December, in 4.0's window)

## Purpose

The map arrived: pins, a searchable list that follows the map area, and an
address search that moves the map. The app ran on Cloudflare for the first
time, on a temporary test Worker that reached the hosted database through
Hyperdrive. A warmer keeps the free database from pausing. Every page of the
app links to the contributor terms. The hosted database was loaded with the
fixtures.

It matters because it proved the hosting plan: the app can run on Workers Free
against the shared database, with data the sponsor can check. It also made
places findable on a map without exposing where anyone lives, a rule the
sponsor set in this version.

## Included Software and Artifacts

### Working software

| Item                  | Where                                                                                                                                                                  |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Source                | The fork at the commit above                                                                                                                                           |
| Landing page, live    | `sagasproject.org`                                                                                                                                                     |
| Database warmer, live | Worker `sagas-db-warmer`, deployed 21 Nov, every six hours                                                                                                             |
| Hyperdrive            | Configuration `sagas-supabase`, created 20 Nov                                                                                                                         |
| Hosted database       | Fixtures loaded 24 Nov (24 rows in `public.experience_read_model`)                                                                                                     |
| Test Worker           | `sagas-app-test`, run 21 and 25 Nov, then deleted; results on #34                                                                                                      |
| `apps/web`            | Next.js `^16.4.6`; routes `/`, `/dev` (now behind `SAGAS_DEV_SANDBOX`), `/terms`, `/api/sites`, `/api/test-worker/connection`; Worker entry `src/cloudflare/worker.ts` |
| `apps/landing`        | Unchanged in behaviour                                                                                                                                                 |
| `apps/db-warmer`      | New                                                                                                                                                                    |
| Workflows             | `ci.yml`, `deploy-landing.yml`, `db-warmer.yml` (new), `p4-test-worker.yml` (new, temporary), `upstream-contract-watch.yml`                                            |

### Newly completed or updated artifacts

| Artifact            | Where                                                                             |
| ------------------- | --------------------------------------------------------------------------------- |
| `packages/terms`    | New: renders `docs/TERMS.md`                                                      |
| Decision 0004       | [Address search](../../apps/web/docs/decisions/0004-address-search.md)            |
| Warmer guide        | [`apps/db-warmer/README.md`](../../apps/db-warmer/README.md)                      |
| Brand design record | `DE13-BRAND-DESIGN.md` (#72)                                                      |
| P4 results          | [#34](https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/34) |

### Inherited artifacts

| Artifact                                  | From                                                    |
| ----------------------------------------- | ------------------------------------------------------- |
| `packages/contracts`, `packages/fixtures` | Upstream, synced to contract 2.7.2 (#69, #78)           |
| `packages/mock-apis`, `packages/brand`    | Arrived from upstream; not yet mounted or used          |
| Everything listed in 2.0                  | [VDD 2.0](./VDD-2.0.md#included-software-and-artifacts) |

### Settings

| Setting                    | Where                                  | Value at this version                             |
| -------------------------- | -------------------------------------- | ------------------------------------------------- |
| `CLOUDFLARE_API_TOKEN`     | Repository secret                      | Set; also deploys the warmer and the test Worker  |
| `SUPABASE_DATABASE_URL`    | Repository secret                      | New; read only by `p4-test-worker.yml`            |
| `LANDING_DEPLOY_ENABLED`   | Repository variable                    | `true`                                            |
| `HYPERDRIVE` binding       | Wrangler files                         | `sagas-supabase`                                  |
| `SAGAS_DEV_SANDBOX`        | Environment                            | New; off in a production build unless `on`        |
| `NEXT_PUBLIC_MAPBOX_TOKEN` | Local `.env`                           | Each person's own public token; now draws the map |
| `DATABASE_URL`             | Local `.env`; Worker gets Hyperdrive's | Local database by default                         |

### Installing this version

```bash
git checkout 882ccaa046a013b8eb9fe17b20b99d839a38f019
pnpm install
```

Then [Installation Guide §3](../INSTALLATION-GUIDE.md#3-installation-procedure); add your Mapbox token to see
the map. The warmer and the hosted database: [Installation Guide §4.3–§4.4](../INSTALLATION-GUIDE.md#43-the-hosted-database-and-hyperdrive).

## Changes and Traceability

### Issues closed

#44 (Da2); #65 and #77 (contract watch: 2.7.1, 2.7.2); #73 (P8).

### Stories

| PR  | Merged | By      | Approved by | Story                  | Change                                                                                                                                                                                                               |
| --- | ------ | ------- | ----------- | ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| #64 | 16 Nov | Michael | Ema         | De12                   | Contributor terms page, rendered safely from `docs/TERMS.md`                                                                                                                                                         |
| #56 | 19 Nov | Sam     | Ema         | M1, M2, B2, part of M3 | Mapbox map fitted to the places, keyboard-operable pins; searchable list; "Filter to map area" / "Show all places"; address search with Search Box sessions; provisional documentation symbols; list without a token |
| #66 | 20 Nov | Ema     | Michael     | P4                     | Test Worker for the full app through OpenNext and Hyperdrive; `/dev` behind a setting                                                                                                                                |
| #70 | 20 Nov | Ema     | Michael     | P4                     | The test Worker is deleted through the API                                                                                                                                                                           |
| #74 | 21 Nov | Ema     | Michael     | P8                     | Database warmer: read-only query every six hours through Hyperdrive                                                                                                                                                  |
| #71 | 21 Nov | Michael | Ema         | De12                   | A footer link to the terms on every page of the app                                                                                                                                                                  |
| #72 | 22 Nov | Michael | Ema         | De13                   | Brand design record (palette, logo, type); tokens not yet applied                                                                                                                                                    |

### Operational milestones

| Date       | By  | Story | Milestone                                                          | Evidence           |
| ---------- | --- | ----- | ------------------------------------------------------------------ | ------------------ |
| 21, 25 Nov | Ema | P4    | Test Worker runs against the hosted database through Hyperdrive    | Runs linked on #34 |
| 22 Nov     | Ema | P8    | Two scheduled warmer runs recorded                                 | #73                |
| 24 Nov     | Ema | Da4   | Fixtures loaded into the hosted database with Da2's seed (24 rows) | #34, 25 Nov        |

### Platform, documents and upstream syncs

**Platform and documents:** sponsor backlog changes (#68 search never by
address, M8, Da12, P9, P10, E1, approved by Michael; #76
finishing-the-semester stories and #82 R1, each approved by Ema).

**Upstream syncs:** #69 (contract 2.7.1, a comment on `collection`) and #78
(contract 2.7.2, a comment on `claimScore`), each approved by Michael. Both
are documentation changes in the contract.

### Decisions

- Decision [0004](../../apps/web/docs/decisions/0004-address-search.md):
  address search only moves the map, with Mapbox's free tier and each
  person's own token; approved by the sponsor on #67.
- The fork publishes to `test.sagasproject.org`; the public app deploys from
  upstream to `app.sagasproject.org` (#76).
- The app stays on Workers Free, sized for a handful of visitors (#11,
  25–27 Nov).

### Customer approvals

| Date      | What the sponsor decided or approved                                                                                                                        | Record                                  |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| 17–20 Nov | Access to the Cloudflare account for Ema; Supabase's CA certificate uploaded for Hyperdrive; the keep-alive job given priority after the database paused    | [#11, 18 Nov][c18nov]; [20 Nov][c20nov] |
| 20 Nov    | Search by a place's names only, never its address; address search only moves the map; never store search results; each place shown inside its neighbourhood | [#67, 20 Nov][c67]; #68                 |
| 21–22 Nov | The landing footer link "Contributor terms"; the brand assets, palette, type and "Sponsored by Civum, Inc."                                                 | [#11, 22 Nov][c22nov]; [#75][c75]       |
| 25–27 Nov | Stay on Workers Free; size for a handful of visitors; measure a single place's page; try OpenNext's cache before the R2 cache                               | [#11, 25 Nov][c25nov]; [27 Nov][c27nov] |

### Visible changes

From `apps/web/CHANGELOG.md`: the terms open from the app's footer (14 Nov
entry); the map and searchable list (16 Nov entry); a terms link on every
page, including the not-found page (21 Nov).

## Engineering Evidence

| Evidence                     | Link                                                                                                     | What it demonstrates                                                         |
| ---------------------------- | -------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Evidence index               | [Traceability record](../TRACEABILITY.md), [test summary](../MASTER-TEST-PLAN.md#test-summary-at-50)     | Each requirement's disposition and evidence at the documents' baseline (5.0) |
| CI at the commit             | [Run 45935207855][ci]                                                                                    | Fixture drift, typecheck, lint, acceptance and tests passed on `882ccaa`     |
| Landing deploy at the commit | [Run 45935334191][deploy]                                                                                | The landing page was published again from this commit                        |
| Test Worker (TC-PLT-05)      | [#34](https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/34), 21 and 25 Nov         | Passed: the app on Workers reached the hosted database through Hyperdrive    |
| Warmer (TC-PLT-06)           | [#73](https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/73), 22 Nov                | Passed: two scheduled runs                                                   |
| Hosted fixtures (TC-DAT-03)  | [#34](https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/34), 25 Nov                | Passed: 24 rows loaded with Da2's seed                                       |
| Reviews                      | [Stories](#stories) and [platform, documents and upstream syncs](#platform-documents-and-upstream-syncs) | Who approved each pull request before it merged                              |
| Customer approvals           | [Customer approvals](#customer-approvals)                                                                | The sponsor's written decisions in this version                              |
| Other manual test cases      | Not recorded for this version                                                                            | Nothing: no other manual results were written down at the time               |
| Unresolved findings          | [Findings and Disposition](#findings-and-disposition)                                                    | What was known to be wrong at the cut                                        |

## Known Limitations

- Final map icons and the brand tokens are not applied yet.
- The test Worker's files remain in the fork until their clean-up pull
  request.
- The app is not published: the test Worker ran with no route and was deleted
  after each run.

## Findings and Disposition

| ID       | Finding                                                                                                                                                                 | Owner                  | Impact                                                                                | Rationale                                                                  | Authority                      | Disposition                    | Target resolution                                            |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- | ------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | ------------------------------ | ------------------------------ | ------------------------------------------------------------ |
| D-01     | The list's search matches a place's address and the list shows it                                                                                                       | Sam                    | Some places are homes, so an address must never be searchable or shown                | The sponsor's privacy review asked for search by names only                | Sponsor, [#67][c67] (20 Nov)   | Fix requested                  | M2 and M8; fixed in 4.0 (#89, #90)                           |
| D-02     | Each full `Site`, with its address and exact coordinates, reaches the browser, and pins sit at those coordinates. Found on 2 Dec, after the cut, in the document review | Sam (M8), Canon (#105) | Harmless with invented fixtures; must be fixed before real place data (STP TC-MAP-09) | Derived from the sponsor's rule that a place's address is never shown (M8) | SRS EXP-CON-12 (derived)       | Open                           | M8; closed in 4.0 (#90, #101, #105; TC-MAP-09 passed 11 Dec) |
| K-01     | Pins and list entries link to `/sites/<slug>`, which does not exist                                                                                                     | Sam                    | A reader who opens a place gets a not-found page                                      | The page is its own story                                                  | Sponsor, #59 (12 Nov)          | Planned                        | M4; closed in 4.0 (#89)                                      |
| CPU      | On Workers Free, `/dev` used about 14 ms of CPU per request against a 10 ms limit (25 Nov); `/` about 7 ms                                                              | Ema                    | Requests over the limit can be cut off                                                | A handful of visitors and fixture data; the cache is tried before paying   | Sponsor, [#11, 25 Nov][c25nov] | Accepted: stay on Workers Free | Measured again in 4.0 (#34)                                  |
| Da1 note | Da1's data-model note (events versus snapshots, where weight lives) was not written                                                                                     | Zane                   | Readers of the read model have no written account of its shape                        | Da1 merged without it (#20); the note is tracked on #26                    | Backlog story Da1              | Open                           | Not set; still open at 5.0 (#26)                             |

## Review and Approval

| Item                    | Reviewer                        | Decision | Evidence                                                    | Date        |
| ----------------------- | ------------------------------- | -------- | ----------------------------------------------------------- | ----------- |
| Code in this version    | A teammate on each pull request | Approved | [Stories](#stories): approver per pull request              | 16–26 Nov   |
| Address search (0004)   | Stanton Dobson (sponsor)        | Approved | [#67, 20 Nov][c67]                                          | 20 Nov 2026 |
| This document's content | Michael Lingard (product owner) | Approved | Review of #88                                               | 11 Dec 2026 |
| This document's layout  | A teammate                      | Pending  | The pull request that moved the VDDs to the course template | —           |

## Change record

| Version | Date       | Change                                                                                           |
| ------- | ---------- | ------------------------------------------------------------------------------------------------ |
| 1.0.0   | 2026-12-02 | Written after the cut, from the fork's history                                                   |
| 1.1.0   | 2026-12-11 | Moved to the course VDD template; approvers, issues, decisions and the sponsor's approvals added |

[c18nov]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-6978625556
[c20nov]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-7029428562
[c22nov]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-7084336497
[c25nov]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-7176635076
[c27nov]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-7209426427
[c67]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/67#issuecomment-7029428873
[c75]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/75#issuecomment-7084336222
[ci]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/actions/runs/45935207855
[deploy]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/actions/runs/45935334191
