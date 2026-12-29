# Approvals so far, and why the research is open again

## The owner's approvals
Copied from `state.json` as it stood on main until 29 December 2026 (commit e848fd2). Nothing here was changed or dated again.

| Step | Files | What it covers | The owner's words | Where | Date | Seal then |
| --- | --- | --- | --- | --- | --- | --- |
| specification | 01_SRS.md | what the app does | "I accept the specification" | [message](https://claude.ai/code/project/chan_01DouuUUoLREQM33YM9cTDCS?thread=cmsg_01DouuUUoLREQM33YM9cTDCSE7j3hEaS1AZf4zWQV9Axe4) | 2026-12-29 | `6055e3654535e73a` |
| design | 02_ARCH.md, design.json, feasibility.md | how it is built and looks | "Approve the design" | [message](https://claude.ai/code/project/chan_01DouuUUoLREQM33YM9cTDCS?thread=cmsg_01DouuUUoLREQM33YM9cTDCSQ7y9PLtH6mN9A6bSNdD34i) | 2026-12-29 | `5327608cd4347d77` |
| backlog | 03_BACKLOG.json, backlog-notes.md | the list of tasks (248 when approved; two were split afterwards for rule B-16, so 250) | "Approve the list" | [message](https://claude.ai/code/project/chan_01DouuUUoLREQM33YM9cTDCS?thread=cmsg_01DouuUUoLREQM33YM9cTDCSWJ3wTXhtJeXGV344CZWmur) | 2026-12-29 | `23e1fe4ccab8851e` |

Questions 6 to 8 were answered through a message of another assistant (Muse) that said the owner takes the recommended options, not by the owner's own click. `questions.md` says so.

## Reopened on 29 December 2026
The step "research" was closed although it was not finished. A check against `LIFECYCLE.md` found:
- 30 of 52 topics have no source: 18 said "still to be researched", 12 said that v1 stays as it is, which is no research. Today, Guide and Account have no source at all.
- No second session tried to disprove the findings.
- The script that opens every link had never been run where it can reach them. On GitHub it opened 15 of 22, and in one of these it did not find the quoted words (R-4).
- `state.json` names no list of standard elements for this type of product.

So research and every step after it are open in `state.json`. Their files stay where they are, because the assembly line reads them. The 21 tasks already on main stay. No paid round starts before that.

Until the evening of 29 December `gates` had a second reason to be red: the framework's program called every later file a fault while an earlier step was open. The lab repaired it (commit 41289e7, used since PR 282; now 771362d). Later files may now stay as they are on main; a changed one is refused while an earlier step is open.

## Research closed again on 29 December 2026
All 52 topics have a source, a second session tried to disprove the findings (`second-reading.md`), the link check has run (`quotes-report.md`), and the lab's list of standard elements for this type of product exists (set `offline-app`). The specification and every later step stay open; the owner's old approvals do not count for a changed text.

## Opened once more in the evening of 29 December 2026
The review of the earlier app had taken for granted that the owner uses it. `input.md` was corrected (PR 286, 288), so every later step was opened and is checked against it again. The specification stays open. On a card at 22:27 UTC the owner pressed "Yes, I confirm" for the corrected specification and the answers to questions 6 to 8. The answers stand. **The approval of the specification is not used:** the text has changed since, and the owner had been told that 42 of its 126 requirements rest only on proposals, when 73 had no source outside Claude and the earlier app.
