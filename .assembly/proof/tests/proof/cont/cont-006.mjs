// CONT-006: scripts/content/build.ts works in the folder it is started in. It writes client/public/catalog/exercises.json, muscles.json ({ muscles, groups }) and figure.json, as in catalog-types.ts, each JSON.stringify(value) and a line end, from:
// content/base/exercises.json, in its order. aliases.en = its aliases, or none; measure = measurementType; checked false; family, modality, force, mechanic, equipment, laterality as they are.
// content/base/grading.json, rows [id, name, , , grades]: the row whose id is source.id of the exercise; without one, match() with an empty list of pairs. Its grades, primaryMuscles and secondaryMuscles go to sharesOf.
// content/base/names-pl.json: match() on { id, name: name.en, aliases: aliases.en }, with its own pairs, gives name.pl and aliases.pl. If several exercises find one entry, only the one whose fold(name) equals its English name keeps it; none or two: nobody.
// May be missing: content/clips.json, { id: true or false }: clip. content/texts/*.json, by file name, those with `exercises`: { source, exercises: { id: { why, name, instructions, mainLift } } }, every part may be missing;
// name and instructions are Polish and beat the others. An id not in the base: "<file>: <id> is not in the base". `sources`, in this order, where used: open-exercise-db, humanome-grading, movekit-names, peak-health-clips, that of the text.
// Figure: width, height and outline stay; regions are our muscles in their order, `d` the shapes of the muscle in the order of the view, joined; a muscle with `area` gets that in its view. 
// Before anything is written: each source used, and humanome-drawings, stands in content/sources.json, else "<id> is not in content/sources.json"; checkCatalog finds no fault, else its words. Faults: code 1.
// Last line: "<n> exercises, <n> sentences, <n> Polish names, <n> main lifts", code 0; sentence: `why`.
import { expect, test } from '../../shared/check.mjs';
import { inFolder } from '../../shared/content.mjs';

export const PROVES = ['scripts/content/build.ts'];
const SCRIPT = 'scripts/content/build.ts';
const OUT = ['exercises', 'muscles', 'figure'].map((n) => `client/public/catalog/${n}.json`);
const base = (id, name, more = {}) => ({ id, name, family: 'f', variantGroup: null, modality: 'strength', level: 'beginner', mechanic: null, force: 'pull', equipment: 'cable', primaryMuscles: ['lats'], secondaryMuscles: ['biceps'], measurementType: 'weight_reps', laterality: 'bilateral', instructions: ['Pull.'], images: ['x.jpg'], ...more });
const pl = (id, en, name, ...aliases) => ({ id, name: { en, pl: name }, aliases: { en: aliases, pl: [`${name} 2`] } });
const small = (more = {}) => ({ copies: ['content/sources.json', 'content/muscles.json', 'content/base/figure.json'], files: {
  'content/base/exercises.json': [base('row', 'Cable Row', { source: { name: 'free-exercise-db', id: 'Row_1' }, aliases: ['pull row'] }), base('low-row', 'Low Row', { aliases: ['Seated Row'] }), base('high-row', 'High Row', { aliases: ['Seated Row'] })],
  'content/base/grading.json': [['Row_1', 'Another name', 'strength', 'cable', 'latissimus-dorsi rhomboids:0.6'], ['Row_2', 'cable row', 'strength', 'cable', 'abs']],
  'content/base/names-pl.json': [pl('a', 'Row on a cable', 'Wiosłowanie', 'Pull row'), pl('b', 'Seated row', 'Siedząc')], ...more,
} });
const make = (more, look) => inFolder(small(more), (place) => look(place.start(SCRIPT), place));

test('S-CONT-006-1 node scripts/content/build.ts: exercises.json with 1170 entries, muscles.json with 35, figure.json with front and back', () => inFolder({ copies: ['content'] }, (place) => {
  const { lines, code } = place.start(SCRIPT);
  expect([lines.at(-1).slice(0, 16), code]).toEqual(['1170 exercises, ', 0]);
  const [all, { muscles, groups }, figure] = OUT.map(place.json);
  expect([all.length, muscles.length, groups.length, Object.keys(figure)]).toEqual([1170, 35, 16, ['front', 'back']]);
  const squat = all.find((e) => e.id === 'barbell-squat');
  expect(squat).toMatchObject({ name: { en: 'Barbell Squat', pl: 'Przysiad ze sztangą na plecach' }, measure: 'weight_reps', fine: true });
  expect(squat.muscles).toContainEqual({ id: 'adductors', share: 0.5 });
  expect(Object.keys(muscles[0]).sort()).toEqual(['groupId', 'hidden', 'id', 'name']);
  const back = Object.fromEntries(figure.back.regions.map((r) => [r.id, r.d]));
  const [source, list] = [place.json('content/base/figure.json').back, place.json('content/muscles.json').muscles];
  expect(back.gastrocnemius).toBe(source.regions.filter((r) => /^calf-/.test(r.id)).map((r) => r.d).join(''));
  expect([back.rhomboids, back.head]).toEqual([list.find((m) => m.id === 'rhomboids').area.d, undefined]);
  expect(figure.back.outline).toBe(source.outline);
}));

test('S-CONT-006-1 each part comes from its source, and the entry names it', () => make({ 'content/clips.json': { row: true, 'low-row': false }, 'content/texts/groups.json': { 'high-row': 1 }, 'content/texts/01.json': { source: 'movekit-names', exercises: { 'high-row': { why: { en: 'Because.', pl: 'Bo.' }, name: 'Górne', instructions: ['Ciągnij.'] } } } }, ({ lines, code }, place) => {
  expect([lines.at(-1), code]).toEqual(['3 exercises, 1 sentences, 2 Polish names, 0 main lifts', 0]);
  const [row, low, high] = place.json(OUT[0]);
  expect(row).toEqual({ id: 'row', name: { en: 'Cable Row', pl: 'Wiosłowanie' }, aliases: { en: ['pull row'], pl: ['Wiosłowanie 2'] }, family: 'f', modality: 'strength', force: 'pull', mechanic: null, equipment: 'cable', laterality: 'bilateral', measure: 'weight_reps',
    sources: ['open-exercise-db', 'humanome-grading', 'movekit-names', 'peak-health-clips'], muscles: [{ id: 'latissimus-dorsi', share: 1 }, { id: 'rhomboids', share: 0.5 }], fine: true, instructions: { en: ['Pull.'] }, clip: true, checked: false });
  expect([low.name, low.fine, low.sources, low.clip]).toEqual([{ en: 'Low Row' }, false, ['open-exercise-db'], false]);
  expect([high.name.pl, high.why.pl, high.instructions.pl, high.sources]).toEqual(['Górne', 'Bo.', ['Ciągnij.'], ['open-exercise-db', 'movekit-names']]);
}));

test('S-CONT-006-2 source "unknown": "unknown is not in content/sources.json", code 1', () => {
  const text = (source, id) => ({ 'content/texts/01.json': { source, exercises: { [id]: { name: 'X' } } } });
  for (const [more, words] of [[text('unknown', 'row'), 'unknown is not in content/sources.json'], [text('movekit-names', 'gone'), '01.json: gone is not in the base'], [{ 'content/base/exercises.json': [base('row', 'Row', { force: 'throw' })] }, 'exercises 0 force']]) {
    make(more, ({ lines, code }, place) => expect([lines, code, place.has(OUT[0])]).toEqual([[words], 1, false]));
  }
});

test('S-CONT-006-3 same input: no difference', () => make({}, (_, place) => {
  const first = OUT.map(place.text);
  place.start(SCRIPT);
  expect(OUT.map(place.text)).toEqual(first);
  expect(first[1]).toBe(`${JSON.stringify(place.json(OUT[1]))}\n`);
}));
