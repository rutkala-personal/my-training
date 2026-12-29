# Requirements nobody asked for, and why they stay

55 of the 120 requirements have neither the owner's words nor a source from outside (counted by the framework's script, `sources`, commit 7256194). Each is Claude's proposal. The owner has not reviewed or approved them.

Why Claude decides: on 29 December 2026 (22:43 UTC) the owner wrote: "I want you make all recommended decisions. I will.not review before release. I will validate only on deployedz production.products". So the owner judges these in the live app. Any of them can go then.

A requirement stays only if at least one holds: without it something the owner chose does not work; without it data can be lost or shown wrongly; without it a mistake costs the owner money or privacy. A few stay for ease of use only, and are named as that.

A second Claude judged the reasons on 29 December 2026 in two readings (`spec-reading.md`). Out because their reason was weak: PLN-08 (a mark "more than usual"), ANA-07 (records), FLX-01 (room for another language or figure). USE-01 became part of SES-01.

## The weakest ones
Look at these first in the live app. They are useful by Claude's judgement only.

| Requirement | Doubt |
|---|---|
| FIL-03 export after 14 days | That a copy is needed is sure, the 14 days are our number |
| PER-01, PER-02 times | 2 seconds and 0.2 seconds are our targets. They are checked on an imitated middle-class phone, not on the owner's |

## Ease of use only
| Requirement | Reason |
|---|---|
| FND-07 | The height of a bench or a grip has to be the same next time, or the comparison with the last result means little. Without a note it stands on paper |
| PLN-05 | Session plans can be used again without it. But cycles, their days and the deload of the next block would be set up again by hand |
| USE-06, USE-07 | A button under the bar of the phone, or a back gesture that closes the app, stops the work in a session |
| PER-01, PER-02, PER-03 | The app is used in short rests, and gyms often have poor reception (our assumption) |

## Needed so that something the owner chose works
| Requirement | Reason |
|---|---|
| FND-06 | The owner chose two languages. About 800 exercises have no Polish name, so the gap must be shown and not hidden |
| ATL-03 | 1,170 exercises (chosen) cannot be found by scrolling. A phone keyboard often leaves out Polish letters |
| ATL-10 | "Pick an exercise" is the centre of the request. Its page has to say how it is done and with what |
| ATL-11 | Names and gradings were made partly by Claude. One that nobody compared must not look compared |
| ATL-12 | No list has every exercise. A missing one would leave a hole in plan and body |
| ATL-14 | The app never links without a tap (ATL-13), so there will be exercises without a link. They must not block the training |
| ATL-15 | Planned against done (chosen) is wrong when the history is split by plan |
| BOD-02 | The body map (chosen) shows front and back. Deep muscles would be missing from it silently |
| BOD-03 | 188 of the 807 strength exercises have no fine grading. A finer colour would be invented |
| PLN-09 | A plan is changed to see its effect on the body. With saving first, a trial would overwrite the plan |
| SET-03 | Load is counted in sets. Without a rule a drop set would count up to four times |
| SET-05 | Pull-ups with a belt or a band, and one-arm work, cannot be written down correctly otherwise |
| SES-03 | In a gym equipment is taken. The log must then say what was done and the plan must stay |
| SES-04, SES-05 | A phone call or a closed app must not end or stretch a session. The code has the first already |
| SES-08 | The body shows what was done (chosen). A wrong grading would otherwise stay in every past view |
| ANA-02 | Planned against done (chosen) needs the reason of a difference, or a swap looks like a missed exercise |
| ANA-09 | Planned against done (chosen) needs the past sessions. The code has it already |
| SWP-03 | A swap is chosen for its muscles. The link between atlas, plan and body is the owner's main request |
| TOD-02 | An old open session would block today's training |
| GUI-02 | The colours (chosen) look like a measurement and are a judgement |
| MNT-02 | Atlas, plan and analysis must not show three different loads for the same training |

## Needed so that no data is lost or shown wrongly
| Requirement | Reason |
|---|---|
| FND-01, FND-02, FND-04 | The phone holds the only copy. The app will change often, and each change of the stored data is the moment when all of it can be lost |
| LIC-03 | The exercise base comes from outside and changes. A silent change would alter links and past loads |
| FIL-03 | The phone holds the only copy, and a phone can be lost |
| USE-03 | An empty screen without words looks like lost data |
| USE-05 | A new version in the middle of a session could lose the entry being typed |
| DAT-01 | A deleted exercise must not make old training unreadable |
| REL-01, REL-02, REL-03, REL-05 | Half a save, a closed app, a fault in the body map or two mixed versions would each cost training data or a session |
| MNT-01 | Code of another assistant is used again. Without tests a change breaks it unseen |
| OPS-01, OPS-02, OPS-05 | Releases go out without the owner's review, so a bad one must be undone quickly, on the phone too |
| OPS-03, OPS-04 | The data is tied to the address. If the address ends, the data must be out first |
| VER-01, VER-02, VER-03 | The owner looks only at the live app. Everything before that has to be proved by script |

## Needed for privacy, money or safety
| Requirement | Reason |
|---|---|
| FIL-06 | Phones are sold and given away. The data is the owner's to remove |
| SEC-02 | A broken or foreign file must not damage what is stored |
| SEC-03 | A known fault in an outside part would be open on the owner's phone |
| CON-01 | The code is built by a line on GitHub, which has only the repository |
| CON-02 | The owner's money is limited and the hosting was chosen as free |
| SAF-01 | The app suggests loads. It must not sound like a doctor |

## Our additions to requirements that have a source
These carry "proposal" beside their source. The source covers the core; the addition is ours.
| Requirement | Ours | Reason |
|---|---|---|
| FND-05 | works at once, is remembered | otherwise it has to be set each time |
| ATL-02, SWP-02 | several places, one tap shows everything | the owner trains in more than one place or away from the usual one (assumption) |
| ATL-04 | more filters than the muscle | 1,170 entries; one muscle alone leaves up to hundreds |
| ATL-05, BOD-05, PLN-06, ANA-01, ANA-04 | the same as a list, main muscles first, by group | colour alone is not enough (USE-02); 35 muscles are too many for an overview |
| ATL-08 | loops, says when there is none | a movement is seen by repetition; an empty place looks like a fault |
| ATL-10 | variants and own history | from there a swap and the next load are chosen |
| ATL-13 | the app proposes the link | searching 1,170 entries for each own exercise is slow |
| BOD-01, PLN-06, ANA-01 | a cycle beside the week | cycles of 8 to 10 days (first message) do not fit a week |
| PLN-01, PLN-03 | an aim for each block; the rest of the cycle moves along if wished | the aim says why the block looks as it does and which marks make sense; a missed day is common |
| PLN-04 | starts with half the sets | our number; the first message names 30 to 50 percent |
| PLN-07, TOD-03 | own line for each group, off for a block or a deload, shown on Today | 10 sets fit growth, not every aim |
| SET-04, SES-06 | every target optional; time of each set | not every exercise is planned in detail; the time gives the order of the sets and the length of the session |
| SET-06, SET-07 | step for each exercise, numbers shown, "no" is remembered | 2.5 kg is little for a squat and much for a curl; the owner decides, so the ground must be visible |
| SET-08, SWP-06 | two exercises twice in a row; four sessions | **our numbers, no source.** Both only suggest |
| SES-01 | no scrolling | most often the set to record is the next one; another can still be chosen (SES-03) |
| SES-07 | own copy of the name too | a renamed exercise must stay readable |
| ANA-05 | says what is not in it | the number misleads otherwise |
| SWP-01 | once or from now on | equipment taken today is no reason to change the plan |
| SWP-05 | no warning | the data is too thin for a rule (R-58) |
| FIL-02, FIL-09 | checked and shown before anything is replaced; counts compared | a wrong file would delete the only copy |
| FIL-04 | ten years, four sessions a week | our number: a long use, so that space is not found missing late |
| FIL-10, USE-04, CMP-01, REL-04 | order of the first steps, words for both phones, own name, says what is missing offline | the phone keeps data more safely from the home screen (R-44) |
| ACC-02 | the words shown, the record of sign-ins | the owner must know why updates stop; an unknown sign-in must be visible |
| SEC-01 | rule in the browser, no tracking | keeps "only you" true also when a part of the program is faulty |
| USE-08 | colours zohelo does not have | the figure needs steps of load |

Other numbers of ours: 5 reps in reserve as the end of a hard set (section 9), 14 days for a known fault (SEC-03).
