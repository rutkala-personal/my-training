# Input: review of my-training v1

Reviewed 29 December 2026 at commit 27acae2. Step 1 of `LIFECYCLE.md` for an existing product: this review takes the place of the brief. It says what v1 is, what it does, what was decided, wished for and found broken.

**What was read.** All client code, the 12 tickets and the v1 record. The app's own functions for storage, import and history were run on made-up data. The app was built and opened at phone size on a computer, not on a phone. Statements are `observed` (code or a run shows it) or `inferred` (the architect's reading). There were no open issues.

## 1. The product
A personal strength-training app for one person on a phone: plans, following a session, a log, history, files and a short guide. Accepted by its owner on 15 December 2026 after 12 tickets. All training data lives in the phone's browser storage (`my-training:data:v1`).

## 2. Decided in v1
Usability first, performance second, free third. Private by default, offline with sync later, a web app on the home screen. File export as the only copy. No reminders, no health data, no backup. Google sign-in is optional and needs the owner's own client id. The two-week test with real use is still open.

## 3. Wished for now
The owner's one hard requirement: an exercise atlas connected both to the training plan and to the real body. Picking an exercise shows which muscles work on a body map, tapping a muscle gives its exercises, and the plan view shows what the body will be doing. The same request brought notes on training structure (blocks, kinds of sets, progression, deloads), exercise data sets and muscle anatomy; they were checked in the research.

## 4. Faults and gaps
| What happens | Evidence |
| :--- | :--- |
| Renaming an exercise renames its past, although the guide promises the opposite | observed, run |
| The same lift in two plans has two histories and two best weights | observed, run |
| The streak counts days in a row: three sessions a week for four weeks give 1 | observed, run |
| An interrupted session leads Today until it is resumed, however old it is; it cannot be closed | observed, run |
| Bodyweight work counts as 0 kg lifted | observed, run |
| Data of a newer version opens as an empty app, with the old data set aside | observed, run |
| "Mark as missed" and "Start planned session" cannot be reached: no screen creates a planned session | observed, code and ticket MOD-SESSION-002 |
| Page zoom is switched off | observed, client/index.html |
| Four separate sets per exercise would fill the browser's storage of about 5 MiB in roughly four years | inferred from a made-up year of data |
| No automated tests, no way back after a bad release, no list of others' parts and licences | observed |
| The client needs a kit and files that exist only on the platform it was built on | observed, client/build.mjs, client/src/globals.d.ts |

## 5. What works and must stay
* A change is saved whole or not at all; a failed save keeps the data and offers a retry (client/src/App.tsx).
* Import checks the whole file and shows its contents before it replaces anything (client/src/files).
* Deleting a plan or an exercise archives it; history stays (client/src/App.tsx, client/src/plans).
* One session at a time; resuming does not count the break as training time (client/src/App.tsx).
* Today shows one next step: running, interrupted, overdue, today, next, then repeat the last (client/src/today/nextSession.ts).
* Logging an exercise moves on to the next one not yet logged (client/src/session/SessionScreen.tsx).
* Light and dark look; loading, empty and error screens (client/src/theme.css, client/src/core/states.tsx).
* Sign-in is optional and never blocks training (client/src/core/AccountCard.tsx).

## 6. Every file
- AGENTS.md | notes of the old platform for its builder; no rule of the product
- bunfig.toml | settings of the old build
- client/build.mjs | old build, needs the platform's kit
- client/index.html | the page; switches zoom off
- client/src/App.tsx | holds all state, one write path for every change, tabs
- client/src/api.ts | call to the old platform's server; not used for training data
- client/src/core/AccountCard.tsx | optional sign-in card
- client/src/core/auth.ts | Google sign-in in the browser
- client/src/core/fields.ts | shared input helpers
- client/src/core/model.ts | Plan, Session, Item, Log, Note
- client/src/core/states.tsx | loading, empty and error screens
- client/src/core/storage.ts | reads and writes the browser storage, data version 1 only
- client/src/files/FilesCard.tsx | export and import card
- client/src/files/transfer.ts | checks and reads an export file
- client/src/globals.d.ts | types of the old platform
- client/src/guide/GuideOverlay.tsx | the written guide
- client/src/history/HistoryScreen.tsx | past sessions and totals
- client/src/history/stats.ts | totals, streak, best weights
- client/src/main.tsx | start of the client
- client/src/plans/PlansScreen.tsx | create, edit, reorder and delete plans
- client/src/plans/format.ts | texts of targets
- client/src/session/SessionScreen.tsx | following a session, timer, logging
- client/src/theme.css | colours, light and dark
- client/src/today/TodayScreen.tsx | the next step
- client/src/today/nextSession.ts | chooses the next step
- client/tsconfig.json | type settings of the client
- docs/v1 | ticket record, database sketch, and a record of the specification that is an empty template
- drizzle | tables of the old platform; hold no training data
- package.json | packages of the old platform
- server | empty server part of the old platform
- tsconfig.base.json | shared type settings
