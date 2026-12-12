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

The course asks for these documents, following the standards where one
applies. Each is a draft for team review until its change record shows an
approval. The SDG says which one to update when something changes.

| Document                                | What it is for                                                                      | Standard followed (adapted)                                   |
| --------------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| [Elicitation Data](./ELICITATION.md)    | Where each requirement came from: stakeholders, the elicitation log, open questions | ISO/IEC/IEEE 29148:2018                                       |
| [SRS](./Sagas-Experience-SRS-draft.md)  | What the layer must do; versions and who delivered which stories (§6.4)             | ISO/IEC/IEEE 29148:2018                                       |
| [SDD](./SDD.md)                         | How it is built: parts, data, interfaces, deployment, decisions                     | IEEE 1016-2009                                                |
| [STP](./STP.md)                         | How it is tested: strategy, automated tests, a step-by-step case for each feature   | ISO/IEC/IEEE 29119-3:2021                                     |
| [SIP](./SIP.md)                         | How to install, deploy, check and roll back each part                               | MIL-STD-498 Software Installation Plan                        |
| [User Guide](./USR.md)                  | How a reader uses the landing page and the reading site                             | ISO/IEC/IEEE 26514:2022                                       |
| [Developer Guide](./SDG.md)             | How a developer works on the layer, start to finish                                 | None dedicated; task-based, after 26514                       |
| [Version descriptions](./vdd/README.md) | One per course version (1.0 to 5.0): what each contained and changed                | Course VDD template; MIL-STD-498 Software Version Description |

**Baseline.** The documents describe the fork's `main` at `655e66c`, course
version 5.0, the commit release 2 to `Civum/sagas` is built from (Friday
11 December). It is the last course version: anything merged after it is
outside the course versions ([VDD index](./vdd/README.md)).

To add a document, put it in this folder and open a pull request; one
teammate's approval merges it, as for any change.
