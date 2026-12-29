# my-training: full specification

Specification, 29 December 2026. It says what the product does and why. How it is built follows in the design. The owner accepted an earlier text; this one was decided by Claude on the owner's word of 22:43 UTC that day (`approvals.md`), and the owner judges it in the live app. Requirements that nobody asked for are in `proposals.md` with their reasons.

## 1. Purpose
One place where a strength plan, the log of what was done and a picture of the body belong together. Picking an exercise shows which muscles work. Tapping a muscle shows its exercises. Opening a session, week or block shows what the body will do, and afterwards what it did.

## 2. Scope
**In:** the exercise atlas, the body map, blocks and weeks, sets with their own targets, planned against done, swaps, suggestions, two languages, and safe upgrades of the stored data.
**Out:** sleep, soreness, energy and any recovery percentage (Q2); body measurements and photos (Q1); other users and sharing (Q5); changes to the plan without a tap, and plans written by the app (Q6); nutrition; reminders; data of the earlier app, which the owner does not have.

## 3. Product perspective
The product is built from the code of an earlier app (v1), which another assistant wrote. The owner does not have that app and starts with an empty one. So v1 is code that can be used again, and never a reason for a requirement. Each requirement says whether the code has it already, has to change, or is new.

## 4. Product functions
Thirteen parts: a foundation, and modules for atlas, body map, plan, sets and progression, session and log, analysis, swaps, content and licences, Today, files, guide and account.

## 5. User characteristics
One user, Radek (Q5). Wants to know why a movement works, not only which muscles it uses (Q4). My assumption: the app is used one-handed, between sets, often without a connection.

## 6. Limitations
- Muscle shares are an ordered judgement, not a measurement. The app never shows them as a percentage of activation.
- About 800 of the 1,170 exercises have no Polish name yet, and 188 of the 807 strength exercises have no fine muscle grading.
- A 3D clip colours muscles by the coarser list of its source, so it can differ from the body map.

## 7. Assumptions and dependencies
- The exercise base, the finer grading and the Polish names come from three outside projects (content and licences).
- The phone is the only place the data lives, so an export is the only copy outside it.

## 8. Apportioning of requirements
Release 1 holds the foundation, the atlas, the body map and the plan on the body; release 2 holds weeks, blocks, sets and planned against done; release 3 holds suggestions, swaps and the texts: first the one sentence of "why" for each exercise (ATL-06), then the depth for the main lifts (ATL-07). Inside release 1 the atlas and the body map come first, so that the owner can open them early. This order is Claude's proposal.

Asked for in the first message and left out by Claude, with the reason:
- RPE as a second scale: it is the same fact as reps in reserve, counted from the other end (RPE 8 = 2 in reserve). One scale keeps results comparable.
- A name for the kind of split: the body and the list of groups show what each session trains, so a label adds nothing.
- Macrocycle as a word: a plan holds several blocks in a row (PLN-01), which is the same thing.
- Readiness (sleep, soreness, energy) and a recovery percentage: refused by the owner (Q2). RPE of a whole session: it is a statement on how the user feels, so Claude counts it to the same answer.
- Force type (push or pull) and compound or isolation as fields of their own: the movement pattern already says it. The order "complex, compound, isolation" is the user's own order in the main part (PLN-02).

## 9. Definitions
| Term | Meaning |
|---|---|
| Hard set | Every set except a warm-up. A drop set with all its drops is one (SET-03). A set logged with 5 or more reps in reserve does not count, and neither do stretching and cardio. The 5 is our number |
| Success | Every working set reached its target reps at the target load |
| Result of an exercise | The best estimated one-rep maximum of the session (ANA-06). With more than 10 reps or without a load: the most reps, seconds or distance at the same load. Sessions of a deload are left out, and so are two sessions of which one has a one-rep estimate and the other has not |
| Group, muscle | 16 groups for plans and overviews, 35 muscles below them for exercises and the figure. The list stands in the design, section 8; the names are checked in `muscle-names.md` |
| Week | 7 days from Monday. With a cycle of 7 days both views show the same |
| Share | How much a muscle takes part: primary counts 1, secondary 0.5, light 0 |
| Load of a muscle | Sum of hard sets × share |
| Load of a group | For each set, the highest share among its muscles, then summed. One squat set counts once for quadriceps, not once per muscle |
| Reps in reserve (RIR) | How many more reps would have been possible |
| Cycle | The repeating run of training and rest days, 7 to 10 days |
| Block | Several cycles with one aim, usually 3 to 6 weeks |
| Main lifts | Squat, deadlift, bench press, overhead press, row, pull-up |

## 10. References
The opening of SPECIFY with the eight questions and answers, the review of the earlier code and the research. Q1 to Q8 name the owner's answers in `questions.md`, R-1 to R-61 the findings listed under Supporting information. "brief" is the first message of this project. It was written by another assistant (Muse) from the owner's account: the wish to connect atlas, plan and body is given there as the owner's, the rest is research by that assistant. So "brief" is not the owner's own word.

## 11. External interfaces
A phone screen used by touch, and files the user saves or opens. No other product is connected.

## 12. Functions

### Core: Foundation

#### Feature: Upgrade of stored data
**FND-01** A new version of the app takes over every plan, exercise, session, set and note of the version before. The counts before and after are compared; if they differ, nothing is changed and the user is told.
Status: new
Source: proposal

**FND-02** A copy of the data from before the upgrade is kept, and one action brings it back. Before that the app says how many sessions recorded since then would be lost, and offers to export them.
Status: new
Source: proposal

**FND-04** A version of the app that meets data of a newer version opens it when the newer version only added things, and keeps what it does not know. Otherwise it says so and changes nothing. It never opens as if empty.
Status: change
Source: proposal

#### Feature: Languages
**FND-05** All screens, muscle names and explanations exist in Polish and English, exercise names as far as FND-06 allows, with a switch that works at once and is remembered.
Status: new
Source: owner https://claude.ai/code/project/chan_01DouuUUoLREQM33YM9cTDCS?thread=cmsg_01DouuUUoLREQM33YM9cTDCS4udQZtXGs5t9pavAsnsbWY, proposal

**FND-06** A name or text not yet available in the chosen language is shown in the other one with a mark. Nothing is machine-translated silently.
Status: new
Source: proposal

#### Feature: Notes
**FND-07** A short note can be kept on an exercise, a session and a set, such as the height of a bench. The last note on an exercise is shown when it is next trained.
Status: new
Source: proposal

### Module: Exercise atlas

#### Feature: Finding an exercise
**ATL-01** The atlas holds all 1,170 exercises of the base, including stretching, plyometrics and cardio.
Status: new
Source: owner https://claude.ai/code/project/chan_01DouuUUoLREQM33YM9cTDCS?thread=cmsg_01DouuUUoLREQM33YM9cTDCS4udQZtXGs5t9pavAsnsbWY

**ATL-02** The user marks the equipment they have, in one or more places such as gym and home. The atlas then shows only what can be done there, and one tap shows everything.
Status: new
Source: owner https://claude.ai/code/project/chan_01DouuUUoLREQM33YM9cTDCS?thread=cmsg_01DouuUUoLREQM33YM9cTDCS4udQZtXGs5t9pavAsnsbWY, proposal

**ATL-03** Search finds an exercise by its name or another known name, in Polish or English, with or without Polish letters.
Status: new
Source: proposal

**ATL-04** Results can be narrowed by muscle, movement pattern, kind of exercise, one or two sides, and "already in my plan".
Status: new
Source: owner https://claude.ai/code/project/chan_01DouuUUoLREQM33YM9cTDCS?thread=cmsg_01DouuUUoLREQM33YM9cTDCSPHk7eAekUoAEFLw5biHsWF, proposal

#### Feature: Exercise page
**ATL-05** The page shows the body, front and back, with primary, secondary and light muscles, and the same as a list.
Status: new
Source: R-1, owner https://claude.ai/code/project/chan_01DouuUUoLREQM33YM9cTDCS?thread=cmsg_01DouuUUoLREQM33YM9cTDCSPHk7eAekUoAEFLw5biHsWF, owner https://claude.ai/code/project/chan_01DouuUUoLREQM33YM9cTDCS?thread=cmsg_01DouuUUoLREQM33YM9cTDCS5KBwvoy1ghNBjtMhcVjJjB, proposal

**ATL-06** Each exercise has one sentence on why these muscles work.
Status: new
Source: owner https://claude.ai/code/project/chan_01DouuUUoLREQM33YM9cTDCS?thread=cmsg_01DouuUUoLREQM33YM9cTDCS5KBwvoy1ghNBjtMhcVjJjB

**ATL-07** Each main lift also explains its phases and what technique changes, such as stance, grip, depth or bar position.
Status: new
Source: owner https://claude.ai/code/project/chan_01DouuUUoLREQM33YM9cTDCS?thread=cmsg_01DouuUUoLREQM33YM9cTDCS5KBwvoy1ghNBjtMhcVjJjB

**ATL-08** The page of an exercise plays a looping demonstration. In a session plan each exercise can play it too, without leaving the plan. Where none exists the app says so.
Status: new
Source: owner https://claude.ai/code/project/chan_01DouuUUoLREQM33YM9cTDCS?thread=cmsg_01DouuUUoLREQM33YM9cTDCS6QDV3HkegcBRBUYiFiGMGz, R-9, proposal

**ATL-09** Muscles are named primary, secondary or light. No percentage of activation appears anywhere.
Status: new
Source: R-4

**ATL-10** The page shows instructions, equipment, related variants and the user's own history with the exercise. It also shows difficulty, cues for good form, common mistakes and cautions, each where a named source has them.
Status: new
Source: brief, proposal

**ATL-11** An entry that was not compared with a second source is marked "not checked". The main lifts are compared before the first release. The user can mark any other entry as checked.
Status: new
Source: proposal

#### Feature: Own exercises
**ATL-12** The user can add an exercise with a name, muscles and equipment, and change the muscles of any exercise. A changed one shows that it was changed and can be set back.
Status: new
Source: proposal

#### Feature: Linking plan entries
**ATL-13** For each exercise typed by hand the app proposes atlas exercises. The user confirms, picks another or leaves it unlinked. Nothing is linked without a tap.
Status: new
Source: owner https://claude.ai/code/project/chan_01DouuUUoLREQM33YM9cTDCS?thread=cmsg_01DouuUUoLREQM33YM9cTDCSPHk7eAekUoAEFLw5biHsWF, proposal

**ATL-14** An unlinked exercise stays fully usable and is listed as "not on the body map".
Status: new
Source: proposal

**ATL-15** The same atlas exercise in several plans has one history.
Status: new
Source: proposal

### Module: Body map

#### Feature: Showing load
**BOD-01** One figure, front and back, is coloured by an exercise, a session, a week, a cycle, a block, or what was done.
Status: new
Source: owner https://claude.ai/code/project/chan_01DouuUUoLREQM33YM9cTDCS?thread=cmsg_01DouuUUoLREQM33YM9cTDCSPHk7eAekUoAEFLw5biHsWF, owner https://claude.ai/code/project/chan_01DouuUUoLREQM33YM9cTDCS?thread=cmsg_01DouuUUoLREQM33YM9cTDCS6QDV3HkegcBRBUYiFiGMGz, proposal

**BOD-02** A muscle that cannot be seen from outside, such as the rhomboids, is shown as a marked area and in the list.
Status: new
Source: proposal

**BOD-03** Where the source grades only a group, the whole group is coloured and named as a group.
Status: new
Source: proposal

**BOD-04** The colours show training load. They never claim fatigue or recovery.
Status: new
Source: R-2, owner https://claude.ai/code/project/chan_01DouuUUoLREQM33YM9cTDCS?thread=cmsg_01DouuUUoLREQM33YM9cTDCSAVAfhqmsAyage8xgnWzTis

#### Feature: Choosing a muscle
**BOD-05** Tapping a muscle shows its exercises, primary first, and its load in the chosen period.
Status: new
Source: owner https://claude.ai/code/project/chan_01DouuUUoLREQM33YM9cTDCS?thread=cmsg_01DouuUUoLREQM33YM9cTDCSPHk7eAekUoAEFLw5biHsWF, proposal

**BOD-06** Every muscle can also be chosen from a list, because small muscles are hard to hit by finger.
Status: new
Source: R-5

**BOD-07** Where an area of the figure stands for several muscles, or for a part of one, the page of the muscle names them. "Upper abs" and "lower abs" are called areas of one muscle.
Status: new
Source: R-60, R-61

### Module: Plan

#### Feature: Blocks and cycles
**PLN-01** A plan can hold blocks, each with an aim, a length and a cycle of training and rest days.
Status: new
Source: brief, proposal

**PLN-02** A session plan can be used alone or placed in a cycle. Its exercises have an order and can stand in three parts: warm-up, main part and finish.
Status: change
Source: R-10, brief

**PLN-03** Placing sessions in a cycle creates planned sessions with dates. A session can be moved to another day, and the rest of the cycle stays or moves with it, as the user chooses.
Status: new
Source: R-29, proposal

**PLN-04** A cycle can be marked as a deload. It starts with half the sets and the same load, and both can be changed. Half is our start value; the sources only say that sets are lowered.
Status: new
Source: R-11, R-22, proposal

**PLN-05** A block can be copied as the start of the next one.
Status: new
Source: proposal

#### Feature: What the body will do
**PLN-06** A session, week, cycle and block each show their planned load on the body and as a list by group.
Status: new
Source: owner https://claude.ai/code/project/chan_01DouuUUoLREQM33YM9cTDCS?thread=cmsg_01DouuUUoLREQM33YM9cTDCS6QDV3HkegcBRBUYiFiGMGz, proposal

**PLN-07** A group below 10 hard sets in a week (section 9) is marked "low", in the plan and afterwards. The user can set another line for each group and can switch the marks off for a block with another aim than growth. A week with days of a deload gets no marks, because fewer sets are its purpose.
Status: new
Source: R-12, R-3, proposal, owner https://claude.ai/code/project/chan_01DouuUUoLREQM33YM9cTDCS?thread=cmsg_01DouuUUoLREQM33YM9cTDCS6QDV3HkegcBRBUYiFiGMGz

**PLN-09** Changing a plan updates the body at once, before saving.
Status: new
Source: proposal

#### Feature: Editing
**PLN-10** Plans are created, edited, reordered and deleted; deleting keeps the history.
Status: built
Source: existing client/src/plans/PlansScreen.tsx, R-10

### Module: Sets and progression

#### Feature: Kinds of sets
**SET-01** A set is a warm-up, working, back-off or drop set, or a set for as many reps as possible.
Status: new
Source: R-13, brief

**SET-02** Exercises can be joined in a superset or circuit, with rest between exercises and rest between rounds.
Status: new
Source: brief

**SET-03** A drop set with all its drops counts as one hard set.
Status: new
Source: proposal

#### Feature: Targets
**SET-04** A set can have a target of reps or a range of reps, seconds, distance, load, reps in reserve, tempo and rest. The load is given in kilograms or as a percentage of the estimated one-rep maximum (ANA-06). The kilograms are then worked out once and shown; a new estimate changes them only when the user accepts. Without an estimate the app asks for the load. Every target is optional.
Status: new
Source: R-14, brief, proposal

**SET-05** Bodyweight exercises take added or assisted load. One-sided exercises say whether reps are per side.
Status: new
Source: proposal

#### Feature: Next load
**SET-06** Each exercise can have a rule: add load after every success (section 9), add load once all sets reach the top of the range, or add load when more reps stayed in reserve than the target asks. The step is set for each exercise.
Status: new
Source: brief, proposal

**SET-07** When a rule is met, the app proposes the next load with the rule and the numbers behind it. Nothing changes until the user accepts. "No" is remembered for that session.
Status: new
Source: owner https://claude.ai/code/project/chan_01DouuUUoLREQM33YM9cTDCS?thread=cmsg_01DouuUUoLREQM33YM9cTDCS4udQZtXGs5t9pavAsnsbWY, proposal

**SET-08** When two or more exercises of a cycle have a lower result (section 9) than the time before, twice in a row, the app proposes a deload. It uses the log only.
Status: new
Source: owner https://claude.ai/code/project/chan_01DouuUUoLREQM33YM9cTDCS?thread=cmsg_01DouuUUoLREQM33YM9cTDCS4udQZtXGs5t9pavAsnsbWY, owner https://claude.ai/code/project/chan_01DouuUUoLREQM33YM9cTDCS?thread=cmsg_01DouuUUoLREQM33YM9cTDCSAVAfhqmsAyage8xgnWzTis, proposal

### Module: Session and log

#### Feature: Following a session
**SES-01** Each set stands with its target and last result. One tap records the set as planned, without scrolling to it; a change takes a second step.
Status: change
Source: R-16, R-35, proposal

**SES-02** Recording a set starts its rest time: the one set for it, or else the usual one of the user. The timer keeps the right time when the phone is locked or the app is left.
Status: change
Source: R-16

**SES-03** An exercise or set can be skipped or added during the session, and the order can be changed, without changing the plan.
Status: new
Source: proposal

**SES-04** One session runs at a time and can be interrupted and resumed. The break does not count as training time.
Status: built
Source: existing client/src/App.tsx, proposal

**SES-05** An interrupted session can be finished as it is, without resuming it.
Status: change
Source: proposal

**SES-10** The screen stays on while a session runs, where the phone allows it. It may go dark again when the session is interrupted or finished.
Status: new
Source: R-33

#### Feature: What the log keeps
**SES-06** Each set is recorded on its own: kind, reps, seconds or distance, load, reps in reserve, and time.
Status: change
Source: brief, owner https://claude.ai/code/project/chan_01DouuUUoLREQM33YM9cTDCS?thread=cmsg_01DouuUUoLREQM33YM9cTDCS6QDV3HkegcBRBUYiFiGMGz, proposal

**SES-07** The log keeps its own copy of the exercise name and target. Renaming or changing a plan never changes the past.
Status: change
Source: brief, owner https://claude.ai/code/project/chan_01DouuUUoLREQM33YM9cTDCS?thread=cmsg_01DouuUUoLREQM33YM9cTDCS6QDV3HkegcBRBUYiFiGMGz, proposal

**SES-08** Correcting the muscles of an exercise corrects past views of the body too, because the log keeps the link and not the muscles.
Status: new
Source: proposal

**SES-09** No field asks for sleep, soreness, energy or how the session felt.
Status: new
Source: owner https://claude.ai/code/project/chan_01DouuUUoLREQM33YM9cTDCS?thread=cmsg_01DouuUUoLREQM33YM9cTDCSAVAfhqmsAyage8xgnWzTis

### Module: Analysis

#### Feature: Planned against done
**ANA-01** After a session, week, cycle or block the body shows planned, done, and the difference by muscle and group.
Status: new
Source: owner https://claude.ai/code/project/chan_01DouuUUoLREQM33YM9cTDCS?thread=cmsg_01DouuUUoLREQM33YM9cTDCS6QDV3HkegcBRBUYiFiGMGz, proposal

**ANA-02** Sets that were skipped, added or moved by a swap are named, so the difference has a reason.
Status: new
Source: proposal

#### Feature: Load over time
**ANA-03** Hard sets for each group are shown by week, with primary 1 and secondary 0.5.
Status: new
Source: R-3

**ANA-04** For each muscle and each group the app shows days since it was last trained, as a fact without a judgement.
Status: new
Source: owner https://claude.ai/code/project/chan_01DouuUUoLREQM33YM9cTDCS?thread=cmsg_01DouuUUoLREQM33YM9cTDCSAVAfhqmsAyage8xgnWzTis, proposal

**ANA-05** Kilograms lifted are shown as a second measure and say that bodyweight sets are not in them.
Status: change
Source: brief, proposal

#### Feature: Strength over time
**ANA-06** An estimated one-rep maximum is given only from sets of 10 reps or fewer. It is always called an estimate and names its formula.
Status: new
Source: R-15, R-59

#### Feature: History
**ANA-09** Past sessions, totals and the history of each exercise are shown.
Status: built
Source: existing client/src/history/HistoryScreen.tsx, proposal

### Module: Swaps

#### Feature: Replacing an exercise
**SWP-01** An exercise can be replaced from the plan or during a session, for this time or from now on.
Status: new
Source: R-17, brief, proposal

**SWP-02** Candidates share the movement pattern and primary muscles and fit the equipment of the chosen place. The closest come first, and the whole atlas can be searched.
Status: new
Source: brief, owner https://claude.ai/code/project/chan_01DouuUUoLREQM33YM9cTDCS?thread=cmsg_01DouuUUoLREQM33YM9cTDCS4udQZtXGs5t9pavAsnsbWY, proposal

**SWP-03** Before the choice, the body shows which muscles gain and lose load in the session and the cycle.
Status: new
Source: proposal

**SWP-04** Sets and reps stay. The load does not carry over; the last load used with the new exercise is offered if there is one.
Status: new
Source: R-18

**SWP-05** The app shows when an exercise was last replaced. It gives no warning.
Status: new
Source: R-19, R-58, proposal

**SWP-06** When an exercise has had no better result (section 9) in four sessions, the app may propose a swap. The user accepts or refuses.
Status: new
Source: owner https://claude.ai/code/project/chan_01DouuUUoLREQM33YM9cTDCS?thread=cmsg_01DouuUUoLREQM33YM9cTDCS4udQZtXGs5t9pavAsnsbWY, proposal

### Module: Content and licences

#### Feature: Origin
**LIC-01** Every exercise, clip, drawing, translation and muscle grading has its source, version, licence and credit on record. Something without a clear licence is not shipped.
Status: new
Source: R-7, R-8

**LIC-02** One page in the app shows all credits the licences ask for.
Status: new
Source: R-8

**LIC-03** A new version of the exercise base is taken over only after a list of its changes was read. The user's links and own changes survive.
Status: new
Source: proposal

### Module: Today

#### Feature: Next step
**TOD-01** Today leads with one next step: running, overdue, today, next, or the last session to repeat.
Status: built
Source: existing client/src/today/nextSession.ts, R-45, R-46

**TOD-02** An interrupted session leads only until a newer session is finished. After that it is a line below.
Status: change
Source: proposal

**TOD-03** The next session is shown with its body and, after a week of data, the groups that stay low this week even when everything still planned is done (PLN-07).
Status: new
Source: owner https://claude.ai/code/project/chan_01DouuUUoLREQM33YM9cTDCS?thread=cmsg_01DouuUUoLREQM33YM9cTDCS6QDV3HkegcBRBUYiFiGMGz, proposal

### Module: Files

#### Feature: Export and import
**FIL-01** An export holds everything of the user: plans, logs, links, own exercises, notes and settings. It does not hold the atlas itself.
Status: change
Source: R-21, R-44

**FIL-02** Files from this and from every earlier version of the app can be imported. The file is checked whole and shown before anything is replaced.
Status: change
Source: R-42, proposal

**FIL-03** The app shows the date of the last export and offers one after 14 days with new sessions. It is a line on Today, not a notification.
Status: new
Source: proposal

#### Feature: Keeping the data
**FIL-04** Ten years of training with four sessions a week fit without loss. The app warns well before space runs out.
Status: new
Source: R-21, proposal

**FIL-05** When the first plan, session or imported file is saved, the app asks the phone to keep its data permanently. It says when the phone refused.
Status: new
Source: R-21

**FIL-06** All data can be erased in the app, with archived plans and the copy from before an upgrade, after a question and an offer to export.
Status: new
Source: proposal

**FIL-07** Before the first export, and beside the date of the last one, the app says that clearing the browser's data or losing the phone deletes everything that was not exported.
Status: new
Source: R-21, R-44

**FIL-08** With the app open in two windows, no entry of one overwrites an entry of the other. An upgrade of the stored data waits until the other window is closed, and says so.
Status: new
Source: R-24

#### Feature: First start
**FIL-09** An app without data offers two ways: start new, or bring a file saved in this app on another phone or at an earlier address. After a file it shows the counts of plans, exercises, sessions, sets and notes from the file beside those it stored.
Status: new
Source: R-44, proposal

**FIL-10** On an iPhone the app asks to be put on the home screen before the first entry, because the installed app starts with its own empty storage.
Status: new
Source: R-44, proposal

### Module: Guide

#### Feature: Help
**GUI-01** The guide covers every new part in both languages, and says only what the app really does.
Status: change
Source: R-50, R-52

**GUI-02** The guide explains how load is counted, and why it is a judgement and not a measurement.
Status: new
Source: proposal

### Module: Account

#### Feature: Sign-in
**ACC-02** Only the owner can open the address of the app. When that sign-in has ended, the app on the phone keeps working without it and shows "Sign in to update". The host records every sign-in, allowed or refused.
Status: new
Source: owner https://claude.ai/code/project/chan_01DouuUUoLREQM33YM9cTDCS?thread=cmsg_01DouuUUoLREQM33YM9cTDCSFUbRm6u5HKKarYQcR4h56o, proposal

## 13. Usability requirements
**USE-02** The app meets WCAG 2.2 level AA. Page zoom works. Load is never shown by colour alone: number or label stands beside it.
Status: new
Source: R-5, R-30, R-34, R-51, R-55

**USE-03** Every new screen has its loading, empty and error state, each saying what to do.
Status: change
Source: proposal

**USE-04** The app explains in a few words how to put it on the home screen of an iPhone and of an Android phone, as long as it runs in an ordinary browser tab.
Status: new
Source: R-44, proposal

**USE-05** The app says when a new version waits. It starts the next time the app is opened while no session is running. An interrupted session does not hold it back.
Status: new
Source: proposal

**USE-06** Every screen fits every phone from 320 pixels wide. Nothing important lies under the camera, the round corners or the bar at the bottom. Light and dark follow the setting of the phone.
Status: change
Source: proposal

**USE-07** The back button or gesture leads to the screen before and does not close the app.
Status: change
Source: proposal

**USE-08** The app uses the colours of the zohelo project, light and dark. Colours that zohelo does not have, such as the steps of load on the body, are derived from them and fit USE-02.
Status: new
Source: owner https://claude.ai/code/project/chan_01DouuUUoLREQM33YM9cTDCS?thread=cmsg_01DouuUUoLREQM33YM9cTDCSGUMkcwTSjqoBGoMVjiP2CZ, proposal

## 14. Performance requirements
**PER-01** On a middle-class Android phone the app opens to Today within 2 seconds, without a connection. The design names how such a phone is imitated in the check.
Status: new
Source: proposal

**PER-02** Search results and colours of the body appear within 0.2 seconds after a tap, with ten years of data.
Status: new
Source: proposal

**PER-03** Demonstrations of the exercises in the current block play without a connection.
Status: new
Source: proposal

## 15. Logical database requirements
| What is kept | Main content | How long |
|---|---|---|
| Exercise | Names, muscles with shares, pattern, equipment, source | With the app |
| Block, cycle, session plan | Aim, length, days, exercises with set targets | Until erased |
| Session | Status, planned day, start, end | Until erased |
| Set record | Kind, target copy, result, link and name of the exercise | Until erased |
| Suggestion | Rule, numbers, answer | Until erased |
| Settings and own content | Language, places with equipment, own exercises, notes | Until erased |

**DAT-01** Deleting a plan or exercise archives it. Records of what was done always keep a readable name.
Status: change
Source: proposal

## 16. Design constraints
**CON-01** The product can be built and tested from its repository alone, without files from one person's or one assistant's machine.
Status: new
Source: proposal

**CON-02** Running the product costs nothing. A paid service needs Radek's decision first.
Status: new
Source: proposal

## 17. Standards compliance
WCAG 2.2 level AA for accessibility. The licences CC BY 4.0, CC BY-SA 4.0, MIT and Unlicense for outside content. Data about training is kept by the user for themselves, on their own phone.

## 18. Software system attributes

### 18.1 Compatibility
**CMP-01** It works on the owner's phone, whatever its make: an Android phone with Chrome (the owner used one for the trial) or an iPhone. It is added to the home screen and opens there in its own window, with its own name and icon. The oldest supported system is named in the design.
Status: change
Source: R-44, proposal

### 18.2 Reliability
**REL-01** A change is saved whole or not at all, and a failed save keeps the data and offers a retry.
Status: built
Source: existing client/src/App.tsx, proposal

**REL-02** Closing the app or losing power in the middle of a session loses at most the entry being typed.
Status: new
Source: proposal

**REL-03** If the atlas or the body map fails, training and logging still work.
Status: new
Source: proposal

**REL-04** Every main function works without a connection, also after the phone was restarted. What cannot be shown without one, such as a demonstration not yet stored, says so in its place.
Status: new
Source: R-23, proposal

**REL-05** A new version never mixes with files of the old one, and program files of earlier versions are removed from the phone.
Status: new
Source: proposal

### 18.3 Security
**SEC-01** Training data never leaves the phone unless the user exports it. No tracking and no advertising. A rule in the browser names the only addresses that scripts, pictures and forms may reach.
Status: new
Source: owner https://claude.ai/code/project/chan_01DouuUUoLREQM33YM9cTDCS?thread=cmsg_01DouuUUoLREQM33YM9cTDCS3f5BvQ5WSMktKA7zgf4XHU, proposal

**SEC-02** Everything that comes from a file or a form is checked before it is used.
Status: change
Source: proposal

**SEC-03** Outside parts of the program are listed with their version, and a known serious fault is fixed within 14 days.
Status: new
Source: proposal

### 18.4 Maintainability
**MNT-01** What the code already does and what stays is covered by automatic tests before it is changed.
Status: new
Source: proposal

**MNT-02** The calculation of load exists once and is used by atlas, plan, analysis and swaps.
Status: new
Source: proposal

### 18.5 Flexibility
No requirement of its own. Another language or figure would be a change like any other.

### 18.6 Safety
**SAF-01** The app gives no medical advice. Suggestions concern training only, and cautions on an exercise come from a named source.
Status: new
Source: proposal

## 19. Operation, maintenance and retirement
**OPS-01** A release that fails can be replaced by the version before in one step, and the data stays readable. For that, a new version only adds to the stored data; removing or changing something waits for one version more (FND-04).
Status: new
Source: proposal

**OPS-02** Written steps exist for releasing, going back, updating the exercise base and restoring from an export.
Status: new
Source: proposal

**OPS-03** If the product ends, the last version keeps working on the phone and exports everything.
Status: new
Source: proposal

**OPS-04** The app gets an address that is meant to last. Before it is ever changed, the app leads the user through export and import, because a new address starts empty.
Status: new
Source: proposal

**OPS-05** Going back (OPS-01) also reaches the phone: at the next opening with a connection and a valid sign-in, the phone takes the version put back, and the data stays. The steps are written down and tried once before the first real use.
Status: new
Source: proposal

## 20. Verification
**VER-01** Every requirement has at least one check with an exact example. Every change is tested by script before release.
Status: new
Source: proposal

**VER-02** Every change of the stored data is tested on made-up data of each earlier version, with every kind of record.
Status: new
Source: proposal

**VER-03** Restoring from an export is tried before each release that changes stored data.
Status: new
Source: proposal

## 21. Supporting information
The findings are in research.md.
