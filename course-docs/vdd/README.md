# Version Description Documents

One document per course version. Each describes exactly what the fork's
`main` held at the version's cut, normally the end of a course week: the commit, what it contained, what
changed since the previous version, the settings it needs, how to install it,
and what was known to be wrong. They follow the outline of MIL-STD-498's
Software Version Description (DI-IPSC-81442), adapted; IEEE has no standard
for version descriptions.

| Version             | Course week | Cut                                  | Commit    | Contract | Status   |
| ------------------- | ----------- | ------------------------------------ | --------- | -------- | -------- |
| [1.0](./VDD-1.0.md) | 7           | Sunday 1 November                    | `3e40453` | 2.4.0    | Released |
| [2.0](./VDD-2.0.md) | 9           | Sunday 15 November                   | `a2ed920` | 2.7.0    | Released |
| [3.0](./VDD-3.0.md) | 11          | Sunday 29 November                   | `882ccaa` | 2.7.2    | Released |
| [4.0](./VDD-4.0.md) | 13          | Thursday 10 December (early)         | `05e6603` | 2.9.0    | Released |
| [5.0](./VDD-5.0.md) | 14          | Wednesday 16 December (semester end) | not cut   | —        | Stub     |

**4.0 was cut early.** Week 13 ends Sunday 13 December, but the course
documents are due Saturday 12 December, so 4.0 was cut on Thursday 10 December
at `05e6603`, the last merge before the documents were finished (the upstream
sync that release 2 needed). It is the code that release 2 to `Civum/sagas` is
built from. Anything merged on `main` after `05e6603` belongs to 5.0, whose
window therefore starts on 10 December rather than at the end of week 13. 5.0
is written when the semester ends, because that version does not exist before
then.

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

   A version may be cut earlier than its week's end when a deadline needs it,
   as 4.0 was. Name the commit, say why in the VDD and in the table above, and
   start the next version's window at that commit.

2. **Tag it** (proposed; needs a maintainer):

   ```bash
   git tag -a course-v5.0 <commit> -m "CSE 397 course version 5.0"
   git push origin course-v5.0
   ```

   Versions 1.0 to 4.0 are not tagged yet: `course-v1.0` → `3e40453`,
   `course-v2.0` → `a2ed920`, `course-v3.0` → `882ccaa`,
   `course-v4.0` → `05e6603`.

3. **What changed.** List the pull requests merged since the previous cut:

   ```bash
   git log --first-parent --reverse --format='%h %cd %an | %s' --date=short <previous>..<commit>
   ```

   Group them as stories, platform and documents, and upstream syncs. List
   operational milestones (work done outside a merge, such as a data load or
   a release sent upstream) in their own table with their evidence. Read each
   sync's description: one that brings in only documents, like #83, goes with
   the documents, not with the contract syncs. Add the
   lines from `apps/web/CHANGELOG.md` in the same dates.

4. **Contract and contents.** Read `packages/contracts/src/version.ts` and
   `apps/web/package.json` at the commit (`git show <commit>:<path>`), and list
   which of the layer's folders and workflows exist.

5. **Verification.** Record CI's result for the commit, and run the STP's
   cases for every feature delivered so far; record which passed.

6. **Known problems.** From the STP's defect list and open issues at the cut.

7. Copy the previous VDD, update every section, and add it to the table above
   in the same pull request. Update [SRS §6.4](../Sagas-Experience-SRS-draft.md#64-versions-and-feature-allocation).
