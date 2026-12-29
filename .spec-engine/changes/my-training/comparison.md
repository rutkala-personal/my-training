# Research compared with the approved specification

29 December 2026. How the specification differs from the text the owner accepted that morning, and why. Decided by Claude (`approvals.md`), not reviewed by the owner.

## Changes of what the app does
| No | Today | Proposed | Reason |
|---|---|---|---|
| 1 | PLN-07 marks a muscle group "low" below 10 hard sets in 7 days, also in a deload | No "low" marks in a deload | A deload starts with half the sets (PLN-04), so most groups would be marked for doing what was planned |
| 2 | nothing | The screen stays on during a session, where the phone allows it | R-33. It stands in task SESS-006 only. On an iPhone it needs iOS 18.4 or later |
| 3 | A new version starts by itself at the next opening | The app also says that a new version waits | R-24 and the draft list. The user sees why something changed |
| 4 | CMP-01 wants the app on the home screen | The app explains how to put it there | In a normal Safari tab, data may be deleted after 7 days without use; on the home screen the days are counted separately (R-44) |
| 5 | The app offers an export after 14 days (FIL-03) | It also says that clearing the browser data or losing the phone deletes everything | No one else holds a copy |
| 6 | nothing | With the app open in two windows, neither overwrites the other | R-24. Otherwise entries can be lost |
| 7 | A tapped area shows one name | Where an area stands for several muscles, or for a part of one, its page names them | 12 of our 35 do. "Upper abs" and "lower abs" are areas of one muscle; "Soleus" also holds the outer calf. See `muscle-names.md` |

## Added after the lab's list of standard elements
The lab's list for offline apps on the phone (set `offline-app`, commit 771362d) has 26 elements. Together with the 27 for every product, 47 are covered and 6 do not apply. New in the draft for them:
| Requirement | What | Was it there before? |
|---|---|---|
| FIL-09, FIL-10 | An empty app offers a start or a saved file; on an iPhone the home screen comes first | partly in task FILE-005 |
| ACC-02 | Only the owner can open the address; the app on the phone works without the sign-in | the owner's decision, not in the specification |
| OPS-04 | The address is meant to last | new |
| OPS-05 | Going back reaches the phone too, and is tried once | partly in OPS-01 |
| REL-04, REL-05 | Everything works offline; versions never mix | in design and tasks |
| USE-06, USE-07 | Fits every phone, light and dark; back leads one screen back | in design and tasks |
| FIL-05, SEC-01, CMP-01 | When permanent storage is asked for; the browser's rule against sending data away; own window and icon | made more exact |

## The old app is no reason any more
On 29 December 2026 the owner said, by the report of the rutkala project, that they do not have the old app and start with an empty one. Nobody had ever said that they use it or have data in it: another assistant wrote that v1 was accepted and that two weeks of real use were "still open", and Claude's review took the data for granted.

**A wrong label, found the same evening.** 28 requirements named "owner" as a source with a link to the tab "v1 review" of the design document. That tab is Claude's own review of the code, not the owner's words. For 25 it was the only source, and 6 more rested on v1's code. So 73 of the 126 requirements had no source outside Claude and v1, not 42 as the owner had been told. The labels are corrected. A second Claude then read every "owner" mark against the messages (`owner-reading.md`): 7 held, 25 said more than the owner did, 2 were wrong (PLN-09, SWP-03). They are repaired. After that a second Claude read the whole text against the owner's words (`spec-reading.md`). It found two choices of the owner that were missing (motion in the plan, colours of zohelo; now ATL-08, USE-08), a mark that was narrower than chosen (PLN-07), points of the first message left out without a word (now built, or named in section 8 of the specification), and weak reasons (PLN-08, ANA-07, FLX-01 are out). Now 55 of 120 requirements rest on Claude's proposal alone. The script counts 36 with the owner's words, but it counts the first message too, which another assistant wrote; 5 of the 36 rest on that message without a word of the owner or a finding (ATL-10, PLN-01, SET-02, SET-06, ANA-05).

The same reading found a rule of the first message that had been dropped without a word: progression by reps in reserve. It is back in SET-06, which no longer names the owner as its source.

| What | Now |
|---|---|
| FND-03 (old logs become sets), the move of old data in FND-01, FIL-02, FIL-09, VER-02 | out; moving between versions of the new app stays |
| ACC-01, optional Google sign-in | out: there is no server it could sign in to, and the address already has its own sign-in (ACC-02) |
| ANA-08, streak | out: no source and no word of the owner; days since the last training (ANA-04) and planned against done (ANA-01) stay |
| ATL-14, ATL-15, SES-04, SES-05, ANA-09, TOD-02, DAT-01 | stay as Claude's proposals; reasons in `proposals.md` |
| PLN-02, PLN-03, PLN-10, SES-01, TOD-01, FIL-01, FIL-02, FIL-04, GUI-01, CMP-01 | stay; research supports them, wholly or in part (R-10, R-16, R-21, R-29, R-35, R-42, R-44, R-45, R-46, R-50, R-52) |
| SES-06, SES-07, ANA-05 | stay; the first message asks for them, and Q3 needs the first two |
| FND-01, FND-02, FND-04, USE-03, CON-01, REL-01, REL-02, SEC-02, MNT-01, VER-02 | stay as technical proposals: they protect data or quality |

The research notes in the first message came from another assistant too, not from the owner.

## Changes of reasons only
- PLN-04: "half the sets" is ours; the source names no amount. PLN-07: the line of 10 has a source, counting a helping muscle as half a set in it comes from R-3.
- SWP-05: "gives no warning" is ours. The source warns of frequent change, R-58 says that data is too thin for a rule.
- ANA-06: the source tested the bench press. R-59 reports larger errors for the deadlift and lower body. The app calls the number an estimate already.
- USE-02: R-5 is one rule of WCAG 2.2, not all of it.
- Section 10: findings R-1 to R-61.
- Design, risk on iPhone: WebKit's own words are now known (R-44).

## Looked at, nothing to change
Moving without dragging, help in the same place, languages without flags, darker or lighter scale, blocked addresses, full storage, newer data in an older app: covered by the design or a task (see `second-reading.md`).

## The finished tasks
The objectives of the finished tasks do not contain any of the points above. The list of muscles (CONT-003), marks (PLAN-005), rest timer (SESS-006), offline part (CORE-037), database (CORE-012) and estimate (STAT-006) are not built yet, so no built code is replaced by this.

## Not checked
The 35 muscles were compared in `muscle-names.md`; what is open there stands at its end. No other app was opened or tried.
