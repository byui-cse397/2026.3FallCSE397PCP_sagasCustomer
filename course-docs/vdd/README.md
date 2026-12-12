# Version Description Documents

One document per course version. Each describes exactly what the fork's
`main` held at the version's cut, normally the end of a course week: the
commit, what it contained, what changed since the previous version and who
approved it, the evidence that it works, the settings it needs, how to install
it, and what was known to be wrong.

**Format.** Each VDD follows the course's Version Description Document
template (0.2.0, 2026-09-02): front matter, then Version Information, Purpose,
Included Software and Artifacts, Changes and Traceability, Engineering
Evidence, Known Limitations, Findings and Disposition, and Review and
Approval. The content inside those sections follows MIL-STD-498's Software
Version Description (DI-IPSC-81442), adapted, since IEEE has no standard for
version descriptions: the inventory, the changes installed, the adaptation
data (here "Settings"), the installation steps and the known problems. The
`version` in each file's front matter is the document's own revision; the
course version is the "Release version" under Version Information.

| Version             | Course week | Cut                            | Commit    | Contract | Status   |
| ------------------- | ----------- | ------------------------------ | --------- | -------- | -------- |
| [1.0](./VDD-1.0.md) | 7           | Sunday 1 November              | `3e40453` | 2.4.0    | Released |
| [2.0](./VDD-2.0.md) | 9           | Sunday 15 November             | `a2ed920` | 2.7.0    | Released |
| [3.0](./VDD-3.0.md) | 11          | Sunday 29 November             | `882ccaa` | 2.7.2    | Released |
| [4.0](./VDD-4.0.md) | 13          | Thursday 10 December (early)   | `05e6603` | 2.9.0    | Released |
| [5.0](./VDD-5.0.md) | 13          | Friday 11 December (release 2) | `655e66c` | 2.9.0    | Released |

**5.0 is the final VDD.** The course's Final Project Delivery asks for a
final VDD, which the assignment numbers 1.7.0. [VDD 5.0](./VDD-5.0.md) is that
document: it describes `655e66c` and covers the whole semester, every
completed issue, every artifact, all the evidence and every open finding,
with the changes since 4.0 in their own subsection. VDDs 1.0 to 4.0 are its
history and are inherited as they are, as the playbook asks ("Unchanged
artifacts are inherited from the previous release rather than duplicated").
The team's versions keep their own numbers; the
[tailoring record](../TAILORING.md) explains this.

**4.0 was cut early.** Week 13 ends Sunday 13 December, but the course
documents are due Saturday 12 December, so 4.0 was cut on Thursday 10 December
at `05e6603`, the upstream sync (#109) made for release 2.

**5.0 is release 2.** 5.0 was planned for the end of the semester, Wednesday
16 December. Release 2 went to `Civum/sagas` on Friday 11 December
([Civum/sagas#15](https://github.com/Civum/sagas/pull/15)), built from
`655e66c`, after two more upstream syncs and four more pull requests, so 5.0
is cut at that commit: the code the sponsor receives and the baseline of all
the course documents. The course versions end there. Anything merged on
`main` after `655e66c` is outside them; the fork's history and
`apps/web/CHANGELOG.md` record it.

Semester dates: classes run from Monday 14 September to Wednesday 16 December
2026, so week 7 ends 1 November, week 9 ends 15 November, week 11 ends
29 November, week 13 ends 13 December and week 14 ends with the semester.

## How a version is cut

1. **The commit.** The version is the last commit on the fork's `main` merged
   on or before 23:59 Mountain time on the last day of its week:

   ```bash
   git fetch origin
   git rev-list --first-parent -1 --before="2026-12-16 23:59:59 -0700" origin/main
   ```

   A version may be cut earlier than its week's end when a deadline or a
   release needs it, as 4.0 and 5.0 were. Name the commit, say why in the VDD
   (under Purpose) and in the table above, and start the next version's window
   at that commit.

2. **Tag it** (needs write access to the fork):

   ```bash
   git tag -a course-v5.0 655e66c -m "CSE 397 course version 5.0"
   git push origin course-v5.0
   ```

   Tagged on 12 December, after the cut: `course-v1.0` → `3e40453`,
   `course-v2.0` → `a2ed920`, `course-v3.0` → `882ccaa`,
   `course-v4.0` → `05e6603`, `course-v5.0` → `655e66c`.

3. **What changed.** List the pull requests merged since the previous cut:

   ```bash
   git log --first-parent --reverse --format='%h %cd %an | %s' --date=short <previous>..<commit>
   ```

   Group them as stories, platform and documents, and upstream syncs, with
   who approved each one (`gh api repos/<owner>/<repo>/pulls/<n>/reviews`).
   List operational milestones (work done outside a merge, such as a data
   load or a release sent upstream) in their own table with their evidence.
   Read each sync's description: one that brings in only documents, like #83,
   goes with the documents, not with the contract syncs. Add the issues closed
   in the window, the decisions, the sponsor's written approvals, and the
   lines from `apps/web/CHANGELOG.md` in the same dates. All of this goes under
   Changes and Traceability.

4. **Contract and contents.** Read `packages/contracts/src/version.ts` and
   `apps/web/package.json` at the commit (`git show <commit>:<path>`), and list
   which of the layer's folders and workflows exist, under Included Software
   and Artifacts: the working software, the artifacts new or updated in this
   version, and those inherited from upstream or earlier versions.

5. **Evidence.** Link CI's and the deploys' runs for the commit, and run the
   test cases in the level test plans for every feature delivered so far; record which passed and
   what each link shows, under Engineering Evidence.

6. **Known problems.** From the Master Test Plan's anomaly list and open issues at the cut:
   risks and deferred work under Known Limitations, and each finding, with
   its owner, impact, rationale, authority, disposition and target, under
   Findings and Disposition.

7. Copy the previous VDD, update every section, including Review and
   Approval, and add it to the table above in the same pull request. Update
   [SRS §6.1](../Sagas-Experience-SRS-draft.md#61-versions-and-feature-allocation).
