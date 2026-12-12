---
title: Version Description Document — Sagas experience layer 1.0
version: 1.1.0
status: In review
authors:
  - Ema Guillen (Platform), BYU–Idaho Experience team
last_updated: 2026-12-11
---

# Version Description Document

## Version Information

- Release version: 1.0
- Release owner/product: Student project. The Sagas experience layer, built by the BYU–Idaho CSE 397 Experience team for Civum (sponsor Stanton Dobson), in the fork `byui-cse397/2026.3FallCSE397PCP_sagasCustomer`
- Student-project version: Course version 1.0, course week 7
- Playbook baseline: VDD Template 0.2.0, `CSESWEngrPlaybook2026` `main`, `04-Project-Deliverables` at `53809dd`
- Codename: None
- Status: Released
- Theme or artifact focus: The landing page goes live; the first narrative page; the read model on Postgres
- Cut: End of Sunday 1 November 2026 (Mountain time)
- Commit: `3e404538a902be73c3988fc0a5d05b1d42e45795` (30 Oct 2026, "Draft De4–De7 design work (#40)")
- Previous version: None (fork baseline: upstream `e8e6789`, contract 2.1.0)
- Contract: 2.4.0
- Upstream release: None

## Purpose

The first course version. The landing page went live at `sagasproject.org`;
the full app read its data from Postgres for the first time; the corner shop
rendered as a narrative page; and the hosting for the landing page was decided
and deployed through a pipeline.

It matters because it gave the project a public face the sponsor approved word
for word, a deploy path that only GitHub Actions uses, and the first page that
shows a place's competing readings side by side, which is what Sagas is for.

## Included Software and Artifacts

### Working software

| Item               | Where                                                                |
| ------------------ | -------------------------------------------------------------------- |
| Source             | The fork at the commit above                                         |
| Landing page, live | `sagasproject.org`, Worker `sagas-landing`, since 19 October         |
| `apps/web`         | Next.js `^15.1.6` (locked 15.5.23); routes `/`, `/dev`, `/api/sites` |
| `apps/landing`     | New in this version                                                  |
| `apps/ui-api`      | Local database (Docker, port 5435) and the read-model table          |
| Workflows          | `ci.yml`, `deploy-landing.yml`, `upstream-contract-watch.yml`        |
| Toolchain          | Node 22.10.0 (`.nvmrc`), pnpm 9                                      |

### Newly completed or updated artifacts

| Artifact                        | Where                                                                                                                          |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `packages/read-model`           | Reads Postgres (Da1)                                                                                                           |
| P2 hosting and domain proposal  | [`apps/web/docs/proposals/P2-hosting-and-domain-proposal.md`](../../apps/web/docs/proposals/P2-hosting-and-domain-proposal.md) |
| Decision 0001                   | [`0001-landing-page-as-static-html.md`](../../apps/web/docs/decisions/0001-landing-page-as-static-html.md)                     |
| Landing page copy and wireframe | `apps/web/LANDING-PAGE-COPY.md`, `apps/web/LANDING-PAGE-WIREFRAME.md`                                                          |
| De4–De7 drafts                  | Design records in `apps/web` (#40)                                                                                             |
| SRS v0.1, `AGENTS.md`           | `apps/web/docs` (#3) and the repository root (#1, #37)                                                                         |

### Inherited artifacts

| Artifact                                     | From                                                |
| -------------------------------------------- | --------------------------------------------------- |
| `packages/contracts`, `packages/fixtures`    | Upstream `Civum/sagas`, synced to contract 2.4.0    |
| The scaffold of `apps/web` and its documents | Upstream baseline `e8e6789` (sponsor, 14 Sep–4 Oct) |
| `apps/db-warmer`, `packages/terms`           | Not yet present                                     |

### Settings

| Setting                    | Where               | Value at this version                                |
| -------------------------- | ------------------- | ---------------------------------------------------- |
| `CLOUDFLARE_API_TOKEN`     | Repository secret   | Set (Workers only)                                   |
| `LANDING_DEPLOY_ENABLED`   | Repository variable | `true` since 19 October                              |
| `DATABASE_URL`             | Local `.env`        | `postgresql://sagas:sagas@127.0.0.1:5435/sagas_read` |
| `NEXT_PUBLIC_MAPBOX_TOKEN` | Local `.env`        | Optional; the map itself was not built yet           |

### Installing this version

```bash
git checkout 3e404538a902be73c3988fc0a5d05b1d42e45795
```

Then [Installation Guide §3](../INSTALLATION-GUIDE.md#3-installation-procedure): this version already needs the
local database (`db:up`, `db:seed`) before `pnpm dev:web`.

## Changes and Traceability

### Issues closed

#2, #21 and #32 (contract watch: 2.1.0, 2.3.0, 2.4.0); #4 (P1), #5 (P2), #6
(P3, closed 19 Oct with the page live); #27 (N1).

### Stories

| PR  | Merged | By              | Approved by   | Story    | Change                                                                                 |
| --- | ------ | --------------- | ------------- | -------- | -------------------------------------------------------------------------------------- |
| #7  | 9 Oct  | Ema             | Michael       | P1       | Deploy workflow added, switched off until P3; CI runs on every pull request            |
| #8  | 9 Oct  | Ema             | Michael       | P2       | Hosting and domain proposal (approved 9 Oct)                                           |
| #9  | 10 Oct | Michael         | None recorded | De1, De2 | Landing page wireframe and first copy                                                  |
| #12 | 14 Oct | Ema, with Canon | Canon         | P3-a     | Landing page shell in `apps/landing`, draft only; decision 0001                        |
| #18 | 16 Oct | Michael         | Ema           | De2      | Revised copy, against the sponsor's brief                                              |
| #19 | 19 Oct | Ema             | Michael       | P3-c     | Deploy with Wrangler after CI; dry run until the copy is approved                      |
| #22 | 19 Oct | Ema             | Michael       | P3-b     | Revised copy shown as a draft                                                          |
| #24 | 19 Oct | Michael         | Ema           | De2      | Label "Illustrative example, invented"                                                 |
| #25 | 19 Oct | Ema             | Michael       | P3       | Copy approved and recorded; the page goes live                                         |
| #31 | 23 Oct | Canon           | Ema           | N1       | The corner shop at t3 as a page: sections, records, both readings of the disputed date |
| #20 | 23 Oct | Zane            | Ema           | Da1      | The read model reads Postgres; idempotent seed command                                 |
| #40 | 30 Oct | Michael         | Ema           | De4–De7  | Draft passages and component designs                                                   |

### Operational milestones

| Date   | By  | Story | Milestone                                                            | Evidence                   |
| ------ | --- | ----- | -------------------------------------------------------------------- | -------------------------- |
| 19 Oct | Ema | P3    | Landing page live at `sagasproject.org` after the sponsor's approval | #25; [#11, 19 Oct][c19oct] |

### Platform, documents and upstream syncs

**Platform and documents:** SRS v0.1 (#3, merged by Michael with no recorded
approval); `AGENTS.md` (#1, the same) and its CI checklist (#37, approved by
Michael); team documents moved to `apps/web/docs` (#13, approved by Michael);
backlog ownership (#14, #29 and #39, approved by Ema; #36, approved by
Michael); sponsor backlog batches (#28 sprint two, approved by Ema; #38 sprint
three first batch, approved by Michael).

**Upstream syncs:** #10 (merged by Michael, no recorded approval), #15, #16
(history repair), #23 (contract 2.3.0: affirmations become `sounds_right`
passovers; a dispute is a claim) and #41 (contract 2.4.0: record choices,
links as records, collections, time windows), each approved by Michael.

### Decisions

- Decision [0001](../../apps/web/docs/decisions/0001-landing-page-as-static-html.md):
  the landing page is static HTML (team decision, 14 Oct, #12).
- P2: the landing page on Cloudflare Workers Free with Static Assets, on the
  sponsor's account (#8).

### Customer approvals

| Date   | What the sponsor decided or approved                                            | Record                          |
| ------ | ------------------------------------------------------------------------------- | ------------------------------- |
| 9 Oct  | The P2 hosting and domain proposal, at the specification meeting                | #8; P2 in `apps/web/BACKLOG.md` |
| 14 Oct | The domain, the Worker's name, a Workers-only token, and the pull-request rules | [#11, 14 Oct][c14oct]           |
| 19 Oct | The landing page copy, with one label change, before it went live               | [#11, 19 Oct][c19oct]; #24, #25 |

### Visible changes

From `apps/web/CHANGELOG.md`: the landing page built locally as a draft
(14 Oct); deploys dry-run on every merge (16 Oct); the revised copy as a draft
(16 Oct); the landing page live (19 Oct); the corner shop page with its
sections, records and both readings of the disputed date (23 Oct).

## Engineering Evidence

| Evidence                     | Link                                                                                                     | What it demonstrates                                                         |
| ---------------------------- | -------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Evidence index               | [Traceability record](../TRACEABILITY.md), [test summary](../MASTER-TEST-PLAN.md#test-summary-at-50)     | Each requirement's disposition and evidence at the documents' baseline (5.0) |
| CI at the commit             | [Run 41141390135][ci]                                                                                    | Fixture drift, typecheck, lint, acceptance and tests passed on `3e40453`     |
| Landing deploy at the commit | [Run 41141480597][deploy]                                                                                | The approved page was published again from this commit                       |
| Live landing page            | `sagasproject.org`                                                                                       | Up since 19 October                                                          |
| Reviews                      | [Stories](#stories) and [platform, documents and upstream syncs](#platform-documents-and-upstream-syncs) | Who approved each pull request before it merged                              |
| Customer approvals           | [Customer approvals](#customer-approvals)                                                                | The sponsor's written approvals in this version                              |
| Manual test cases            | Not recorded for this version                                                                            | Nothing: no manual results were written down at the time                     |
| Unresolved findings          | [Findings and Disposition](#findings-and-disposition)                                                    | What was known to be wrong at the cut                                        |

## Known Limitations

- With a Mapbox token, the map area shows a placeholder: the map was not built
  yet (M1). Without a token, the list shows.
- The full app was not hosted anywhere; P4 started 29 Oct.
- De4–De7 passages were drafts, not on the page.

## Findings and Disposition

| ID       | Finding                                                                             | Owner | Impact                                                         | Rationale                                               | Authority         | Disposition | Target resolution                |
| -------- | ----------------------------------------------------------------------------------- | ----- | -------------------------------------------------------------- | ------------------------------------------------------- | ----------------- | ----------- | -------------------------------- |
| Da1 note | Da1's data-model note (events versus snapshots, where weight lives) was not written | Zane  | Readers of the read model have no written account of its shape | Da1 merged without it (#20); the note is tracked on #26 | Backlog story Da1 | Open        | Not set; still open at 5.0 (#26) |

## Review and Approval

| Item                    | Reviewer                        | Decision | Evidence                                                                                             | Date        |
| ----------------------- | ------------------------------- | -------- | ---------------------------------------------------------------------------------------------------- | ----------- |
| Code in this version    | A teammate on each pull request | Approved | [Stories](#stories): approver per pull request; four early ones (#1, #3, #9, #10) have none recorded | 9–30 Oct    |
| Landing page copy       | Stanton Dobson (sponsor)        | Approved | [#11, 19 Oct][c19oct]                                                                                | 19 Oct 2026 |
| This document's content | Michael Lingard (product owner) | Approved | Review of #88                                                                                        | 11 Dec 2026 |
| This document's layout  | A teammate                      | Pending  | The pull request that moved the VDDs to the course template                                          | —           |

## Change record

| Version | Date       | Change                                                                                           |
| ------- | ---------- | ------------------------------------------------------------------------------------------------ |
| 1.0.0   | 2026-12-02 | Written after the cut, from the fork's history                                                   |
| 1.1.0   | 2026-12-11 | Moved to the course VDD template; approvers, issues, decisions and the sponsor's approvals added |

[c14oct]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-6160570434
[c19oct]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-6278318879
[ci]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/actions/runs/41141390135
[deploy]: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/actions/runs/41141480597
