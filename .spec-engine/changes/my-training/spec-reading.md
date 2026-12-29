# Second reading of the specification (branch claude/spec-draft, commit 8fbaca9)

## A. Repair before closing
1. Chosen by Radek, missing: demonstrations in the plan view. Card 6QDV "Choose what the plan view shows on the body": Radek took option 4, which includes "Also shows each exercise in motion". ATL-08 puts the clip on the exercise page only. PLN-06 (plan view) names load and list, no motion. Not named as left out.
2. Said by Radek, missing: "Take color pallete from zohelo project" (GUMk). It is in input.md and 02_ARCH.md, in no requirement. USE-06 speaks only of light and dark.
3. approvals.md, "What the owner did", item 1 is false. It says of the 22:27 card: "the card said that 42 of 126 requirements rest on proposals". The full text of that card (4udQ) has no such number. By the coordinator's 22:25 report it stood on the earlier card in the rutkala project. That earlier press, "Yes, approve all" (22:25:16), is missing from a list that says "in order". The section "Opened once more" has a looser version ("the owner had been told").
4. comparison.md, "32 have the owner's words" is false. 26 cite an owner link; PLN-01, SET-01, SET-02, SET-04, ANA-05, SWP-01 have only "brief" (or brief with a finding/proposal), and the brief is Muse's message. The SRS never defines "brief", so a reader takes it for Radek's.
5. ATL-11 cannot be done: "The exercises in the user's plans are checked first", but plans never leave the phone (SEC-01), so no outside checker knows them. Who checks is not said.
6. FND-04 against OPS-01/OPS-05: an older version that meets newer data "changes nothing" and only says so; after going back "the data stays readable". Both hold only with the rule in 02_ARCH.md line 162 (older version must be able to read the new form first). The SRS lacks it. FND-02 does not say that bringing back the copy loses later sessions.
7. Hard set (section 9) is "a working set that is not a warm-up". SET-01 makes working, back-off, drop and as-many-as-possible separate kinds, so read literally the last three do not count; SET-03 counts drop sets. Stretching and cardio (ATL-01) have no rule, so a stretch could count as load.

## B. Asked for in the first message, missing and not named as out
- %1RM as a load; RPE (only reps in reserve is kept)
- rest as a target of an ordinary set: SET-04 has none, though SES-02 "starts its rest time"
- distance as a measure: SES-06 has reps or seconds, though the atlas holds cardio
- warm-up block, ordered main block, finisher/cool-down
- macrocycle, split type
- difficulty, form cues, common mistakes, caution tags (SAF-01 mentions cautions, nothing shows them)
- two-level list of muscles (14-16 groups, 28-35 muscles). The SRS gives no number or list, although "exactly which muscles" is the core. The 35/16 stands only in other files.
Section 8 says "Nothing is left out". That is false. Readiness, recovery and session feeling are properly excluded.

## C. Contradictions with Radek's choices
No flat contradiction found. Two narrowings:
- PLN-07 marks "low" only "when a block aims at muscle growth". Card: "Also shows muscles that get too little", without that condition. Marked "proposal", but not listed as a doubt.
- Radek chose "week and block". BOD-01, PLN-06, ANA-01 use a cycle of 7 to 10 days; section 1 still says "week". No planned week exists when the cycle is longer.

## D. The 34 faults
33 repaired in 01_SRS.md: PLN-09 and SWP-03 lost the owner mark, ATL-05 and BOD-01 got the right card, additions carry "proposal" or a finding.
Still wrong: SET-06 keeps the owner link of which owner-reading.md says "it does not support this". The missing reserve rule is back. So comparison.md, "All 34 are repaired", is not true.
Related: initial-spec.md marks Swaps and Sets and progression "owner" with a link to Muse's message; it explains this, but its reason ("no other mark") does not fit the SRS, which uses "brief".

## E. proposals.md
Count right: 61 of 123, all in the tables.
Untrue: ANA-07 "best estimate is also needed for suggestions (SET-07)": SET-06/07 use reps, load and reserve only. ANA-09 quotes "What it did" as the first message; those words are not there, they are close to section 1 of the SRS.
Wrong the other way: SEC-01 is listed as asked for by nobody, but the "Only you" card (3f5B) says "Data stays on your phone; nobody else can see".
Fails its own test ("without it something the owner chose does not work"): PLN-08, PLN-05, ANA-07, FLX-01, USE-01 (rests on an assumption). PLN-08 and ANA-07 are also called "useful by Claude's judgement only" in the same file.
Circular: FND-07 "See above", where it says only that nobody asked; it stands under data loss without any loss. ATL-14 and SES-08 "follow from" other proposals.
Wrong table: FIL-06 is privacy; USE-06, USE-07, PER-01 to 03 are use, not data loss.
Text not covered: ATL-10's variants and own history.
Gap: 35 requirements mix a source with "proposal". The head of the SRS sends the reader to proposals.md for what nobody asked for, but those additions have no reason there. Our own numbers not listed as weak: SWP-06 four sessions, SET-08 two exercises twice, RIR 5, SEC-03 14 days.
I would drop PLN-08, ANA-07 and FLX-01, and keep FND-07 only with an honest reason.

## F. Other contradictions and untestable text
- FND-05 "all ... exercise names ... exist in Polish and English" against FND-06 and section 6 (about 800 have no Polish name).
- USE-05 "starts at the next opening and never in the middle of a session": reopening during a running session is both.
- TOD-03 "low in this cycle" against PLN-07 "in 7 days", growth blocks only. No rule for plans without a block (PLN-02).
- PLN-08: no rule for fewer than four weeks of data or after a deload.
- SET-06 "success", SET-08 "fall below their last result", SWP-06 "not improved": measure not defined (load, reps, estimate?). A deload can trigger SET-08 and SWP-06.
- FIL-06 "all data can be erased": does it include the copy of FND-02 and archived plans (DAT-01)?
- PER-01, CMP-01 "Radek's phone": model unknown; "every phone" (USE-06) and "Gate 2" are no exact example, as VER-01 demands.
- Section 8 "today's plans" is left over from v1.

## G. Does it look approved?
The head of the SRS, proposals.md and approvals.md say plainly that Radek did not review it. Good. Remaining: approvals.md heads a column "The owner's words" over pressed options ("Approve the design", "Approve the list"). Its line that questions 6 to 8 were answered "not by the owner's own click. questions.md says so" is out of date: questions.md now records the 22:27 press.

## Not checked
Cards and messages of the rutkala project (only this thread's reports of them); 22:43 words seen only as copied in the thread and files; the sources behind R-1 to R-61, and whether each finding carries its requirement; backlog, design and code apart from single searches; the framework's own scripts were not run (I counted sources with my own script).


---

# Check of the repairs (claude/spec-draft, 96da3f4)

A to G is mostly repaired. The counts hold (120, 55, 36, the 5 ids).

## 1. Not or wrongly repaired
- approvals.md, "in order", still omits the press "Yes, approve all" (22:25); it names only that card's number.
- approvals.md: "the repairs were read once more (end of that file)". spec-reading.md has no such end yet.
- SRS section 8 does not name as left out: force type, compound/isolation and the order built on it.
- CMP-01 now requires an iPhone and no longer names Radek's phone. Only Android is known; no reason is given.

## 2. New faults
1. **USE-05 can block updates for good.** A new version starts only "while no session is running or interrupted", but an interrupted session may stay open without limit (TOD-02). OPS-05's version put back "at the next opening" is blocked too. Say "running" only.
2. **SET-04, percentage load.** When the estimate changes, the kilograms change without a tap. Section 2 excludes that (Q6). Fix the kilograms until accepted. No rule when there is no estimate.
3. **Three windows for "low":** week from Monday (section 9), "7 days" (PLN-07), "last 7 days" (TOD-03). After a deload, TOD-03 still counts deload days.
4. **Section 9, "Result":** a session of up to 10 reps cannot be compared with one above 10; SET-08 and SWP-06 need that.
5. **Section 8:** session RPE "refused by the owner" exceeds the card, which named soreness, sleep and energy.
6. **proposals.md:** "cycles of 7 to 10 days (first message)" is untrue; it says 8 to 10.

Owner sources of USE-08, SEC-01, ATL-08 and PLN-07 hold. FND-04 and OPS-01 now agree.

## 3. Weak reasons
- PLN-01: "PLN-07 needs the aim". No longer; marks are switched off by hand.
- PLN-05 (ease of use table): "twenty sessions ... typed again". Session plans are reused in cycles (PLN-02, PLN-03).
- SES-01: "always the next one" conflicts with SES-03 (skip, reorder).
- SES-06, time of each set: no requirement shows the rest between sets.
- PLN-04, FIL-04: say only that the number is ours.
- SES-04, REL-01, ANA-09: no outside source, so not for this table.

"A second Claude judged every reason" is true only of the earlier tables, not of this one or the rewritten reasons.

Not checked: design and backlog against the new text (02_ARCH.md line 11 still names USE-01).
