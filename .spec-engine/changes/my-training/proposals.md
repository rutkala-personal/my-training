# Requirements nobody asked for, and why they stay

61 of the 123 requirements have neither the owner's words nor a source from outside (counted by the framework's script, `sources`, commit 7256194). Each is Claude's proposal. The owner has not reviewed or approved them.

Why Claude decides: on 29 December 2026 (22:43 UTC) the owner wrote: "I want you make all recommended decisions. I will.not review before release. I will validate only on deployedz production.products". So the owner judges these in the live app. Any of them can go then.

A requirement stays only if at least one holds: without it something the owner chose does not work; without it data can be lost or shown wrongly; without it a mistake costs the owner money or privacy.

## The weakest ones
Look at these first in the live app. They are useful by Claude's judgement only.

| Requirement | Doubt |
|---|---|
| PLN-08 "more than usual" | The mark compares with the user's own past, which is a fact. The line of "half above" is our number, without a source |
| FIL-03 export after 14 days | That a copy is needed is sure, the 14 days are our number |
| PER-01, PER-02 times | 2 seconds and 0.2 seconds are our targets. The first can only be measured on the owner's phone, whose model is unknown |
| ANA-07 records | Nobody asked for them. The best estimate is also needed for suggestions (SET-07), the other two are cheap views of the same log |
| FND-07 notes | Nobody asked for them. They cost one field, and without them a setting of a machine has to be remembered |

## Needed so that something the owner chose works
| Requirement | Reason |
|---|---|
| FND-06 | The owner chose two languages. About 800 exercises have no Polish name, so the gap must be shown and not hidden |
| ATL-03 | 1,170 exercises (chosen) cannot be found by scrolling. A phone keyboard often leaves out Polish letters |
| ATL-10 | "Pick an exercise" is the centre of the request. Its page has to say how it is done and with what |
| ATL-11 | Names and gradings were made partly by Claude. An unchecked one must not look checked |
| ATL-12 | No list has every exercise. A missing one would leave a hole in plan and body |
| ATL-14 | Follows from ATL-12 and ATL-13: an exercise without a link must not block the training |
| ATL-15 | Planned against done (chosen) is wrong when the history is split by plan |
| BOD-02 | The body map (chosen) shows front and back. Deep muscles would be missing from it silently |
| BOD-03 | 188 of the 807 strength exercises have no fine grading. A finer colour would be invented |
| PLN-05 | Blocks (chosen) repeat with small changes. Without a copy each is typed again |
| PLN-08 | The plan view shows what the body will do (chosen). A jump that was not meant is seen only next to one's own past |
| PLN-09 | A plan is changed to see its effect on the body. With saving first, a trial would overwrite the plan |
| SET-03 | Load is counted in sets. Without a rule a drop set would count up to four times |
| SET-05 | Pull-ups with a belt or a band, and one-arm work, cannot be written down correctly otherwise |
| SES-03 | In a gym equipment is taken. The log must then say what was done and the plan must stay |
| SES-04, SES-05 | A phone call or a closed app must not end or stretch a session. The code has the first already |
| SES-08 | A wrong grading is corrected once and the past is right too. It follows from ATL-12 |
| ANA-02 | Planned against done (chosen) needs the reason of a difference, or a swap looks like a missed exercise |
| ANA-07 | See above |
| ANA-09 | "What it did" (first message) needs the past sessions. The code has it already |
| SWP-03 | A swap is chosen for its muscles. The link between atlas, plan and body is the owner's main request |
| TOD-02 | An old open session would block today's training |
| GUI-02 | The colours (chosen) look like a measurement and are a judgement |
| USE-01 | The app is used between sets, by our assumption with one hand |
| MNT-02 | Atlas, plan and analysis must not show three different loads for the same training |
| FLX-01 | Two languages and a figure from outside. If the figure's licence or quality fails, it must be possible to change it |

## Needed so that no data is lost or shown wrongly
| Requirement | Reason |
|---|---|
| FND-01, FND-02, FND-04 | The phone holds the only copy. The app will change often, and each change of the stored data is the moment when all of it can be lost |
| FND-07 | See above |
| LIC-03 | The exercise base comes from outside and changes. A silent change would alter links and past loads |
| FIL-03 | The phone holds the only copy, and a phone can be lost |
| FIL-06 | Phones are sold and given away. The data is the owner's to remove |
| USE-03 | An empty screen without words looks like lost data |
| USE-05 | A new version in the middle of a session could lose the entry being typed |
| USE-06, USE-07 | A button under the bar of the phone or a back gesture that closes the app stops the work in a session. The phone model is unknown, so every width must fit |
| PER-01, PER-02, PER-03 | Gyms often have poor reception, and the app is used in short rests. Slow or missing then means not used |
| DAT-01 | A deleted exercise must not make old training unreadable |
| REL-01, REL-02, REL-03, REL-05 | Half a save, a closed app, a fault in the body map or two mixed versions would each cost training data or a session |
| MNT-01 | Code of another assistant is used again. Without tests a change breaks it unseen |
| OPS-01, OPS-02, OPS-05 | Releases go out without the owner's review, so a bad one must be undone quickly, on the phone too |
| OPS-03, OPS-04 | The data is tied to the address. If the address ends, the data must be out first |
| VER-01, VER-02, VER-03 | The owner looks only at the live app. Everything before that has to be proved by script |

## Needed for privacy, money or safety
| Requirement | Reason |
|---|---|
| SEC-01 | Training data is personal, and the owner chose "only you" |
| SEC-02 | A broken or foreign file must not damage what is stored |
| SEC-03 | A known fault in an outside part would be open on the owner's phone |
| CON-01 | The code is built by a line on GitHub, which has only the repository |
| CON-02 | The owner's money is limited and the hosting was chosen as free |
| SAF-01 | The app suggests loads. It must not sound like a doctor |
