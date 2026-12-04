# Version Description Document — Version 4.0

> **Open.** This version is cut at the end of Sunday 13 December 2026. Until
> then this document records what has merged so far; complete every section at
> the cut, following [How a version is cut](./README.md#how-a-version-is-cut).

| Document control | Value                                                                         |
| ---------------- | ----------------------------------------------------------------------------- |
| Product          | Sagas experience layer (fork `byui-cse397/2026.3FallCSE397PCP_sagasCustomer`) |
| Version          | 4.0 · course week 13                                                          |
| Cut              | End of Sunday 13 December 2026 (Mountain time)                                |
| Commit           | To be fixed at the cut. So far: `c0cbc4e` (1 Dec 2026)                        |
| Previous version | [3.0](./VDD-3.0.md), `882ccaa`                                                |
| Contract         | 2.8.0 so far                                                                  |
| Status           | Open                                                                          |
| Standard         | MIL-STD-498 Software Version Description (DI-IPSC-81442), adapted             |

## 1. Scope

The version in which the layer's work goes upstream and the site goes up:
release 1 to `Civum/sagas` (2 Dec), the site on the mocks of the other two
layers, the preview at `test.sagasproject.org` (planned 7 Dec), and release 2
with fixes and the deploy workflows (9 Dec).

## 2. Referenced documents

[SRS v0.2 §6.4](../Sagas-Experience-SRS-draft.md#64-versions-and-feature-allocation) ·
[STP](../STP.md) · [SIP](../SIP.md) · `docs/WORKING-TOGETHER.md` ("Releases at
the end of the semester") · [index](./README.md)

## 3. Version description

### 3.1 Inventory of materials released

| Item                        | Where                                                                      | State (2 Dec)       |
| --------------------------- | -------------------------------------------------------------------------- | ------------------- |
| Source                      | The fork at the cut commit                                                 | Open                |
| Release 1                   | [Civum/sagas#10](https://github.com/Civum/sagas/pull/10), from `release-1` | Sent 2 Dec          |
| Release 2                   | Pull request to `Civum/sagas`                                              | Due 9 Dec           |
| Preview                     | `test.sagasproject.org` (P6, P7)                                           | Due 7 Dec           |
| Guide for the content layer | Upstream issue (P11)                                                       | Due 7 Dec; no owner |
| Landing page, warmer        | As in 3.0                                                                  | Running             |

### 3.2 Inventory of software contents

So far, as in [3.0](./VDD-3.0.md#32-inventory-of-software-contents), plus:
`apps/web/src/lib/mocks.ts` and `layer-apis.ts`, and the route
`/api/mock/[layer]/[[...path]]` (Da12). Contract 2.8.0. Complete at the cut.

### 3.3 Changes installed

**Merged so far**

| PR  | Merged | By    | Story  | Change                                                                                                       |
| --- | ------ | ----- | ------ | ------------------------------------------------------------------------------------------------------------ |
| #81 | 30 Nov | Ema   | Da12   | The site mounts the shared mocks and finds each other layer through a setting                                |
| #80 | 1 Dec  | Canon | N4, N5 | Records show who handed them over and the collection they came in, with a link; `NARRATIVE-GRAPH-READING.md` |

**Operational milestones so far** (outside a merge to `main`, with their evidence):

| Date  | By  | Story | Milestone                                                                                                     | Evidence                                                      |
| ----- | --- | ----- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| 2 Dec | Ema | R1    | Release 1 sent upstream from `release-1`; its CI checks passed and the app answered on every route (reported) | [Civum/sagas#10](https://github.com/Civum/sagas/pull/10); #87 |

**Release documentation from upstream:** #83 (30 Nov) brought in the
sponsor's upstream commit `2872927`, "Correct the release steps, add release
stories" (26 Nov). It corrected "Sending a release" in `docs/GIT.md` (run the
checks, stage `pnpm-lock.yaml` by hand, list the staged files before
committing, and a path for a `main` that only changes through a pull request),
added `apps/ui-api` and `apps/db-warmer` to the release list in
`docs/WORKING-TOGETHER.md`, and added release stories to the other two layers'
backlogs. Documents only: no code and no contract change. Ema opened it as an
upstream sync and squash-merged it, so `main` shows the upstream title. R1
followed these steps.

**Upstream syncs so far:** #85 (contract 2.8.0: `detailScore.contested` and the
`contests` helper are gone), #86.

**Planned in this window** (from the backlog and the release schedule; record
only what merges): P7 and P6, the preview (Ema); the D-01 fix (#67);
the test Worker clean-up (#34); P11; release 2 with P12's deploy workflows;
P13 upload links (Ema).

**Visible changes so far** (`apps/web/CHANGELOG.md`): the mocks at
`/api/mock/capture` and `/api/mock/graph` (25 Nov entry, merged 30 Nov);
records linked to their collections (1 Dec).

### 3.4 Adaptation data

As in [3.0](./VDD-3.0.md#34-adaptation-data), plus `SAGAS_CAPTURE_API` and
`SAGAS_GRAPH_API` (unset means the mounted mocks). Add the preview's settings
at the cut: its Worker, the Mapbox token setting, and `SAGAS_DEV_SANDBOX`.

### 3.5 Related documents

`apps/web/NARRATIVE-GRAPH-READING.md`; the release pull requests; this course
documentation set.

### 3.6 Installation instructions

At the cut: `git checkout <commit>`, `pnpm install`, then
[SIP §3](../SIP.md#3-a-developers-machine). The preview: [SIP §8.2](../SIP.md#82-the-preview-p7-and-p6-planned-for-7-december),
completed when P7 merges.

### 3.7 Possible problems and known errors

So far: D-01 (address search), D-02 (full place records reach the browser)
and K-01 (no page per place), as in 3.0; D-01 and D-02 went upstream in
release 1. Update at the cut.

## 4. Verification

| Check                        | Result so far                                                                                         |
| ---------------------------- | ----------------------------------------------------------------------------------------------------- |
| CI at `c0cbc4e`              | Passed                                                                                                |
| Landing deploy at `c0cbc4e`  | Passed                                                                                                |
| Release 1 branch (TC-PLT-09) | CI checks passed (93 web tests); route walkthrough reported as passed, routes not listed (#87, 2 Dec) |
| STP manual cases             | Run every case for delivered features at the cut                                                      |

## 5. Change record

| Date       | Change                                                                        |
| ---------- | ----------------------------------------------------------------------------- |
| 2026-12-02 | Opened with what had merged by 1 December                                     |
| 2026-12-02 | #83 moved from upstream syncs to release documentation; release results split |
