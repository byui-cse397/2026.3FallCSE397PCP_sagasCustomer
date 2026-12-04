# Team documents

Documents written by the experience-layer team: our decisions, our proposals to
the sponsor, our requirements, and the course's documentation set. Upstream
never edits this folder, so syncing with upstream never conflicts here. The
shared documents stay where upstream keeps them: `docs/` at the repository
root, and the `.md` files in `apps/web/` (statement of work, backlog,
definitions, README).

| Folder or file                  | What it holds                                                                                                                                                                       |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `decisions/`                    | One-page decision records: what was decided, what else was considered, and why. The statement of work calls this "decide and write it down". Numbered in order: `0001-…`, `0002-…`. |
| `proposals/`                    | Proposals to the sponsor for open choices, with costs. Each one says whether it was approved and links to where.                                                                    |
| `Sagas-Experience-SRS-draft.md` | The software requirements specification, a course artifact. Where it and the statement of work disagree, the statement of work governs.                                             |
| The documentation set below     | The course's documents, kept current as the work changes.                                                                                                                           |

## The documentation set

The course asks for these documents, following the standards where one
applies. Each is a draft for team review until its change record shows an
approval. The SDG says which one to update when something changes.

| Document                                | What it is for                                                                      | Standard followed (adapted)              |
| --------------------------------------- | ----------------------------------------------------------------------------------- | ---------------------------------------- |
| [Elicitation Data](./ELICITATION.md)    | Where each requirement came from: stakeholders, the elicitation log, open questions | ISO/IEC/IEEE 29148:2018                  |
| [SRS](./Sagas-Experience-SRS-draft.md)  | What the layer must do; versions and who delivered which stories (§6.4)             | ISO/IEC/IEEE 29148:2018                  |
| [SDD](./SDD.md)                         | How it is built: parts, data, interfaces, deployment, decisions                     | IEEE 1016-2009                           |
| [STP](./STP.md)                         | How it is tested: strategy, automated tests, a step-by-step case for each feature   | ISO/IEC/IEEE 29119-3:2021                |
| [SIP](./SIP.md)                         | How to install, deploy, check and roll back each part                               | MIL-STD-498 Software Installation Plan   |
| [User Guide](./USR.md)                  | How a reader uses the landing page and the reading site                             | ISO/IEC/IEEE 26514:2022                  |
| [Developer Guide](./SDG.md)             | How a developer works on the layer, start to finish                                 | None dedicated; task-based, after 26514  |
| [Version descriptions](./vdd/README.md) | One per course version (1.0 to 5.0): what each contained and changed                | MIL-STD-498 Software Version Description |

To add a document, put it in the right folder and open a pull request; one
teammate's approval merges it, as for any change.
