// CONT-002: scripts/content/fetch-base.ts works in the folder it is started in. It gets the `files` of each source in content/sources.json but peak-health-clips, each { file, address, sha256 }, by fetch, and compares the SHA-256 of what came. Faults, one line each, code 1, and nothing is
// written: "<file>: checksum differs", "<file>: status <number>". Else it writes to content/base/: exercises.json, byte for byte as it came. figure.json, { front, back }: the objects in front.ts and back.ts. grading.json: the list in exercise-rows.ts.
// These three are TypeScript of others and are never run or imported, only read as text: the value stands between the first "= " and the last ";". It becomes JSON when names without quotes get them and a comma before ] or } goes; texts stay as they are.
// names-pl.json: a list with, for each entry of movekit.json that movekit-pl.json names, { id: slug, name: { en, pl }, aliases: { en: [], pl: [] } }, in the order of movekit.json; nothing else of MoveKit is kept.
// Last line: "<n> exercises, <n> gradings, <n> Polish names", code 0.
import { expect, test } from '../../shared/check.mjs';
import { inFolder, ours, sha } from '../../shared/content.mjs';

export const PROVES = ['scripts/content/fetch-base.ts'];
const view = (name, d) => `import type { BodyMap } from "./core.js";\n\n/** Artwork: see ARTWORK.md. */\nexport const ${name}: BodyMap = {\n  view: "${name}", layer: "muscles", width: 400.3, height: 1000,\n  outline: "M1 2c.5 0, .8 .4 1.3 .4z",\n  regions: [\n    { id: "soleus", d: "${d}" },\n    { id: "head", d: "M3 3z" },\n  ],\n};\n`;
const kit = { slug: 'plank', name: 'Front Plank', aliases: ['Plank'], url: 'https://movekit.com/x', poster: 'https://movekit.com/x.webp' };
const CAME = {
  'exercises.json': `${JSON.stringify(Array.from({ length: 1170 }, (_, i) => ({ id: `e${i}`, name: `Exercise ${i}`, instructions: ['Łap.'] })), null, 1)}\n`,
  'front.ts': view('front', 'M1 1z'),
  'back.ts': view('back', 'M2 2z'),
  'exercise-rows.ts': 'import type { ExerciseRow } from "./exercise-list.js";\n\nexport const rows: readonly ExerciseRow[] = [\n["Ab_Roller","Ab Roller, {on: knees,}","strength",null,"abs deltoids:0.6"],\n["Plank","Plank","strength","body only","abs"]\n];\n',
  'movekit.json': JSON.stringify({ count: 2, exercises: [{ ...kit, slug: 'only-english' }, kit] }),
  'movekit-pl.json': JSON.stringify({ license: 'CC BY 4.0', exercises: { plank: { name: 'Deska', aliases: ['Podpór'], description: 'Opis.' } } }),
};
const at = (file) => `https://example.com/${file}`;
const list = () => [{ id: 'peak-health-clips', files: [{ file: 'clips-1.tar', address: at('clips'), sha256: '' }] }, { id: 'all', files: Object.entries(CAME).map(([file, text]) => ({ file, address: at(file), sha256: sha(text) })) }];
const answers = (change = {}) => Object.fromEntries(Object.entries({ ...CAME, ...change }).filter(([, text]) => text !== null).map(([file, text]) => [at(file), text]));
const run = (change, look) => inFolder({ files: { 'content/sources.json': list() } }, (place) => look(place.start('scripts/content/fetch-base.ts', answers(change)), place));

test('S-CONT-002-1 node scripts/content/fetch-base.ts: content/base/exercises.json with 1170 entries', () => run({}, ({ lines, code }, place) => {
  expect([lines.at(-1), code]).toEqual(['1170 exercises, 2 gradings, 1 Polish names', 0]);
  expect(place.text('content/base/exercises.json')).toBe(CAME['exercises.json']);
  const regions = (d) => [{ id: 'soleus', d }, { id: 'head', d: 'M3 3z' }];
  const half = { layer: 'muscles', width: 400.3, height: 1000, outline: 'M1 2c.5 0, .8 .4 1.3 .4z' };
  expect(place.json('content/base/figure.json')).toEqual({ front: { view: 'front', ...half, regions: regions('M1 1z') }, back: { view: 'back', ...half, regions: regions('M2 2z') } });
  expect(place.json('content/base/grading.json')).toEqual([['Ab_Roller', 'Ab Roller, {on: knees,}', 'strength', null, 'abs deltoids:0.6'], ['Plank', 'Plank', 'strength', 'body only', 'abs']]);
}));

test('S-CONT-002-1 the real list has these files, at the version it names', () => {
  const real = ours('content/sources.json').filter((s) => s.id !== 'peak-health-clips');
  expect(real.flatMap((s) => s.files.map((f) => f.file))).toEqual(Object.keys(CAME));
  for (const { version, files } of real.slice(1)) for (const { address } of files) expect(address).toContain(`/${version}/`);
});

test('S-CONT-002-2 content/base/names-pl.json: each entry has only id, names and other names in en and pl', () => run({}, (_, place) => {
  expect(place.json('content/base/names-pl.json')).toEqual([{ id: 'plank', name: { en: 'Front Plank', pl: 'Deska' }, aliases: { en: ['Plank'], pl: ['Podpór'] } }]);
}));

test('S-CONT-002-3 another checksum: "exercises.json: checksum differs", code 1', () => {
  run({ 'exercises.json': '[]' }, ({ lines, code }, place) => {
    expect([lines, code, place.has('content/base')]).toEqual([['exercises.json: checksum differs'], 1, false]);
  });
  run({ 'back.ts': view('back', 'M2 3z'), 'movekit.json': null }, ({ lines, code }, place) => {
    expect([lines, code, place.has('content/base')]).toEqual([['back.ts: checksum differs', 'movekit.json: status 404'], 1, false]);
  });
});
