// CORE-006: the borders between the parts of the app. `node <repository>/tests/shared/borders.ts` looks at the folder it is started in:
// the design file .spec-engine/changes/my-training/design.json and every .ts and .tsx file under client/src there.
// Each wrong import is one line on the standard output, sorted: "<file>: <part of the file> may not use <part it imports>".
// A file belongs to the part whose path in the design is the longest that fits; files of no part (App.tsx) may import everything.
// `import type`, `export ... from` and `import(...)` count like any import. Packages (no leading dot) are left alone.
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from '../../shared/check.mjs';

export const PROVES = ['tests/shared/borders.ts'];
const REPO = fileURLToPath(new URL('../../../', import.meta.url));
const part = (name, path, mayImport) => ({ name, paths: [path], mayImport });
const DESIGN = { modules: [
  { name: 'Foundation', paths: ['client/src/core', 'client/src/ui'], mayImport: [] },
  part('Body map', 'client/src/body', ['Foundation']),
  part('Plan', 'client/src/plans', ['Foundation', 'Body map']),
  part('Session and log', 'client/src/session', ['Foundation']),
  part('Analysis', 'client/src/history', ['Foundation']),
] };

/** Runs the script in a made-up product with these files. */
function run(files) {
  const folder = mkdtempSync(join(tmpdir(), 'borders-'));
  try {
    for (const [path, text] of Object.entries({ '.spec-engine/changes/my-training/design.json': JSON.stringify(DESIGN), ...files })) {
      mkdirSync(dirname(join(folder, path)), { recursive: true });
      writeFileSync(join(folder, path), text);
    }
    const done = spawnSync('node', [join(REPO, 'tests/shared/borders.ts')], { cwd: folder, encoding: 'utf8' });
    return `${done.stdout.trim()}|${done.status}`;
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}
const FAULT = 'client/src/body/a.ts: Body map may not use Plan';

test('S-CORE-006-1 client/src/body/a.ts imports ../plans/b: "client/src/body/a.ts: Body map may not use Plan", code 1', () => {
  expect(run({ 'client/src/body/a.ts': "import { b } from '../plans/b';\n" })).toBe(`${FAULT}|1`);
});

test('S-CORE-006-1 every way to import is seen', () => {
  for (const line of ["import type { B } from '../plans/b';", 'import {\n  b,\n  c,\n} from "../plans/b";', "export { b } from '../plans/b';", "const b = import('../plans/b');", "import '../plans/b';"]) {
    expect(run({ 'client/src/body/a.ts': line }), line).toBe(`${FAULT}|1`);
  }
  expect(run({ 'client/src/core/deep/x.tsx': "import { b } from '../../plans/b';", 'client/src/body/a.ts': "import { b } from '../plans/b';" }))
    .toBe(`${FAULT}\nclient/src/core/deep/x.tsx: Foundation may not use Plan|1`);
});

test('S-CORE-006-2 client/src/plans/a.ts imports ../body/b: no output, code 0', () => {
  expect(run({ 'client/src/plans/a.ts': "import { b } from '../body/b';\nimport { c } from './c';\nimport { useState } from 'react';\n" })).toBe('|0');
  expect(run({ 'client/src/App.tsx': "import { b } from './plans/b';\nimport { c } from './body/c';\n" })).toBe('|0');
});

test('S-CORE-006-2 the two known imports of v1 pass, and no other of the same files', () => {
  const known = "import { f } from '../plans/format';\n";
  const files = { 'client/src/session/SessionScreen.tsx': known, 'client/src/history/HistoryScreen.tsx': known };
  expect(run(files)).toBe('|0');
  expect(run({ ...files, 'client/src/session/Other.tsx': known })).toBe('client/src/session/Other.tsx: Session and log may not use Plan|1');
  expect(run({ 'client/src/session/SessionScreen.tsx': "import { p } from '../plans/PlansScreen';" })).toBe('client/src/session/SessionScreen.tsx: Session and log may not use Plan|1');
});
