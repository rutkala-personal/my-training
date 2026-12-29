# The product
my-training is a strength-training app for one person on a phone. It works without a network: plans and logs live in the phone's own database, the site is only files. React 19, TypeScript, Vite, Tailwind 4.

- `client/src/<module>/`: one folder for each part of the app. `core`, `ui` and `i18n` are the foundation: every part may use them, they use no part. Which other part a folder may import stands in `.spec-engine/changes/my-training/design.json`.
- `content/`: facts about exercises and muscles. `scripts/`: programs run on a computer, never on the phone. `tests/shared/`: helpers of the checks.
- A plan or a log keeps the number of an exercise, never its muscles. A muscle has a share: primary 1, secondary 0.5, light 0.
- A check under `tests/proof/` holds the scenarios. It is written by the architect and may not be changed.

# Code rules
- Only the files the issue names. No new package.
- Every file starts with a comment of one or two lines that says what it does. Every exported function has types on its parameters and its result, and a comment of one line. The result type of a component is left out.
- TypeScript is strict and an unsafe read of a list gives `undefined`: check a value before it is used. No `any`, no `as` to silence a fault, no `!`, no `@ts-ignore`.
- A `.tsx` file never imports `React` only to write JSX. Every import, name and parameter is used. A type is imported with `import type` or `type`.
- Imports inside `client/src` are relative and without an ending (`../core/model`). A file in `scripts/` or `tests/shared/` is run by Node itself: its imports have the ending (`./borders.ts`), and it uses no `enum`, no `namespace` and no parameter properties.
- A function does one thing and stays under 40 lines; a component under 80. Plan the helpers before you write. A number someone may want to adjust stands at the top of the file with a name.
- Every text a person reads comes from the list of words in two languages, never from the component.
- Colours, radii and shadows come from the variables of `client/src/theme.css` (`bg-[var(--surface)]`), never as a value in a component.
- A thing that is tapped is a real `button` or `a`, at least 44 pixels high and wide, with a name a screen reader can say. Meaning is never shown by colour alone.
- What is saved is saved in one transaction. A failed save is shown and keeps what was typed. An error is never caught and hidden.
- Data from a file or the database is checked before use. Text from the outside is shown as text, never as HTML.
- No request to another address. Nothing about training is printed to the console.
- The clock and the date are given as a parameter or read in one place, so a check can set them.
- Where an example gives the exact words or their order, write exactly these.
- No commented-out code and no option nobody asked for.

# What the outside looks like in a check
- Checks without a browser run in Vitest under Node: there is no `window`, no `document` and no `localStorage`.
- Checks in a browser (`*.e2e.mjs`) open the built site at the size of an Android phone, or one part alone with `tests/shared/part.mjs`.
