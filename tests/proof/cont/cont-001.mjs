// CONT-001: scripts/content/check-sources.ts reads content/sources.json of the folder it is started in and prints to the standard output.
// Each entry has the fields id, name, address, version, licence, licenceAddress, credit, taken: texts that are not empty. Its field files, what the scripts take from there, is not looked at.
// Every fault is one line, "<id>: <field> is missing" (an entry without an id is called "entry <number from 1>"), or
// "<id>: licence <licence> is not allowed", or "<id>: stands twice"; then code 1. Else "<n> sources", code 0.
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from '../../shared/check.mjs';

export const PROVES = ['content/sources.json', 'scripts/content/check-sources.ts'];
const REPO = fileURLToPath(new URL('../../../', import.meta.url));
const five = () => JSON.parse(readFileSync(join(REPO, 'content/sources.json'), 'utf8'));
const start = (cwd) => {
  const done = spawnSync('node', [join(REPO, 'scripts/content/check-sources.ts')], { cwd, encoding: 'utf8' });
  return `${done.stdout.trim()}|${done.status}`;
};
/** The answer for the list after `change`. */
function run(change) {
  const list = five();
  change(list);
  const folder = mkdtempSync(join(tmpdir(), 'sources-'));
  try {
    mkdirSync(join(folder, 'content'));
    writeFileSync(join(folder, 'content/sources.json'), JSON.stringify(list));
    return start(folder);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}
const at = (list, id) => list.find((e) => e.id === id);

test('S-CONT-001-1 licence "" at movekit-names: "movekit-names: licence is missing", code 1', () => {
  expect(run((l) => { at(l, 'movekit-names').licence = ''; })).toBe('movekit-names: licence is missing|1');
});

test('S-CONT-001-1 every other fault is named', () => {
  for (const field of ['name', 'address', 'version', 'licenceAddress', 'credit', 'taken']) expect(run((l) => { delete at(l, 'humanome-grading')[field]; })).toBe(`humanome-grading: ${field} is missing|1`);
  expect(run((l) => { at(l, 'peak-health-clips').licence = 'CC BY-NC 4.0'; })).toBe('peak-health-clips: licence CC BY-NC 4.0 is not allowed|1');
  expect(run((l) => { l[1].id = '  '; })).toBe('entry 2: id is missing|1');
  expect(run((l) => { l.push(l[0]); })).toBe('open-exercise-db: stands twice|1');
  expect(run((l) => { l[0].credit = ''; l[4].licence = ''; })).toBe('open-exercise-db: credit is missing\nmovekit-names: licence is missing|1');
});

test('S-CONT-001-2 content/sources.json: "5 sources", code 0', () => {
  expect(start(REPO)).toBe('5 sources|0');
  expect(five().map((e) => e.id)).toEqual(['open-exercise-db', 'peak-health-clips', 'humanome-drawings', 'humanome-grading', 'movekit-names']);
  expect(run((l) => { l.pop(); })).toBe('4 sources|0');
});
