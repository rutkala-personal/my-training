# my-training: design

Corrected on 29 December 2026 after the specification was corrected. Decided by Claude and reported to Radek, who judges the live app; an earlier text was accepted on a card that morning (`approvals.md`). Decisions are listed in section 9, pictures in `pictures/`. Files that belong to it: `feasibility.md` and `design.json`. **[try]** marks what is not proven yet; section 11 says how it is tried.

## 1. Introduction and Goals
The app joins three things: what an exercise does, what the plan asks, and what was done. All three meet on one body.

| Goal, in order | Measured by |
|---|---|
| No training data is ever lost | upgrade and restore tests, FND-01, VER-02, VER-03 |
| A set is recorded with one tap | SES-01 |
| Everything needed in the gym works without a connection | PER-01, PER-03 |
| One rule for load, seen the same everywhere | MNT-02 |

## 2. Constraints
- No server, no paid service, one user (CON-02, Q5).
- Buildable from the repository alone (CON-01).
- Radek starts with an empty app. The code of the earlier app (v1) is used again where it fits; its data is not moved.
- The drawings of the body stay under CC BY-SA 4.0, also when we change them. The code does not.
- A web app cannot be relied on to sound an alarm on a locked phone. The rest time stays right, but nothing rings until the app is seen again.

## 3. Context
```mermaid
flowchart LR
  R([Radek]) -->|trains, plans, looks| A[my-training on the phone]
  A -->|loads program, exercises, clips| H[Host of the files]
  A <-->|export and import| F[(File kept by Radek)]
  S[Open Exercise DB, Muscle Map, Polish names] -->|by script, before release| B[Repository and tests]
  B -->|release| H
```
Training data has one arrow out: the export that Radek starts.

## 4. Solution Strategy
- **Use the code of v1 again.** It builds with Vite since CORE-002. In release 1 its plan and session screens stand on the new storage, so release 1 is a whole app: atlas, body, plans, training, files. The present plan screen gets the body and its list above the exercises, and exercises are added from the atlas. Release 2 replaces these screens with the new ones, and the data stays. The bridge between old screens and new storage goes in release 3, when nothing uses it any more.
- **Content is made before release, never on the phone.** A script joins the exercise base, the finer grading, Polish names and our texts into one catalogue.
- **Plans and logs keep a number of the exercise, not its muscles.** Correcting a muscle corrects every picture, also of the past.
- **One change, one transaction**, in the phone's database.

## 5. Building Blocks
### Containers
```mermaid
flowchart TB
  subgraph Phone
    UI[App: React] --> DB[(Database: plans, logs, settings)]
    UI --> SW[Offline store: program, catalogue, clips of the block]
  end
  SW --> H[Host: files only]
  C[content folder] --> K[Content script] --> H
```
### Parts of the app
```mermaid
flowchart BT
  BM[Body map] --> F[Foundation]
  SP[Sets and progression] --> F
  AT[Exercise atlas] --> BM
  SW[Swaps] --> AT & SP
  PL[Plan] --> SW
  SE[Session and log] --> SW
  AN[Analysis] --> BM & SP
  FI[Files] --> F
  GU[Guide] --> F
  AC[Account] --> F
  CL[Content and licences] --> F
  T[Today and start of the app] --> PL & SE & AN & FI & GU & AC & CL
```
An arrow means "may use". The full list is in `design.json`, and a script can refuse any other import.

| Part | Holds | Main files |
|---|---|---|
| Foundation | database, upgrade between versions of this app, catalogue reader, two languages, notes, shared screen parts | `core/db`, `core/upgrade`, `core/catalog.ts`, `i18n`, `ui` |
| Body map | the figure, the load rule, the muscle page | `body/BodyFigure.tsx`, `body/load.ts` |
| Exercise atlas | search, exercise page, own exercises, linking | `atlas` |
| Sets and progression | kinds of sets, targets, rules for the next load | `sets` |
| Swaps | candidates and their effect on the body | `swaps` |
| Plan | sessions, cycles, blocks and their picture | `plans` |
| Session and log | following a session, rest time, records of sets | `session` |
| Analysis | planned against done, weeks, strength | `history` |
| Content and licences | outside files, the script, the credits page | `content`, `scripts/content`, `credits` |
| Files, Guide, Account | export and import, help, the line "Sign in to update" | `files`, `guide`, `account` |
| Today | first screen and start of the app | `today`, `App.tsx` |

### How load is counted
```text
load of a muscle  = hard sets of each exercise × its share, summed
load of a group   = hard sets of each exercise × highest share inside the group, summed
share             = primary 1, secondary 0.5, light 0
```
Both come from two small inputs: hard sets per exercise, and shares per exercise. The atlas, plan, analysis and swaps call the same function. Tried on the week shown in the pictures: 15 exercises in 3 sessions give 11 sets for lats, 10 for chest, 7 for quadriceps.

## 6. Runtime
### Recording a set
```mermaid
sequenceDiagram
  actor R as Radek
  participant S as Session screen
  participant D as Database
  R->>S: taps "Set 2 done as planned"
  S->>D: record + end of rest, one strict transaction
  alt saved
    D-->>S: done
    S-->>R: tick, rest time runs
  else failed
    D-->>S: error
    S-->>R: values stay, "Not saved. Try again"
  end
```
### Opening the app
```mermaid
flowchart TB
  O[Open] --> E{Data on the phone?}
  E -->|none| I{iPhone in a browser tab?}
  I -->|yes| H[Put it on the home screen first, FIL-10]
  I -->|no| N[Start new, or bring a file, FIL-09]
  E -->|this version| T[Today]
  E -->|newer, only additions| T
  E -->|newer, not readable| X[Say so, change nothing, offer the raw data]
  E -->|older| C[Copy, change step by step, count, compare]
  C -->|counts agree| T
  C -->|counts differ| X
```
An upgrade is a list of steps, each from one data version to the next. The first release has an empty list; the way itself is tested with a made-up step, so that it is not used for the first time on real data. Everything runs in one transaction together with the copy of the data from before. The same steps read an older file (FIL-02).

### Two windows
Each change is its own transaction and reads what is stored before it adds to it, week sums too. After a save a short message goes to the other windows (BroadcastChannel) and they read again. A plan being edited remembers when it was read: if the stored one is newer, the screen asks "Changed in another window. Load it, or save mine as a copy". An upgrade closes its connection in the other window (event `versionchange`); if that one does not answer (`blocked`), the app says "Close the other window of this app" and waits.

### Going back to an older version
```mermaid
sequenceDiagram
  actor C as Claude or Radek
  participant H as Cloudflare
  participant P as Phone
  C->>H: start "release" with the word back
  H-->>H: serves the version before
  P->>H: next opening, online and signed in: asks for the offline program
  H-->>P: the older one
  P->>P: stores it beside the one in use
  Note over P: starts at the opening after that, when no session runs
  P->>P: older program meets newer data: opens it, because only additions are allowed
```
The browser itself asks for the offline program at each opening, so a fault in our program cannot stop this. Written steps are in `docs/operations.md`, and they are tried once before the first real use (OPS-05).

### Changing a plan
The draft lives in memory. Each change calls the load function and recolours the body. Saving writes the draft in one transaction.

## 7. Deployment
```mermaid
flowchart LR
  P[Pull request] --> T[Types, tests, licences, import rules] --> M[Merge] --> D[Release, started by hand] --> H[Host]
  H -->|one step back| H
```
- The result is a folder of files. Any host for plain files can serve it, so the choice of host changes only the release step.
- Size: about 78 MB of light clips, 5 MB of stills and under 1 MB for the rest, about 2,400 files. Cloudflare's free plan allows 20,000 files of 25 MiB each.
- Going back: Cloudflare keeps the 100 newest versions for one-step return ([docs](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/)).
- **Host: Cloudflare, behind a sign-in only Radek can pass.** Radek's choice, 2026-12-29. Only the owner's address can sign in. The page `my-training` and its sign-in exist since 29 December 2026, empty. A sign-in there lasts up to one month ([docs](https://developers.cloudflare.com/cloudflare-one/access-controls/access-settings/session-management/)).
- **Address (OPS-04):** the free address of the Worker `my-training` on workers.dev. The Worker and the account's name there are never renamed. Cloudflare says workers.dev is meant for personal or hobby projects, which this is. A name under zohelo.com was not taken: it is another product, and such names appear in public lists of certificates. Addresses of preview versions are off, because the sign-in does not cover them.
- **Key for releases:** one key that can change only this Worker (role Editor on one Worker, [docs](https://developers.cloudflare.com/workers/authorization/workers/)). Radek saves it at GitHub as a secret; no program prints it.
- **Record of sign-ins (ACC-02):** Cloudflare keeps it for 24 hours on the free plan. Longer would cost money.

## 8. Crosscutting Concepts
### Data
```mermaid
erDiagram
  BLOCK ||--o{ CYCLE : has
  CYCLE |o--o{ SESSION : plans
  SESSION_PLAN ||--|{ PLAN_ITEM : has
  SESSION_PLAN |o--o{ SESSION : "is done as"
  SESSION ||--o{ SET_RECORD : keeps
  EXERCISE |o--o{ PLAN_ITEM : "linked by number"
  EXERCISE |o--o{ SET_RECORD : "linked by number"
```
| Store | Content |
|---|---|
| `sessionPlans`, `planItems` | plans, and their exercises in order: part of the session (warm-up, main, finish), rest after the exercise and after the round, group of a superset, kind of load (total, added, assisted), per side, rule for the next load (every success, top of the range, more in reserve), link to the atlas, archived since |
| target of a set, inside an exercise | kind, reps from and to, seconds, distance, kilograms, percentage they were worked out from, reps in reserve, tempo, rest, skipped |
| `blocks`, `cycles` | aim, start day, "low" marks on or off, archived since; order of the cycles, days, deload, and for each day its plan, with its own copy of the exercises where they differ (so a deload can have fewer sets or less load) |
| `sessions` | state, day, start, end, time interrupted, cycle or none, chosen place, end of the current rest, and a copy of the plan taken at the start |
| `setRecords` | one row per set: kind, copy of the target, reps, seconds, distance, kilograms, reps in reserve, time, name at that moment, exercise number, and where it came from (plan, added, swap) |
| `weekSums` | hard sets and kilograms per week and exercise; can be rebuilt from `setRecords` at any time |
| `ownExercises`, `exerciseEdits` | the user's additions and corrections, kept apart from the catalogue |
| `ownExercises`, `exerciseEdits`, see above | also the mark "checked" with its day (ATL-11) |
| `notes`, `places`, `suggestions`, `swaps`, `meta` | as named; a suggestion keeps its rule, its numbers and the answer; `meta` holds language, usual rest, the "low" line for each group, versions, last export and the copy from before the upgrade |

- **Screens of v1 in release 1** see the new data through a small bridge (section 4). One entry of such a screen becomes as many equal set rows as it had sets. An entry without a number of sets becomes one row marked "sets not given", which is not counted in the load.
- **Percentage of the maximum (SET-04):** the target keeps the percentage and the kilograms worked out from it. A new estimate shows a proposal; the kilograms change only after a tap.
- **A result (SET-08, SWP-06)** is worked out in one function: best estimated maximum of the session, else most reps, seconds or distance at the same load. Two sessions of different kinds are not compared, and sessions of a deload are left out.
- **Links:** exercises are linked by the number in the base. If a new version of the base drops one, the catalogue keeps the old entry, marked as retired.
- **Versions:** each data version also says the oldest app version that can still read it. A change that older versions cannot read is released only after a version that can. So going back one version never needs the copy. The copy is for a fault in the upgrade itself.

### Muscles
16 groups, 35 muscles. The groups come from the opening of SPECIFY. The shapes and grades of the source that belong to each muscle are named here once; `content/muscles.json` is made from this table.

| Group | Muscle ids, with other shapes and grades of the source in brackets |
|---|---|
| chest | upper-chest, mid-chest (pectoralis-minor) |
| shoulders | front-deltoid, side-deltoid, rear-deltoid |
| lats | latissimus-dorsi (teres-major) |
| upper-back | middle-trapezius, lower-trapezius, rhomboids (hidden, own area), rear-rotator-cuff (infraspinatus, teres-minor, supraspinatus, subscapularis) |
| neck | upper-trapezius, neck (sternocleidomastoid, deep-neck, levator-scapulae) |
| lower-back | erector-spinae (quadratus-lumborum) |
| biceps | biceps-brachii (biceps-long-head, biceps-short-head), brachialis |
| triceps | triceps-long-head, triceps-outer (triceps-lateral-head, triceps-medial-head) |
| forearms | brachioradialis, wrist-flexors (pronators), wrist-extensors |
| abs | upper-abs, lower-abs (transversus-abdominis) |
| obliques | obliques, serratus-anterior |
| glutes | gluteus-maximus, gluteus-medius (gluteus-minimus, deep-hip-rotators) |
| quadriceps | rectus-femoris, vasti (vastus-lateralis, vastus-medialis, vastus-intermedius) |
| hamstrings | biceps-femoris, inner-hamstrings (semitendinosus, semimembranosus) |
| hip | adductors (main-adductors, gracilis), hip-flexors (iliopsoas, sartorius, tensor-fasciae-latae) |
| lower-leg | gastrocnemius (calf-medial-head, calf-lateral-head), soleus (deep-calf, popliteus, fibularis), tibialis-anterior (toe-extensors) |

Shapes without a muscle: head, hands, feet, knees, achilles-tendon, iliotibial-band, coracobrachialis, intercostals. A group grade of the source counts for all muscles of our group; deltoids is shoulders, calves is gastrocnemius and soleus, shins is tibialis-anterior, abductors is gluteus-medius, rotator-cuff is rear-rotator-cuff, trapezius is upper-, middle- and lower-trapezius.

### Screens
Four tabs: Today, Plan, Atlas, History. The Guide leaves the tabs and opens from a button on every main screen. 19 pictures are in `pictures/`, light, dark and at 320 pixels. History, Guide, credits and the editors have no picture; they use the same rows, cards and buttons.

| Screen | Loading | Empty | Filled | Error |
|---|---|---|---|---|
| First start | none | two ways: start new, bring a file. On an iPhone in a browser tab first the steps to the home screen | after a file: counts in the file beside counts stored | what is wrong with the file; nothing stored |
| Today | grey card | "No plan yet", button to Plan | one next step, an older interrupted session as a line, body of the next session, groups that stay low this week, and at most two quiet lines: new version waits, sign in to update, put it on the home screen, last export | what failed, try again, export raw data |
| Plan: session, cycle, block | grey rows | how to start | body, done and planned sets by group, "low" (never in a week of a deload), clip of each exercise | plan stays usable without the body |
| Atlas: search | grey rows | "Nothing found", button to clear filters | name, equipment, "in plan" | training goes on; try again |
| Exercise page | still picture first | no clip, no text or no fine muscles: each says so | body, list, why, cues, mistakes and cautions with their source, clip, history | same as above |
| Muscle | figure without colour | "No exercise with your equipment", show all | load, last trained, which parts the area stands for (BOD-07), exercises | list instead of figure |
| Session | none, data is on the phone | "Add an exercise" | sets, last time, rest | values stay, save again |
| History and analysis | grey bars | "After your first session" | weeks, planned and done, strength | raw list of sessions |
| Swap | grey rows | "Nothing similar at this place", search the whole atlas | candidates, groups that gain or lose in session and cycle, once or from now on | the exercise stays as it was |
| Own exercise, linking, places | none, data is on the phone | what it is for, one button to add | the form; for linking up to three proposals, "another" and "leave it" | values stay, save again |
| Settings, reached from Today | none | never empty | language, places, usual rest, "low" line for each group | values stay, save again |
| Guide, credits | none, stored with the app | never empty | text in the chosen language | "Open the app again" |
| Bring back, erase, new address | progress | "There is no copy" | what will be lost in numbers, export first, second tap | nothing changed |
| Files | progress while checking | nothing to export yet | warning that nobody else has a copy (FIL-07), last export, content of a file before import | which part of the file is wrong; nothing changed |
| Other window | none | none | none | "Changed in another window" with two ways; "Close the other window" while an upgrade waits |

- **Colour is never alone.** Shares carry the words primary, secondary, light. Load carries the number of sets: every body with load has a list of its groups beside it, because the first steps of the colours are close to each other. "Low" is a word.
- **Difference** uses two colours around a neutral middle, with + and − numbers in the list.
- **Hidden muscles**, such as the rhomboids, get a dashed area and a line in the list.
- **Small muscles:** a tap picks the nearest muscle within 24 pixels and names it. The list reaches every muscle.
- Buttons are at least 44 pixels high. Page zoom is allowed.
- **Every width from 320 pixels** (USE-06): rows wrap, the figure shrinks to the width. Edges use the safe area of the phone. **Back** (USE-07) closes an open sheet, then leads one screen back.

### Colours
Taken from zohelo at Radek's wish. The source is `packages/design/tokens.json` in the repository zohelo/zohelo, read at commit d78cff9. Only colours are taken; the type stays that of the phone.

| Use | Light | Dark | In zohelo |
|---|---|---|---|
| Page, card, border | #F4F7F9, #FFFFFF, #E2E8F0 | #111315, #181B1E, #2A2F34 | bg, surface, border |
| Text, quiet text | #24292E, #5D636B | #E8EAED, #A2A9B2 | text, text-muted |
| Buttons, active tab, links | #2C6E76 | #5FB3BC | teal-strong in light, teal in dark |
| Bars | #3B8B94 | #5FB3BC | teal |
| "Low" and warnings | #B45309 | #F2C14E | warn |
| Less than planned, two steps | #E8A96B, #B45309 | #9C7A3C, #F2C14E | darker step is warn, the lighter is mine |
| More than planned, two steps | #7FBDC6, #2C6E76 | #3F8F98, #5FB3BC | teal-strong and steps of the body |
| Body, no load to most load | #E2E8F0, #C5E3E7, #9BD0D7, #5BAFBA, #3B8B94, #1C5A61 | #2A2F34, #1F474D, #2C6E76, #3F8F98, #5FB3BC, #A6DEE3 | ends and middle from zohelo; the steps between are mine |

White on zohelo's main teal has a contrast of 3.96, below the required 4.5, so light buttons use its stronger teal (5.83). All text pairs shown pass. In dark mode more load is lighter.

### Offline
The program, the catalogue and the figure are stored on the phone at the first visit. Clips of the current block are fetched when the block changes; without a block, and in release 1, those of all plans that are not archived; about 67 kB each on average, and older ones are dropped. A new version starts at the next opening while no session runs; until then a quiet line says that it waits. Each version has its own store, and the old ones are removed once the new one runs (REL-05). On first use of a plan, session or import the app asks the phone to keep the data (FIL-05).

The screen stays on during a running session (SES-10): the app asks again whenever it becomes visible, because the phone ends the request when it is left. An iPhone does this for an app on the home screen from iOS 18.4.

### Errors
A failed save keeps the values on screen. A fault in the atlas or figure is caught at its border, so logging goes on. Data of a newer version opens when only additions were made, else it is left alone and the app says so.

### Security
No server and no tracking. The page may connect only to its own address; a rule in the file `_headers` makes the browser refuse all others. Files are checked whole before anything is replaced. The repository holds no training data, not even in tests.

## 9. Architecture Decisions
| No. | Decision | Why | Rejected |
|---|---|---|---|
| A-1 | Leave Muse's kit, build with Vite | GitHub could not build v1 with it; done in CORE-002 | copying the kit: not ours, no licence seen |
| A-2 | Plain npm with a lock file | runs in GitHub without extra setup | Bun, as v1: tied to its old build |
| A-3 | Phone database (IndexedDB) through `idb` | v1's text store holds about 5 MB; one year with four sets each is about 1.2 million characters | Dexie: more than needed; one large document: rewrites everything for each set |
| A-4 | One row per set, strict saving | a set must survive power loss; since Chrome 121 the default no longer waits for the disk ([source](https://developer.chrome.com/blog/indexeddb-durability-mode-now-defaults-to-relaxed/)) | default mode |
| A-5 | Weekly sums per exercise, without muscles | ten years read at once took 1.8 s in a trial, five weeks 0.03 s; muscles stay out so corrections reach the past | sums per muscle: wrong after a correction |
| A-6 | Keep the number of an exercise, copy its name | past names stay, muscles can be corrected | copying muscles |
| A-7 | Clips and drawings kept in the repository | a build must not depend on another project being online | fetching at build time |
| A-8 | Figure mirrored to a whole body | the source draws muscles on one half only | half a body |
| A-9 | Light clips only, shown on a light card in dark mode | dark ones add 66 MB | both sets |
| A-10 | The start of the app belongs to Today | the foundation may not know the modules | a fourteenth module that the specification lacks |
| A-11 | Four tabs, Guide behind a button | atlas is used daily, the guide rarely | five tabs |
| A-12 | Phones from Safari 16.4 or Chrome 111 | what the styling tool supports ([docs](https://tailwindcss.com/docs/compatibility)) | older phones |
| A-13 | Cloudflare behind a sign-in | Radek's choice, 2026-12-29: free and private | open address; Muse's platform |
| A-14 | zohelo's colours, copied as values with their source | Radek's choice, 2026-12-29 | the whole zohelo package: brings its fonts and charts, and ties our releases to it |
| A-15 | Three scripts for the operator and a folder of checks for each module belong to the design. Leftovers of v1 are removed | found while writing the tasks: no part owned them | leaving them without an owner |
| A-16 | Save first, then show; older sets are read after the first screen | one way to repeat a failed save, and the whole history on screen | showing before saving; only 56 days in memory |
| A-17 | Screens of v1 stay in release 1, on the new storage | their checks are written and passed with trial code; release 1 is then a whole app and Radek can train with it | only atlas and body at first: no plan to link them to; all new screens at once: a much later first release |
| A-18 | No reader for data of v1 | Radek does not have that app | keeping it: five tasks that nobody would use |
| A-19 | The present assembly line, with settings of its own, builds this product | it is the line all projects share, and its trial on this repository passed | a line of our own: more to maintain, nothing gained |
| A-20 | workers.dev address, one key for one Worker | free, lasting, and a lost key reaches nothing else | zohelo.com: another product; a key for all Workers |
| A-21 | A middle-class Android phone is imitated by a processor six times slower than the test machine and a screen of 412 × 915 and 320 × 640 | the phone model is unknown, so this is an assumption of Claude. PER-01 is measured there | guessing a model |

## 10. Quality
| Requirement | How it is checked |
|---|---|
| Open in 2 s offline (PER-01) | test at a sixth of the speed of the test machine (A-21) |
| Answer in 0.2 s with ten years (PER-02) | made-up store of 58,240 sets |
| Upgrade without loss (VER-02) | made-up data of each earlier version, with every kind of record |
| Load rule (MNT-02) | hand-counted examples, among them one squat set, a drop set and a set with 5 reps in reserve |
| Accessibility (USE-02) | script on every screen and state, then by hand with zoom and a screen reader |
| Import rules | script compares every import with `design.json` |
| Licences (LIC-01) | the build stops when an entry lacks source, version, licence or credit |

First come tests of what the code does today and what stays, before any change (MNT-01).

## 11. Risks
| Risk | What we do |
|---|---|
| Offline use behind a sign-in | tried on Radek's Android phone on 29 December 2026: the trial page worked offline and after the sign-in had ended |
| **[try]** A release with a key for one Worker only | the first release is the test; a missing right stops it with an error and changes nothing |
| **[try]** Going back reaches the phone | tried once with two empty versions before the first real use (OPS-05) |
| **[try]** Radek used an Android phone for the trial; its model is unknown, and an iPhone is not ruled out. An iPhone may delete data of a web app after 7 days without use; on the home screen the days count separately (R-44) | home screen first on an iPhone, ask for permanent storage, show the answer, line about export after 14 days |
| **[try]** All times come from a slowed computer, not a phone | checked with the assumption A-21; Radek judges it in the live app |
| **[try]** Tapping small muscles by finger | judged in the live app; the list is the way out |
| About 800 exercises have no Polish name and 188 strength exercises have no fine muscles | shown in English or as a whole group, with a mark; those in Radek's plans come first |
| 1,170 sentences on "why" are written by AI | each stays "not checked" until someone reads it; the main lifts need a named source |
| With the line at 10 for every group, a normal week of 15 exercises marks 12 of 16 groups "low" (see picture 09), among them small ones such as the neck | the rule is what the owner chose; the line can be set for each group. Today names three and counts the rest. If it is noise in the live app, the default for small groups changes |
| Clip colours can differ from our body | the page says the body map is the one that counts |
| Two outside projects are small | copies in the repository; a new version only after reading its list of changes |

## 12. Glossary
Hard set, share, load, cycle, block, reps in reserve and main lifts are defined in section 9 of `01_SRS.md`.

| Word | Meaning here |
|---|---|
| Catalogue | the file with all exercises, muscles and texts, made by script |
| Strict saving | the phone confirms a save only after it reached the disk |
| Transaction | several changes saved together or not at all |
| Host | the service that delivers the files of the app |
