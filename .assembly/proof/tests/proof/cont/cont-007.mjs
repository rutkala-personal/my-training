// CONT-007: scripts/content/fetch-clips.ts works in the folder it is started in. It gets the `files` of peak-health-clips in content/sources.json, each { file, address, sha256 }, by fetch and compares the SHA-256; faults as in fetch-base.ts, one line each, code 1, and nothing is written:
// "<file>: checksum differs", "<file>: status <number>". It reads these tar archives itself, in their order; a file of a later one replaces that of an earlier one. A tar is blocks of 512 bytes: a head (name at bytes 0 to 99, size in octal
// digits at 124 to 135, kind at 156: "0" is a file), then the content, filled up to whole blocks; a head of zeros ends it. Names start with "./" or not. For each exercise of content/base/exercises.json it takes <id>.mp4 and <id>.webp, never the .dark ones.
// One of the two is not there: missing. ffprobe -v error -select_streams v:0 -show_entries stream=codec_name -of csv=p=0 <file> ends with another code than 0 or prints nothing for the mp4, or the webp is empty: broken. The others go to
// client/public/clips/; a file of a missing or broken clip that lies there goes away. content/clips.json gets { <id>: true or false } for every exercise, in the order of the base. Lines: "<n> clips", then "missing: <id>, <id>" and "broken: <id>",
// each only if there are any. Then it starts build.ts, the one beside it, in the same folder, shows its lines, and ends with its code. What is unpacked for ffprobe lies in a folder outside the repository, which goes away at the end.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from '../../shared/check.mjs';
import { inFolder, ours, sha } from '../../shared/content.mjs';

export const PROVES = ['scripts/content/fetch-clips.ts'];
/** A tar of { name: text }. */
function tar(files) {
  const folder = mkdtempSync(join(tmpdir(), 'tar-'));
  try {
    for (const [name, text] of Object.entries(files)) writeFileSync(join(folder, name), text);
    return spawnSync('tar', ['-cf', '-', '.'], { cwd: folder, maxBuffer: 1e8 }).stdout;
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}
// This ffprobe looks at the text of the file: "h264..." can be played, "sound" has no picture, and an empty file is a fault.
const PROBE = '[ "$1 $2 $3 $4 $5 $6 $7 $8" = "-v error -select_streams v:0 -show_entries stream=codec_name -of csv=p=0" ] || exit 9\n[ -s "$9" ] || exit 1\ngrep -q h264 "$9" && echo h264\nexit 0';
const exercise = (id) => ({ id, name: id, family: null, modality: 'strength', mechanic: null, force: null, equipment: 'cable', primaryMuscles: ['lats'], secondaryMuscles: [], measurementType: 'reps', laterality: 'bilateral', instructions: ['Do it.'] });
const pair = (id, film = `h264 ${id}`, still = `still ${id}`) => ({ [`${id}.mp4`]: film, [`${id}.webp`]: still, [`${id}.dark.mp4`]: 'h264 dark', [`${id}.dark.webp`]: 'dark' });

/** The script with these exercises and these archives. */
function run(ids, archives, look, { before = {}, sum = sha } = {}) {
  const tars = archives.map(tar);
  const at = (i) => `https://example.com/clips-${i + 1}/clips.tar`;
  const files = { 'content/base/exercises.json': ids.map(exercise), 'content/base/grading.json': [], 'content/base/names-pl.json': [], 'content/sources.json': ours('content/sources.json').map((s) => ({ ...s, files: s.id === 'peak-health-clips' ? tars.map((t, i) => ({ file: `clips-${i + 1}.tar`, address: at(i), sha256: sum(t) })) : [] })), ...before };
  inFolder({ copies: ['content/muscles.json', 'content/base/figure.json'], files }, (place) => look(place.start('scripts/content/fetch-clips.ts', Object.fromEntries(tars.map((t, i) => [at(i), t])), { ffprobe: PROBE }), place));
}

test('S-CONT-007-1 node scripts/content/fetch-clips.ts: 1169 clips; "missing: prying-goblet-squat"', () => {
  const ids = ours('content/base/exercises.json').map((e) => e.id);
  const last = 'prying-goblet-squat';
  run(ids, [Object.assign({ 'LICENSE.md': 'x' }, ...ids.filter((id) => id !== last).map((id) => pair(id))), pair('plank', 'h264 new')], ({ lines, code }, place) => {
    expect([lines.slice(0, 2), lines.at(-1).slice(0, 16), code]).toEqual([['1169 clips', `missing: ${last}`], '1170 exercises, ', 0]);
    const there = readdirSync(join(place.folder, 'client/public/clips'));
    expect([there.length, there.filter((f) => f.includes('dark') || f.endsWith('.md'))]).toEqual([2338, []]);
    expect(readFileSync(join(place.folder, 'client/public/clips/plank.mp4'), 'utf8')).toBe('h264 new');
    expect(Object.entries(place.json('content/clips.json')).filter(([, clip]) => !clip)).toEqual([[last, false]]);
  });
}, 300_000);

test('S-CONT-007-2 a file of 0 bytes for "plank": "broken: plank", clip false', () => {
  const old = { 'client/public/clips/plank.mp4': 'h264 old', 'client/public/clips/plank.webp': 'old' };
  run(['dip', 'plank', 'row', 'curl', 'fly'], [{ ...pair('dip'), ...pair('plank', ''), ...pair('row', 'sound'), ...pair('curl', 'h264', ''), 'fly.mp4': 'h264' }], ({ lines, code }, place) => {
    expect([lines.slice(0, 3), code]).toEqual([['1 clips', 'missing: fly', 'broken: plank, row, curl'], 0]);
    expect(readdirSync(join(place.folder, 'client/public/clips')).sort()).toEqual(['dip.mp4', 'dip.webp']);
    expect(place.json('content/clips.json')).toEqual({ dip: true, plank: false, row: false, curl: false, fly: false });
    expect(place.json('client/public/catalog/exercises.json').map((e) => e.clip)).toEqual([true, false, false, false, false]);
  }, { before: old });
});

test('S-CONT-007-2 another checksum stops it', () => run(['dip'], [pair('dip')], ({ lines, code }, place) => {
  expect([lines, code, place.has('content/clips.json'), place.has('client/public/clips')]).toEqual([['clips-1.tar: checksum differs'], 1, false, false]);
}, { sum: () => 'other' }));
