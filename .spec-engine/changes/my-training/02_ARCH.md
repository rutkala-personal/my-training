# my-training: design

Gate 2 (PLAN). Approved by Radek on 2026-12-29. The specification was approved the same day. Technical additions made while the tasks were written are listed in section 9. Files that belong to it: `feasibility.md` and `design.json`. **[try]** marks what is not proven yet; section 11 says how it is tried.

## 1. Introduction and Goals
The app joins three things: what an exercise does, what the plan asks, and what was done. All three meet on one body.

| Goal, in order | Measured by |
|---|---|
| No training data is ever lost | upgrade and restore tests, FND-01, VER-02, VER-03 |
| A set is recorded with one tap | USE-01 |
| Everything needed in the gym works without a connection | PER-01, PER-03 |
| One rule for load, seen the same everywhere | MNT-02 |

## 2. Constraints
- No server, no paid service, one user (CON-02, Q5).
- Buildable from the repository alone (CON-01). v1 is not: it needs Muse's kit and has no lock file.
- The drawings of the body stay under CC BY-SA 4.0, also when we change them. The code does not.
- A web app cannot be relied on to sound an alarm on a locked phone. The rest time stays right, but nothing rings until the app is seen again.

## 3. Context
```mermaid
flowchart LR
  R([Radek]) -->|trains, plans, looks| A[my-training on the phone]
  A -->|loads program, exercises, clips| H[Host of the files]
  A <-->|export and import| F[(File kept by Radek)]
  A -.->|only when asked| G[Google sign-in]
  S[Open Exercise DB, Muscle Map, Polish names] -->|by script, before release| B[Repository and tests]
  B -->|release| H
```
Training data has one arrow out: the export that Radek starts.

## 4. Solution Strategy
- **Keep v1 and move it out of Muse's kit first.** In a trial the client compiled and opened with Vite after the start file was rewritten and one platform part was replaced (307 kB, 91 kB packed). It was opened at phone size; sessions were not tried.
- **Content is made before release, never on the phone.** A script joins the exercise base, the finer grading, Polish names and our texts into one catalogue.
- **Plans and logs keep a number of the exercise, not its muscles.** Correcting a muscle corrects every picture, also of the past.
- **One change, one transaction.** Data moves from one text document to the phone's database.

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
| Foundation | database, upgrade, catalogue reader, two languages, notes, shared screen parts | `core/db`, `core/upgrade`, `core/catalog.ts`, `i18n`, `ui` |
| Body map | the figure, the load rule, the muscle page | `body/BodyFigure.tsx`, `body/load.ts` |
| Exercise atlas | search, exercise page, own exercises, linking | `atlas` |
| Sets and progression | kinds of sets, targets, rules for the next load | `sets` |
| Swaps | candidates and their effect on the body | `swaps` |
| Plan | sessions, cycles, blocks and their picture | `plans` |
| Session and log | following a session, rest time, records of sets | `session` |
| Analysis | planned against done, weeks, strength, streak | `history` |
| Content and licences | outside files, the script, the credits page | `content`, `scripts/content`, `credits` |
| Files, Guide, Account | export and import, help, sign-in | `files`, `guide`, `account` |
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
### First opening with v1 data
```mermaid
sequenceDiagram
  participant A as App
  participant O as v1 document
  participant D as Database
  A->>O: read, or take from a v1 export
  A->>A: check, convert, count before and after
  alt counts agree
    A->>D: write all and the untouched copy, one transaction
    A->>D: read back and compare
  else counts differ
    A-->>A: change nothing, say so, offer the raw file
  end
```
The same conversion serves the document on the phone and an imported file. The v1 document is never deleted by the upgrade.

### Changing a plan
The draft lives in memory. Each change calls the load function and recolours the body. Saving writes the draft in one transaction.

## 7. Deployment
```mermaid
flowchart LR
  P[Pull request] --> T[Types, tests, licences, import rules] --> M[Merge] --> D[Release] --> H[Host]
  H -->|one step back| H
```
- The result is a folder of files. Any host for plain files can serve it, so the choice of host changes only the release step.
- Size: about 78 MB of light clips, 5 MB of stills and under 1 MB for the rest, about 2,400 files. Cloudflare's free plan allows 20,000 files of 25 MiB each.
- Going back: Cloudflare keeps the 100 newest versions for one-step return ([docs](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/)).
- **Host: Cloudflare, behind a sign-in only Radek can pass.** Radek's choice, 2026-12-29. A sign-in there lasts up to one month ([docs](https://developers.cloudflare.com/cloudflare-one/access-controls/access-settings/session-management/)).

## 8. Crosscutting Concepts
### Data
```mermaid
erDiagram
  BLOCK ||--o{ CYCLE : has
  CYCLE ||--o{ SESSION : plans
  SESSION_PLAN ||--|{ PLAN_ITEM : has
  SESSION_PLAN |o--o{ SESSION : "is done as"
  SESSION ||--o{ SET_RECORD : keeps
  EXERCISE |o--o{ PLAN_ITEM : "linked by number"
  EXERCISE |o--o{ SET_RECORD : "linked by number"
```
| Store | Content |
|---|---|
| `sessionPlans`, `planItems` | v1 plans and exercises, now with a target for each set, superset group, rule for next load, link to the atlas |
| `blocks`, `cycles` | aim, length, days, deload |
| `sessions` | as in v1, plus cycle, chosen place, end of the current rest, and a copy of the plan taken at the start |
| `setRecords` | one row per set: kind, target, result, time, name at that moment, exercise number |
| `weekSums` | hard sets and kilograms per week and exercise; can be rebuilt from `setRecords` at any time |
| `ownExercises`, `exerciseEdits` | the user's additions and corrections, kept apart from the catalogue |
| `notes`, `places`, `suggestions`, `swaps`, `meta` | as named; `meta` holds language, versions, last export and the copy from before the upgrade |

- **From v1:** one log becomes as many equal set rows as it had sets, all carrying the number of the old log. A log without a number of sets becomes one row marked "sets not given", which is not counted in the load. The check compares plans, exercises, sessions, notes and old logs.
- **Links:** exercises are linked by the number in the base. If a new version of the base drops one, the catalogue keeps the old entry, marked as retired.
- **Versions:** each data version also says the oldest app version that can still read it. A change that older versions cannot read is released only after a version that can. The step from v1 is the exception: going back there means the copy from before the upgrade, without later sessions.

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
Four tabs: Today, Plan, Atlas, History. The Guide leaves the tabs and opens from a button on every main screen. The picture shows the exercise page, a muscle, the week and a session.

| Screen | Loading | Empty | Filled | Error |
|---|---|---|---|---|
| Today | grey card | "No plan yet", button to Plan | one next step, its body, low groups, line about export | what failed, try again, export raw data |
| Plan: session, cycle, block | grey rows | how to start, with today's v1 plans offered | body, done and planned sets by group, low and more than usual | plan stays usable without the body |
| Atlas: search | grey rows | "Nothing found", button to clear filters | name, equipment, "in plan" | training goes on; try again |
| Exercise page | still picture first | no clip, no text or no fine muscles: each says so | body, list, why, clip, history | same as above |
| Muscle | figure without colour | "No exercise with your equipment", show all | load, last trained, exercises | list instead of figure |
| Session | none, data is on the phone | "Add an exercise" | sets, last time, rest | values stay, save again |
| History and analysis | grey bars | "After your first session" | weeks, planned and done, records | raw list of sessions |
| Files | progress while checking | nothing to export yet | content of the file before import | which part of the file is wrong; nothing changed |

- **Colour is never alone.** Shares carry the words primary, secondary, light. Load carries the number of sets. "Low" is a word.
- **Difference** uses two colours around a neutral middle, with + and − numbers in the list.
- **Hidden muscles**, such as the rhomboids, get a dashed area and a line in the list.
- **Small muscles:** a tap picks the nearest muscle within 24 pixels and names it. The list reaches every muscle.
- Buttons are at least 44 pixels high. Page zoom, blocked in v1, is allowed.

### Colours
Taken from zohelo at Radek's wish. The source is `packages/design/tokens.json` in the repository zohelo/zohelo, read at commit d78cff9. Only colours are taken; the type stays that of the phone.

| Use | Light | Dark | In zohelo |
|---|---|---|---|
| Page, card, border | #F4F7F9, #FFFFFF, #E2E8F0 | #111315, #181B1E, #2A2F34 | bg, surface, border |
| Text, quiet text | #24292E, #5D636B | #E8EAED, #A2A9B2 | text, text-muted |
| Buttons, active tab, links | #2C6E76 | #5FB3BC | teal-strong in light, teal in dark |
| Bars | #3B8B94 | #5FB3BC | teal |
| "Low" and warnings | #B45309 | #F2C14E | warn |
| Body, no load to most load | #E2E8F0, #C5E3E7, #9BD0D7, #5BAFBA, #3B8B94, #1C5A61 | #2A2F34, #1F474D, #2C6E76, #3F8F98, #5FB3BC, #A6DEE3 | ends and middle from zohelo; the steps between are mine |

White on zohelo's main teal has a contrast of 3.96, below the required 4.5, so light buttons use its stronger teal (5.83). All text pairs shown pass. In dark mode more load is lighter.

### Offline
The program, the catalogue and the figure are stored on the phone at the first visit. Clips of the current block are fetched when the block changes, about 67 kB each on average, and older ones are dropped. A new version starts at the next opening, never in the middle of a session.

### Errors
A failed save keeps the values on screen. A fault in the atlas or figure is caught at its border, so logging goes on. Newer data than the app knows is shown as such and left alone.

### Security
No server and no tracking. The page may connect only to its own address, plus Google when sign-in is used. Files are checked whole before anything is replaced. The repository holds no training data, not even in tests.

## 9. Architecture Decisions
| No. | Decision | Why | Rejected |
|---|---|---|---|
| A-1 | Leave Muse's kit, build with Vite | GitHub cannot build v1; the trial worked | copying the kit: not ours, no licence seen |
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
| A-15 | Old files of v1 (server, old build and settings), three scripts for the operator and a folder of checks for each module belong to the design | found while writing the tasks: no part owned them | leaving them without an owner |
| A-16 | Save first, then show; older sets are read after the first screen | one way to repeat a failed save, and the whole history on screen | showing before saving; only 56 days in memory |

## 10. Quality
| Requirement | How it is checked |
|---|---|
| Open in 2 s offline (PER-01) | test at a quarter of the speed of the test machine, then on Radek's phone |
| Answer in 0.2 s with ten years (PER-02) | made-up store of 58,240 sets |
| Upgrade without loss (VER-02) | made-up v1 data of every kind, then a copy of the real export on the phone |
| Load rule (MNT-02) | hand-counted examples, among them one squat set, a drop set and a set with 5 reps in reserve |
| Accessibility (USE-02) | script on every screen and state, then by hand with zoom and a screen reader |
| Import rules | script compares every import with `design.json` |
| Licences (LIC-01) | the build stops when an entry lacks source, version, licence or credit |

First come tests of v1's present behaviour, before any change (MNT-01).

## 11. Risks
| Risk | What we do |
|---|---|
| **[try]** Offline use behind a sign-in: after it ends, background updates get the sign-in page instead of files | first task of the build is a small trial; the app must keep the stored version and show "Sign in to update". If it fails, Radek chooses again |
| **[try]** Phone type is unknown. An iPhone may delete data of a web app; Apple's exception for the home screen was not confirmed | ask for permanent storage, show the answer, line about export after 14 days |
| **[try]** All times come from a slowed computer, not a phone | measured on the phone before release 1 |
| **[try]** Tapping small muscles by finger | tried on the phone; the list is the way out |
| About 800 exercises have no Polish name and 188 strength exercises have no fine muscles | shown in English or as a whole group, with a mark; those in Radek's plans come first |
| 1,170 sentences on "why" are written by AI | each stays "not checked" until someone reads it; the main lifts need a named source |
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
