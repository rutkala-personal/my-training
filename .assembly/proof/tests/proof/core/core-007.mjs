// CORE-007: one command for all checks. `node <repository>/scripts/check-all.ts` works in the folder it is started in.
// It starts, one after the other and with their output shown: npx --no-install tsc --noEmit, node tests/shared/borders.ts, npm test, npm run build,
// npm run e2e; then node <file> for each of tests/files/restore.ts, tests/today/every-screen.ts, tests/today/speed.ts that is there.
// Its own last line on the standard output is "stopped at: <name>" or "<n> of <n> passed". The names are the words of the issue:
// "type check", "tests/shared/borders.ts", "npm test", "npm run build", "npm run e2e", and the path of each of the three.
import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from '../../shared/check.mjs';

export const PROVES = ['scripts/check-all.ts'];
const REPO = fileURLToPath(new URL('../../../', import.meta.url));
const FIVE = ['npx --no-install tsc --noEmit', 'node tests/shared/borders.ts', 'npm test', 'npm run build', 'npm run e2e'];
const THREE = ['tests/files/restore.ts', 'tests/today/every-screen.ts', 'tests/today/speed.ts'];

/** Runs the command in a made-up product, with programs that only write down how they were called. */
function run({ failing = '', code = 1, files = [] } = {}) {
  const folder = mkdtempSync(join(tmpdir(), 'check-all-'));
  const put = (path, text) => {
    mkdirSync(dirname(join(folder, path)), { recursive: true });
    writeFileSync(join(folder, path), text);
  };
  try {
    for (const name of ['npm', 'npx']) {
      put(`bin/${name}`, `#!/bin/sh\necho "${name} $*" >> "$CALLS"\necho "output of ${name} $*"\n[ "${name} $*" = "$FAILING" ] && exit ${code}\nexit 0\n`);
      chmodSync(join(folder, 'bin', name), 0o755);
    }
    for (const path of ['tests/shared/borders.ts', ...files]) {
      put(path, `import { appendFileSync } from 'node:fs';\nappendFileSync(process.env.CALLS ?? '', 'node ${path}\\n');\nprocess.exit(process.env.FAILING === 'node ${path}' ? ${code} : 0);\n`);
    }
    const calls = join(folder, 'calls');
    const env = { ...process.env, PATH: `${join(folder, 'bin')}:${process.env.PATH}`, CALLS: calls, FAILING: failing };
    const done = spawnSync('node', [join(REPO, 'scripts/check-all.ts')], { cwd: folder, encoding: 'utf8', env });
    return { said: done.stdout.trim().split('\n').at(-1), code: done.status, out: done.stdout, calls: existsSync(calls) ? readFileSync(calls, 'utf8').trim().split('\n') : [] };
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

test('S-CORE-007-1 npm test ends with code 1: "stopped at: npm test", code 1, no build', () => {
  const done = run({ failing: 'npm test' });
  expect([done.said, done.code]).toEqual(['stopped at: npm test', 1]);
  expect(done.calls).toEqual(FIVE.slice(0, 3));
});

test('S-CORE-007-1 the first that fails is named, its code is the code', () => {
  expect(run({ failing: FIVE[0], code: 2 })).toMatchObject({ said: 'stopped at: type check', code: 2, calls: FIVE.slice(0, 1) });
  expect(run({ failing: FIVE[1] })).toMatchObject({ said: 'stopped at: tests/shared/borders.ts', code: 1, calls: FIVE.slice(0, 2) });
  expect(run({ failing: FIVE[4], code: 3 })).toMatchObject({ said: 'stopped at: npm run e2e', code: 3 });
  expect(run({ failing: `node ${THREE[1]}`, files: THREE })).toMatchObject({ said: `stopped at: ${THREE[1]}`, code: 1, calls: [...FIVE, `node ${THREE[0]}`, `node ${THREE[1]}`] });
});

test('S-CORE-007-2 node scripts/check-all.ts: "5 of 5 passed", code 0, while none of the three is there yet', () => {
  const done = run();
  expect([done.said, done.code]).toEqual(['5 of 5 passed', 0]);
  expect(done.calls).toEqual(FIVE);
  expect(done.out, 'the output of the programs is shown').toContain('output of npm test');
});

test('S-CORE-007-2 those of the three that are there run too', () => {
  expect(run({ files: [THREE[0], THREE[2]] })).toMatchObject({ said: '7 of 7 passed', code: 0, calls: [...FIVE, `node ${THREE[0]}`, `node ${THREE[2]}`] });
});
