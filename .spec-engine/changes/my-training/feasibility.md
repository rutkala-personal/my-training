# Feasibility: build, reuse or take

One way for every feature and every requirement on the whole product. Compared on 2026-12-29 for fit, licence, cost, upkeep and what happens if the part disappears. Every part taken is free, its version is fixed, and its files are kept in our repository or lock file, so a vanished project stops updates, not the app. Nothing is reused from another product of ours: none was found that does any of this.

## Functions
- Foundation: Upgrade of stored data | build | only we know the v1 data; v1 refuses any other version
- Foundation: Languages | build | two fixed languages need a typed word list, not a library; a missing word then fails the build
- FND-05 | take Polish names from MoveKit Exercise Database at commit 8aeb7b5 | covers about 370 of our exercises; the rest and all explanations are written by us; its texts and clips are excluded by its licence and stay out | CC BY 4.0 for the names | 0 | https://github.com/movekit-dev/exercise-database
- Foundation: Notes | build | v1 already stores notes for four kinds of things; only screens and one more kind are missing
- Exercise atlas: Finding an exercise | build | 1,170 names fit in memory; a plain search without Polish letters is enough, a search service would need a connection
- ATL-01 | take Open Exercise DB at commit d973c14 | the only compared base with 1,170 exercises and matching clips under a free licence | Unlicense | 0 | https://github.com/erikpr1994/open-exercise-db
- Exercise atlas: Exercise page | build | no taken part joins our muscles, texts, history and body
- ATL-08 | take Peak Health clips from Open Exercise DB | 1,169 of 1,170 exercises have one; six viewed, movement clear | CC BY 4.0 | 0 | https://github.com/erikpr1994/open-exercise-db
- Exercise atlas: Own exercises | build | belongs to the user's own data
- Exercise atlas: Linking plan entries | build | proposals come from the same name search; the user confirms
- Body map: Showing load | build | the load rule is ours and must exist once
- BOD-01 | take Humanome Muscle Map drawings and grading at commit 4e0ce03 | finest free figure compared, front and back, with graded exercises; mirrored by us to a whole body | CC BY-SA 4.0 for drawings, MIT for the rest | 0 | https://github.com/founden-bot/muscle-map
- Body map: Choosing a muscle | build | tap areas and the list depend on our 35 muscles
- Plan: Blocks and cycles | build | core of the product; v1 has only single sessions
- Plan: What the body will do | build | this is Radek's hard requirement, no part does it
- Plan: Editing | build | exists in v1 and stays
- Sets and progression: Kinds of sets | build | plain data and rules
- Sets and progression: Targets | build | plain data and rules
- Sets and progression: Next load | build | the rule and its numbers must be visible to the user
- Session and log: Following a session | build | v1 screen is the base
- Session and log: What the log keeps | build | our own data model
- Analysis: Planned against done | build | needs our plan and our log
- Analysis: Load over time | build | bars by week are simple shapes; a chart library would add weight and no function
- Analysis: Strength over time | build | one published formula and one line chart
- Analysis: History | build | exists in v1 and stays
- Swaps: Replacing an exercise | build | the order of candidates comes from our muscle shares and equipment
- Content and licences: Origin | build | a script fills the record and stops the build when a licence is missing
- Today: Next step | build | exists in v1 and is extended
- Files: Export and import | build | exists in v1 and is extended
- Files: Keeping the data | take idb 8.0.4 | thin layer over the phone's own database; less code to get wrong than calling it directly | ISC | 0 | https://github.com/jakearchibald/idb
- Guide: Help | build | our own words
- Account: Sign-in | build | exists in v1 and stays

## Requirements on the whole product
- USE-01 | build | screen order decides it
- USE-02 | take axe-core for Playwright 4.14.1 | finds part of the accessibility faults by script; the rest is checked by hand | MPL-2.0, used in tests only | 0 | https://github.com/dequelabs/axe-core-npm
- USE-03 | build | v1 has shared loading, empty and error parts to extend
- PER-01 | take vite-plugin-pwa 2.0.0 | keeps the whole program on the phone, supports our build tool | MIT | 0 | https://github.com/vite-pwa/vite-plugin-pwa
- PER-02 | build | weekly sums per exercise are stored, so ten years are never read at once
- PER-03 | build | the app itself fetches the clips of the current block and drops the old ones
- DAT-01 | build | v1 archives already; the log gets its own copy of the name
- CON-01 | take Vite 8.4.6 | v1 was compiled with it in a trial, after its start file was rewritten and one platform part replaced | MIT | 0 | https://github.com/vitejs/vite
- CON-02 | build | no server and no paid part in the design
- CMP-01 | build | limits come from Tailwind 4: Safari 16.4, Chrome 111; the phone itself is not known yet
- REL-01 | build | each change is one database transaction
- REL-02 | build | each set is written at once, in the strict mode of the database
- REL-03 | build | atlas and body map load apart from training, behind an error boundary
- SEC-01 | build | no server, and the page may only connect to its own address and, on request, Google sign-in
- SEC-02 | take zod 4.6.7 | one description checks the file and gives the type; v1 checks by hand and drops unknown fields silently | MIT | 0 | https://github.com/colinhacks/zod
- SEC-03 | build | lock file plus the automatic warnings of GitHub
- MNT-01 | take Vitest 5.1.2 | runs with the same build tool | MIT | 0 | https://github.com/vitest-dev/vitest
- MNT-02 | build | one file, client/src/body/load.ts
- FLX-01 | build | words and figures are files beside the program; plans and logs keep only numbers of things
- SAF-01 | build | rule for our texts, checked by reading
- OPS-01 | build | the host keeps old versions; our data rule keeps them readable
- OPS-02 | build | written steps in docs/operations.md
- OPS-03 | build | follows from no server and a full export
- VER-01 | take Playwright 1.66.1 | tests the app in Chrome and Safari engines at phone size | Apache-2.0 | 0 | https://github.com/microsoft/playwright
- VER-02 | build | made-up v1 data first, then a copy of Radek's export on the phone, never in the repository
- VER-03 | build | one test exports, erases, imports and compares
