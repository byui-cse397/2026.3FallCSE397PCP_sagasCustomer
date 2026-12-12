---
title: Acceptance Test Plan — Sagas experience layer
version: 0.9.0
status: In review
authors:
  - Ema Guillen (Platform), BYU–Idaho Experience team
last_updated: 2026-12-11
---

# Acceptance Test Plan

## Reference Information

- Project: Sagas experience layer, for Civum (fork `byui-cse397/2026.3FallCSE397PCP_sagasCustomer`)
- Version: 0.9, document `LTP-ACC-5.0`; new, from the acceptance strategy in the Software Test Plan (STP 0.8) and the sponsor's written records
- Student-project version: 5.0, the final course version (`655e66c`)
- Playbook baseline: Level Test Plan Template 0.7.1, `CSESWEngrPlaybook2026` `main`, `04-Project-Deliverables` at `53809dd`
- Master Test Plan: [MTP-5.0](./MASTER-TEST-PLAN.md)
- Responsible role: the product owner, Michael Lingard, shows the work; the sponsor, Stanton Dobson, accepts or rejects it
- Issue: [#11](https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11), "Questions for the sponsor", where the sponsor's written decisions are kept

## Document Control

- Status: In review; new in this version
- Authors: Ema Guillen
- Approvers: Michael Lingard (product owner)
- Last updated: 2026-12-11

## Objective and Scope

This level validates that what the team delivered meets the sponsor's needs
and each story's "done when", in its target environment. Acceptance is the
sponsor's: a test passes when he approves it in writing or merges the work
upstream. A teammate's review or a green CI run is verification, not
acceptance.

**Excluded:** stories nobody took; work that is still waiting for the sponsor
is listed with that status, not as accepted.

## Test Items and Approach

| Test ID | Requirement or feature                                                                          | Inputs and conditions                                                                | Expected result                                                                             | Status                                                                                                                                                                                                                                                              |
| ------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AT-01   | The landing page (P3, De2); EXP-CON-04, EXP-DEL-03                                              | The draft page and its copy, before it went live                                     | The sponsor approves the copy word for word                                                 | **Accepted** 19 Oct, with one label change ([#11, 19 Oct](https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-6278318879); #24, #25)                                                                                            |
| AT-02   | Hosting and domain for the landing page (P2)                                                    | The P2 proposal (#8) at the specification meeting                                    | The sponsor chooses a hosting option                                                        | **Accepted** 9 Oct: Cloudflare Workers Free, on his account (#8)                                                                                                                                                                                                    |
| AT-03   | Hosting for the full app (P4)                                                                   | The P4 proposal (#42), then the test Worker's runs (#34)                             | The sponsor chooses a platform; the test Worker reaches the hosted database                 | **Accepted** 8 Nov: Cloudflare for every layer, on Workers Free ([#11, 9 Nov](https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-6733027441)). P4 closed on 10 Dec after run 3 (#34); no reply to the closing note is recorded |
| AT-04   | The landing page's design passages (De4–De6); EXP-UI-04                                         | The drafts in #40                                                                    | The sponsor approves the wording                                                            | **Accepted** 2 Nov, with two wording changes ([#11, 2 Nov](https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-6572631996)); not yet on the page                                                                                |
| AT-05   | Search, the address search and the map's icons (M2, B2, M3); EXP-MAP-03, EXP-MAP-05, EXP-CON-07 | The map and list from #56, reviewed by the sponsor                                   | The sponsor approves, or asks for changes                                                   | **Changes requested** 20 Nov: search by names only, never an address ([#67](https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/67#issuecomment-7029428873)). Delivered in 4.0 (#89, #90); no re-review by the sponsor is recorded              |
| AT-06   | The brand and the terms link (De12, De13); EXP-UI-01, EXP-UI-02                                 | The brand record (#72) and the footer link                                           | The sponsor approves them                                                                   | **Accepted** 21–22 Nov ([#11, 22 Nov](https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-7084336497); [#75](https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/75#issuecomment-7084336222))               |
| AT-07   | Public names for the Hays places (M5); EXP-CON-12                                               | Sam's question on #11                                                                | The sponsor decides how they are named                                                      | **Decided** 4 Dec: the descriptor, never the house number ([#11, 4 Dec](https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-7428726025)); delivered in #101                                                                     |
| AT-08   | Release 1 (R1); EXP-DEL-13                                                                      | [Civum/sagas#10](https://github.com/Civum/sagas/pull/10), sent 2 Dec                 | The sponsor merges it upstream                                                              | **Accepted** 6 Dec: merged (`97cc359`)                                                                                                                                                                                                                              |
| AT-09   | The preview and its address (P6, P7); EXP-DEL-11                                                | `sagas-app-preview`, deployed 7 Dec                                                  | The sponsor attaches `test.sagasproject.org` and the site answers there                     | **Accepted** 7 Dec: he attached it and thanked the team for the preview ([#11, 7 Dec](https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-7505106781)); the acceptance run confirmed it (#92)                                   |
| AT-10   | `/contribute` on the site (P9); EXP-UI-07                                                       | The design of `SAGAS_CONTRIBUTE`, proposed on #11                                    | The sponsor approves it for release 2                                                       | **Accepted** 11 Dec, before it was built ([#11, 11 Dec](https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer/issues/11#issuecomment-7641998716)); delivered in #114                                                                                     |
| AT-11   | Release 2 (R1's second release, P12's workflows); EXP-DEL-13, EXP-DEL-14                        | [Civum/sagas#15](https://github.com/Civum/sagas/pull/15), sent 11 Dec from `655e66c` | The sponsor merges it upstream                                                              | **Pending** the sponsor's review                                                                                                                                                                                                                                    |
| AT-12   | The public site deployed from upstream (P12); EXP-DEL-14                                        | Release 2 merged; the switches on in `Civum/sagas`                                   | `app.sagasproject.org` answers with the same site, `/dev` and `/contribute` off (TC-PLT-11) | **Planned**, after release 2 merges (#106)                                                                                                                                                                                                                          |
| AT-13   | Usability with a reader over sixty (De8); EXP-UI-03                                             | An observed session                                                                  | The reader finds a place and reads its page without help                                    | **Not run**: the session has not happened (Elicitation Q7)                                                                                                                                                                                                          |
| AT-14   | The requirements themselves; the SRS                                                            | The SRS, offered for the sponsor's review                                            | The sponsor approves it as a baseline                                                       | **Not approved**: the sponsor has not baselined the SRS (SRS G13)                                                                                                                                                                                                   |

## Test Design and Procedures

- **Approach:** black-box. The sponsor sees the work, on the live site, the
  preview or in a pull request, and decides against the story's "done when".
- **How a test runs:** the team shows the work at a specification meeting
  (every other Friday) or asks on #11 or in the pull request, with a link to
  what to look at. The sponsor answers in writing. A meeting answer counts
  only once it is written down in the fork ([Elicitation §4.3](./ELICITATION.md#43-records-not-in-the-repository)).
- **Pass or fail:** **Accepted** when the sponsor approves in writing or
  merges upstream; **Changes requested** when he asks for changes; **Pending**
  while he has not answered.
- **Risks addressed:** building what the sponsor did not ask for, and
  showing what the product's rules forbid (scores, tallies, addresses).

## Environment and Data

The live landing page (`sagasproject.org`), the preview
(`test.sagasproject.org`), pull requests on the fork and on `Civum/sagas`.
Fixture data only.

## Results and Anomalies

- **Accepted:** AT-01, AT-02, AT-03, AT-04, AT-06, AT-08, AT-09, AT-10;
  AT-07 decided and delivered.
- **Changes requested and delivered, not re-reviewed:** AT-05.
- **Pending or planned:** AT-11, AT-12.
- **Not run or not approved:** AT-13, AT-14.
- The demonstrations at the specification meetings are not written down in
  the fork, so they are not counted here.
- Anomalies the sponsor raised: D-01 (#67) and K-01 (#59), both closed in 4.0.
  All anomalies: the [master plan](./MASTER-TEST-PLAN.md#test-management).

## Review

- [x] Scope and entry/exit criteria are defined (above).
- [x] Cases trace to requirements or design (each row names its stories and requirements).
- [x] Functional and applicable non-functional risks are covered: functional, privacy and usability (AT-05, AT-13).
- [x] The selected test depth is justified by risk (the master plan's risk-based strategy).
- [x] Results and anomalies are recorded, with links to the sponsor's own words.
- [ ] Student review is complete: pending the review of the pull request that adds this plan.

## Reference

Tailored from the playbook's Level Test Plan Template (0.7.1), informed by
IEEE 829-2008 (superseded); this plan follows ISO/IEC/IEEE 29119-3:2021,
adapted. See the [tailoring record](./TAILORING.md).
