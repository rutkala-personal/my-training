# Approvals so far, and why the research is open again

## The owner's approvals
Copied from `state.json` as it stood on main until 29 December 2026 (commit e848fd2). Nothing here was changed or dated again.

| Step | Files | What it covers | Words typed, or option pressed | Where | Date | Seal then |
| --- | --- | --- | --- | --- | --- | --- |
| specification | 01_SRS.md | what the app does | "I accept the specification" | [message](https://claude.ai/code/project/chan_01DouuUUoLREQM33YM9cTDCS?thread=cmsg_01DouuUUoLREQM33YM9cTDCSE7j3hEaS1AZf4zWQV9Axe4) | 2026-12-29 | `6055e3654535e73a` |
| design | 02_ARCH.md, design.json, feasibility.md | how it is built and looks | "Approve the design" | [message](https://claude.ai/code/project/chan_01DouuUUoLREQM33YM9cTDCS?thread=cmsg_01DouuUUoLREQM33YM9cTDCSQ7y9PLtH6mN9A6bSNdD34i) | 2026-12-29 | `5327608cd4347d77` |
| backlog | 03_BACKLOG.json, backlog-notes.md | the list of tasks (248 when approved; two were split afterwards for rule B-16, so 250) | "Approve the list" | [message](https://claude.ai/code/project/chan_01DouuUUoLREQM33YM9cTDCS?thread=cmsg_01DouuUUoLREQM33YM9cTDCSWJ3wTXhtJeXGV344CZWmur) | 2026-12-29 | `23e1fe4ccab8851e` |

Questions 6 to 8 were answered through a message of another assistant (Muse) that said the owner takes the recommended options, not by the owner's own click. At 22:27 UTC the owner confirmed them on a card.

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

## The corrected specification: decided by Claude, not approved by the owner (29 December 2026, late evening)

What the owner did for this text, in order:
1. 22:27 UTC, a card here: "Yes, I confirm", to the three answers 6 to 8 and to "the specification with the ten changes". The answers count (`questions.md`). For the text it does not count: at 22:25 UTC, the owner pressed "Yes, approve all" on a card in the rutkala project (reported from there, not read here). It told the owner that 42 of 126 requirements rest on proposals, and the right number was 73. The text has changed since as well.
2. 22:43 UTC, in the rutkala project (message cmsg_012fij7cNndLKtQojFeX6DCKKNZMRtM9cjjo8zgLtbx8gg, copied here by the server): "I want you make all recommended decisions. I will.not review before release. I will validate only on deployedz production.products".
3. 22:43 UTC, same place (cmsg_012fij7cNndLKtQojFeX6DCKCdm8NnkM5162JpFoFFme9E): "I accept that", to the answer that money above the limits, new access, permanent deleting and contacting people still come to the owner, and that facts only the owner knows stay out until they are given.

So nobody asked the owner again. **These words are the ground on which Claude decides. They are not a review of this text and not an approval of it.**

Decided by Claude:
| Decision | Reason |
| --- | --- |
| Moving data of the earlier app is out (FND-03 and parts of others) | the owner does not have that app and starts empty |
| Google sign-in inside the app is out (ACC-01) | there is no server to sign in to, and the address has its own sign-in (ACC-02) |
| The weekly streak is out (ANA-08) | no source and no word of the owner; days since the last training and planned against done stay |
| 55 requirements nobody asked for stay, 3 went out as weak | each has a reason in `proposals.md`, the weakest are named there first |
| Points of the first message are built or named as left out | section 8 of the specification |

**Checked by a second Claude** that did not write the text, against the owner's own messages and choices: `spec-reading.md`, 29 December 2026. The repairs were read once more by the same second Claude (end of that file), and what it found then is repaired too.

The step "specification" is closed with this decision of Claude, not with words of the owner. The card of 22:27 UTC is a real choice, but for a text with the old data move and a wrong number behind it. The second reader is a separate Claude agent, started from the thread that wrote the text, with no part in writing it; it is not a separate session.
