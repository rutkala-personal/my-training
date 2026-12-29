# my-training

A strength-training app for one person on a phone. What it does, how it is built and what comes next stand in `.spec-engine/changes/my-training/`: `01_SRS.md`, `02_ARCH.md`, `03_BACKLOG.json`. The rules of work are those of [the framework](https://github.com/rutkala-lab/spec-engine-template/blob/main/LIFECYCLE.md).

## Commands
Node 22 or newer. `npm ci` first.

| Command | What it does |
| :--- | :--- |
| `npm run dev` | the app on this computer, port 5173 |
| `npm run build` | the site into `dist` |
| `npm run typecheck` | types of the whole client |
| `npm test` | checks without a browser, `tests/proof/**/*.mjs` |
| `npm run e2e` | checks in a browser at phone size, `tests/proof/**/*.e2e.mjs`; run `npm run build` first |

A single check: `node <file>` prints one line for each case, the way the assembly line runs it. `tests/shared/check.mjs` starts Vitest or Playwright for it, so every check takes `test` and `expect` from there. The browsers come from `npx playwright install chromium webkit`; `CHROMIUM_PATH` names another Chromium.

## Release
The app is not released from here yet. Task CORE-041 brings `scripts/release.ts`; a person starts it. The host is Cloudflare, behind a sign-in.

## Rules
- Training data lives only on the phone. None of it, no key and no address of a person goes into this repository.
- Data stored by an older version must open in a newer one. A change of what is stored needs a tested upgrade first.
- Every task has its check, named after it. The check is written first and has to fail before the code is there.
- `docs/v1/` is the record of the first version and stays as it is.
