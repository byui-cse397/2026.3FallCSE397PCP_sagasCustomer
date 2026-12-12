# Course documents

Documents the BYU-Idaho team writes for CSE 397 (Professional Projects), as
course work rather than as part of the app. They stay on this fork only. A
release to Civum/sagas copies just the experience layer's folders (`apps/web`,
`apps/landing`, `apps/ui-api`, `apps/db-warmer`, `packages/read-model` and
`packages/terms`), so nothing here goes upstream, and upstream syncs never touch
this folder.

Where one of these documents and `apps/web/STATEMENT-OF-WORK.md` disagree, the
statement of work governs. The team's documents for the sponsor, its decision
records and proposals, stay in `apps/web/docs/`, because they go upstream with
the app.

## The documentation set

The course asks for these documents, on the templates of the course's
playbook (`CSESWEngrPlaybook2026`, `04-Project-Deliverables`), following the
standards where one applies. Each is a draft for team review until its
revision history shows an approval. The Developer Guide says which one to
update when something changes. Where a template did not fit the project, the
[tailoring record](./TAILORING.md) says what was changed and why.

| Document                                                                                                                                                       | What it is for                                                                                        | Template; standard followed (adapted)                               |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| [Requirements Elicitation Data](./ELICITATION.md)                                                                                                              | Where each requirement came from: stakeholders, the elicitation log, open questions                   | Requirements Elicitation Template; ISO/IEC/IEEE 29148:2018          |
| [SRS](./Sagas-Experience-SRS-draft.md)                                                                                                                         | What the layer must do; versions and who delivered which stories (§6.4)                               | SRS Template; ISO/IEC/IEEE 29148:2018                               |
| [SDD](./SDD.md)                                                                                                                                                | How it is built: parts, data, interfaces, deployment, decisions                                       | SDD Template; IEEE 1016-2009                                        |
| [Master Test Plan](./MASTER-TEST-PLAN.md)                                                                                                                      | The test strategy, risks, responsibilities, anomalies and the test summary                            | Master Test Plan Template; ISO/IEC/IEEE 29119-3:2021                |
| [Unit](./UNIT-TEST-PLAN.md), [Integration](./INTEGRATION-TEST-PLAN.md), [System](./SYSTEM-TEST-PLAN.md) and [Acceptance](./ACCEPTANCE-TEST-PLAN.md) Test Plans | The tests at each level, step by step, with their results                                             | Level Test Plan Template; ISO/IEC/IEEE 29119-3:2021                 |
| [Traceability Record](./TRACEABILITY.md)                                                                                                                       | Each requirement from its source to its design, tests and disposition                                 | None in the playbook; built from the SRS, SDD and test plans        |
| [Installation Guide](./INSTALLATION-GUIDE.md)                                                                                                                  | How to install, deploy, check and roll back each part                                                 | Installation Guide Template; MIL-STD-498 Software Installation Plan |
| [User Manual](./USER-MANUAL.md)                                                                                                                                | How a reader uses the landing page and the reading site                                               | User Manual Template; ISO/IEC/IEEE 26514:2022                       |
| [Developer Guide](./DEVELOPER-GUIDE.md)                                                                                                                        | How a developer works on the layer, start to finish                                                   | Developer Guide Template; none dedicated, after 26514               |
| [VDD 5.0](./vdd/VDD-5.0.md) and the [version descriptions](./vdd/README.md)                                                                                    | The final release, and one per course version (1.0 to 5.0): what each contained and changed           | VDD Template; MIL-STD-498 Software Version Description              |
| [Release Notes REL-5.0](./RELEASE-NOTES-5.0.md)                                                                                                                | What the final release gives readers and maintainers, what was fixed, known issues                    | None in the playbook                                                |
| [Tailoring Record](./TAILORING.md)                                                                                                                             | Where the documents follow the playbook's templates and checklists, and why they differ where they do | None in the playbook                                                |

**Baseline.** The documents describe the fork's `main` at `655e66c`, course
version 5.0, the commit release 2 to `Civum/sagas` is built from (Friday
11 December). It is the last course version: anything merged after it is
outside the course versions ([VDD index](./vdd/README.md)).

## Final delivery links

For the Final Project Delivery submission. The links to the documents point at
`main`; the release's code is the tag `course-v5.0`, on `655e66c`.

- Project repository: https://github.com/byui-cse397/2026.3FallCSE397PCP_sagasCustomer
- Final release or tag: `course-v5.0`, on `655e66c`, the code of release 2 ([Civum/sagas#15](https://github.com/Civum/sagas/pull/15)); how the tag is made: [VDD index](./vdd/README.md#how-a-version-is-cut)
- Final VDD (the assignment's VDD-1.7.0): [VDD 5.0](./vdd/VDD-5.0.md)
- Release notes (the assignment's REL-1.7.0): [REL-5.0](./RELEASE-NOTES-5.0.md)
- Final demonstration: the preview, <https://test.sagasproject.org>, and the landing page, <https://sagasproject.org>
- Test summary: [Master Test Plan, test summary](./MASTER-TEST-PLAN.md#test-summary-at-50); plans: [unit](./UNIT-TEST-PLAN.md), [integration](./INTEGRATION-TEST-PLAN.md), [system](./SYSTEM-TEST-PLAN.md), [acceptance](./ACCEPTANCE-TEST-PLAN.md)
- Installation Guide: [INSTALLATION-GUIDE.md](./INSTALLATION-GUIDE.md)
- User Manual: [USER-MANUAL.md](./USER-MANUAL.md)
- Developer Guide: [DEVELOPER-GUIDE.md](./DEVELOPER-GUIDE.md)
- SRS: [Sagas-Experience-SRS-draft.md](./Sagas-Experience-SRS-draft.md)
- SDD: [SDD.md](./SDD.md)
- Traceability record: [TRACEABILITY.md](./TRACEABILITY.md)
- Known limitations: [VDD 5.0, Known Limitations](./vdd/VDD-5.0.md#known-limitations)

To add a document, put it in this folder and open a pull request; one
teammate's approval merges it, as for any change.
