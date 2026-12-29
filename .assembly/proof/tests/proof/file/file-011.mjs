// FILE-011: node <repository>/tests/files/restore.ts works in the folder it is started in. Node does not find imports without an ending, so it loads the files of client/src with runnerImport of vite (configFile: false); the database is that of
// fake-indexeddb/auto. For each file in tests/files/samples/ (v1.json is there; its name is the name of the line) it reads it with readFile, stores it with replaceAll, exports readAll with makeExport, erases with eraseAll, reads the text of the
// export and stores it again, and compares every row of every store of the database before and after, weekSums and meta too. Then it does the same as "v2" with the data of v1.json and at least one more row of its own in each list v1 does not have.
// One line for each difference: "<store> <number of the row, from 0> <field>: lost" when the field is not there after, "...: changed" for another value, "<store> <number>: lost" for a whole row. Last line without a difference:
// "v1: same, v2: same", code 0; else code 1.
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, renameSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from '../../shared/check.mjs';

export const PROVES = ['tests/files/restore.ts'];
const REPO = fileURLToPath(new URL('../../../', import.meta.url));
/** Runs the program in a copy of the product; `after` is the text of a function that changes what readFile answers. */
function run(after) {
  const folder = mkdtempSync(join(tmpdir(), 'restore-'));
  try {
    for (const part of ['client/src', 'tests/files', 'tests/shared', 'package.json', 'tsconfig.json']) cpSync(join(REPO, part), join(folder, part), { recursive: true });
    symlinkSync(join(REPO, 'node_modules'), join(folder, 'node_modules'));
    if (after) {
      const files = join(folder, 'client/src/files');
      renameSync(join(files, 'import.ts'), join(files, 'real-import.ts'));
      writeFileSync(join(files, 'import.ts'), `import { readFile as real } from './real-import';\nexport function readFile(text: string): any { const r: any = real(text); if (r.ok && r.from === 'v2') (${after})(r.data); return r; }\n`);
    }
    const done = spawnSync('node', ['tests/files/restore.ts'], { cwd: folder, encoding: 'utf8' });
    return { said: done.stdout.trim().split('\n'), code: done.status, error: done.stderr };
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

test('S-FILE-011-1 node tests/files/restore.ts: "v1: same, v2: same", code 0', () => {
  const done = run();
  expect([done.said.at(-1), done.code], done.error).toEqual(['v1: same, v2: same', 0]);
});

test('S-FILE-011-2 notes without text: "notes 0 text: lost", code 1', () => {
  const done = run('(d) => { delete d.notes[0].text; }');
  expect(done.said, done.error).toContain('notes 0 text: lost');
  expect([done.said.filter((l) => /lost|changed/.test(l)).every((l) => l === 'notes 0 text: lost'), done.code]).toEqual([true, 1]);
});

test('S-FILE-011-2 every list is compared, also those that v1 does not have', () => {
  for (const list of ['blocks', 'cycles', 'ownExercises', 'exerciseEdits', 'places', 'suggestions', 'swaps']) {
    const done = run(`(d) => { d.${list}.shift(); }`);
    expect(done.said.some((l) => new RegExp(`^${list} \\d+( \\w+)?: (lost|changed)$`).test(l)), `${list}: ${done.said.join(' / ')}`).toBe(true);
    expect(done.code).toBe(1);
  }
  const done = run('(d) => { d.setRecords[2].kg = 1; d.settings.groupLines = { lats: 1 }; }');
  expect(done.said).toContain('setRecords 2 kg: changed');
  expect(done.said.some((l) => /^meta \d+ value: changed$/.test(l))).toBe(true);
}, 120_000);

test('S-FILE-011-1 the sample of the first app', () => {
  const file = JSON.parse(readFileSync(join(REPO, 'tests/files/samples/v1.json'), 'utf8'));
  expect([file.data.version, file.data.sessions.length, file.data.notes.length]).toEqual([1, 7, 4]);
});
