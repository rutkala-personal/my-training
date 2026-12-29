# my-training v1 — ticket record

All 12 tickets passed Radek's check on 2026-12-15; he accepted v1 that evening ("I accept v1").
Work followed the spec-engine gates (SPECIFY → PLAN → TASKS → IMPLEMENT), one ticket at a time with his pass/fail after each.

- CORE-001 — app shell, bottom tabs Today/Plans/History
- CORE-002 — on-phone storage (User/Plan/Session/Item/Log/Note)
- CORE-003 — Google sign-in, use offline / sign in later. Known gap: needs a one-time paste of his own free Google OAuth client ID before real sign-in works
- CORE-004 — loading/empty/error/populated states
- MOD-PLANS-001 — create a plan: named sessions, exercises in order with sets/reps/weight/time/rest
- MOD-PLANS-002 — edit/reorder saved plans; history protected by archiving, not erasing
- MOD-SESSION-001 — follow a session step by step with timer and logging
- MOD-SESSION-002 — finish/interrupt/miss/resume. Flag: mark-as-missed / start-planned is wired but not reachable until a later ticket adds planning/repeat, since no screen creates planned sessions yet
- MOD-HISTORY-001 — past sessions + per-item history + totals
- MOD-FILES-001 — import/export; failed import keeps old data
- MOD-TODAY-001 — next session; empty state shows last session to repeat
- MOD-GUIDE-001 — short written guide anytime; Guide button in bottom bar; overlay returns to exactly where he was

## Key choices (v1)

Usability #1, performance #2, free #3. Private by default, fully offline with sync later, phone app only in v1 as a web app added to the home screen. On-phone storage with file export as backup. Google sign-in. No reminders (show next session only). No backup needed in v1. No health data.

## Known gaps as passed

Google sign-in needs the client ID paste. Planned sessions / mark-as-missed not reachable until a later ticket. Offline after first load, home-screen install, multi-day streaks and training-time totals were not drivable live in the test shell.

## Acceptance test still open

Use it for 2 weeks with no notes; export must survive restart with nothing lost.

## Provenance of this repo copy

First commit is the v1 source exactly as accepted (Space version v12, built for MOD-GUIDE-001), copied without clean-up. Platform build-output folders (.space-build*) were not copied. No keys, tokens, OAuth client ID, training logs or exports are included.
