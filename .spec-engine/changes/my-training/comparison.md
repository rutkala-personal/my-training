# Research compared with the approved specification

29 December 2026. The approved text is unchanged. What follows are proposals for the next approval.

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
| FIL-09, FIL-10, change in FND-01 | The data from the old app comes by a file | planned in task FILE-005, not in the specification; see `data-move.md` |
| ACC-02 | Only the owner can open the address; the app on the phone works without the sign-in | the owner's decision, not in the specification |
| OPS-04 | The address is meant to last | new |
| OPS-05 | Going back reaches the phone too, and is tried once | partly in OPS-01 |
| REL-04, REL-05 | Everything works offline; versions never mix | in design and tasks |
| USE-06, USE-07 | Fits every phone, light and dark; back leads one screen back | in design and tasks |
| FIL-05, SEC-01, CMP-01 | When permanent storage is asked for; the browser's rule against sending data away; own window and icon | made more exact |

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
