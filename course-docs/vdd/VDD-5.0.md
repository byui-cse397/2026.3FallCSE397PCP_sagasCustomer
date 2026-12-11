# Version Description Document — Version 5.0

> **Not cut yet.** Version 5.0 is the fork's `main` when the semester ends,
> on Wednesday 16 December 2026. That version does not exist before then, so
> this document is a stub: it says what 5.0 will cover and how it is written.
> Complete every section at the cut, following
> [How a version is cut](./README.md#how-a-version-is-cut).

| Document control | Value                                                                         |
| ---------------- | ----------------------------------------------------------------------------- |
| Product          | Sagas experience layer (fork `byui-cse397/2026.3FallCSE397PCP_sagasCustomer`) |
| Version          | 5.0 · course week 14                                                          |
| Cut              | End of Wednesday 16 December 2026 (Mountain time), the last day of classes    |
| Commit           | To be fixed at the cut                                                        |
| Previous version | [4.0](./VDD-4.0.md), `05e6603` (cut early, 10 December)                       |
| Contract         | To be read at the cut (2.9.0 at 4.0)                                          |
| Status           | Not cut                                                                       |
| Standard         | MIL-STD-498 Software Version Description (DI-IPSC-81442), adapted             |

## 1. Scope

Everything merged on the fork's `main` after `05e6603`, through the end of
the semester. Version 4.0 was cut three days early because the course
documents were due 12 December, so the rest of week 13 belongs here as well as
week 14. The release schedule calls this window close-out: polish and hand-off
notes, nothing new (`docs/WORKING-TOGETHER.md`).

## 2. What to record at the cut

1. **The commit:**

   ```bash
   git fetch origin
   git rev-list --first-parent -1 --before="2026-12-16 23:59:59 -0700" origin/main
   ```

2. **Changes since 4.0:** `git log --first-parent --reverse --format='%h %cd %an | %s' --date=short 05e6603..<commit>`,
   grouped as in [VDD 4.0 §3.3](./VDD-4.0.md#33-changes-installed): stories,
   operational milestones, platform and documents, upstream syncs, and the
   lines in `apps/web/CHANGELOG.md`. List only what merged or happened; nothing
   is listed because it was planned.
3. **What the backlog or the team expected in this window**, to check against
   the history at the cut (an item that did not happen is left out of the
   changes and stays in "Taken and not finished" in
   [SRS §6.4](../Sagas-Experience-SRS-draft.md#64-versions-and-feature-allocation)):
   - release 2 to `Civum/sagas`, built from 4.0's code (R1's second release);
   - the first deploy from `Civum/sagas` and `app.sagasproject.org` attached
     (P12, #106);
   - hand-off notes in `apps/web/HANDOFF.md` (H1, everyone);
   - the course documents (#88), which stay in `course-docs/` on the fork;
   - the test Worker's clean-up pull request (#34 is closed);
   - Da8 (#96), and the phone and screen-reader checks for M5, M6 and B2.
4. **Contract and contents** at the commit, as in 4.0.
5. **Verification:** CI and the deploys at the commit; the STP's manual cases
   run on the preview, each with its result, and STP §9 updated.
6. **Known problems:** start from [VDD 4.0 §3.7](./VDD-4.0.md#37-possible-problems-and-known-errors)
   and the STP's defect list; mark what was fixed and by which pull request.

## 3. Version description

To be written at the cut, with the sections of
[VDD 4.0](./VDD-4.0.md): 3.1 inventory of materials released, 3.2 software
contents, 3.3 changes installed, 3.4 adaptation data, 3.5 related documents,
3.6 installation instructions, 3.7 possible problems and known errors.

## 4. Verification

To be recorded at the cut.

## 5. Change record

| Date       | Change                                                                     |
| ---------- | -------------------------------------------------------------------------- |
| 2026-12-11 | Stub: 5.0 is written when the semester ends, because it does not exist yet |
