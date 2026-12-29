// ATLAS-002: narrowing the atlas. narrow(exercises, filter) takes ResolvedExercise[] (agreed names of client/src/core/exercise.ts) and the exported type Filter:
// { muscle?, family?, modality?, laterality?: text or null; inMyPlan?: ids of the exercises in the plans, or null; notChecked?: boolean; place?: Place or null }.
// A part that is missing, null or false narrows nothing. muscle: the exercise names it, whatever its share. An own exercise has no family and no modality. Retired ones are out. The order stays.
// chips(filter, names, language) lists the active parts in the order above as { part, label, without }: without is the filter with that part taken off. names is { muscle(id), family(id), modality(id) }, each a text.
// Labels: muscle, family and modality from names; laterality "One side" or "Both sides", "Jedna strona" or "Obie strony"; "In my plan", "W moim planie"; "Not checked", "Niesprawdzone"; the name of the place.
import { expect, test } from '../../shared/check.mjs';

export const PROVES = ['client/src/atlas/filters.ts'];
const load = () => import('../../../client/src/atlas/filters.ts');
const one = (id, equipment, laterality, muscles, more = {}) => ({
  id, name: { en: id }, muscles: Object.entries(muscles).map(([id, share]) => ({ id, share })), equipment: [equipment], laterality, measure: 'weight_reps',
  own: false, changed: false, retired: false, checked: true, entry: { family: more.family ?? null, modality: 'strength' }, ...more,
});
const LAT = 'latissimus-dorsi';
const LIST = [
  one('dumbbell-curl', 'dumbbell', 'bilateral', { 'biceps-brachii': 1 }), one('push-up', 'body only', 'bilateral', { 'mid-chest': 1 }, { family: 'horizontal-push', checked: false }), one('lat-pulldown', 'cable', 'bilateral', { [LAT]: 1 }),
  one('one-arm-dumbbell-row', 'dumbbell', 'unilateral', { [LAT]: 1, 'biceps-brachii': 0.5 }), one('pull-up', 'body only', 'bilateral', { [LAT]: 1 }), one('old-row', 'dumbbell', 'unilateral', { [LAT]: 1 }, { retired: true }), one('own-1', 'dumbbell', 'unilateral', { [LAT]: 0 }, { own: true, entry: null, checked: false }),
];
const home = { id: 'h', name: 'Home', equipment: ['dumbbell'] };
const ids = async (filter) => (await load()).narrow(LIST, filter).map((e) => e.id);

test('S-ATLAS-002-1 place with [dumbbell]: dumbbell curl and push-up are in, lat pulldown is out', async () => {
  expect(await ids({ place: home })).toEqual(['dumbbell-curl', 'push-up', 'one-arm-dumbbell-row', 'pull-up', 'own-1']);
  expect(await ids({})).toEqual(['dumbbell-curl', 'push-up', 'lat-pulldown', 'one-arm-dumbbell-row', 'pull-up', 'own-1']);
  expect(await ids({ place: null, muscle: null, inMyPlan: null, notChecked: false })).toEqual(await ids({}));
});

test('S-ATLAS-002-2 muscle latissimus-dorsi, laterality unilateral: one-arm dumbbell row is in, pull-up is out', async () => {
  expect(await ids({ muscle: LAT, laterality: 'unilateral' })).toEqual(['one-arm-dumbbell-row', 'own-1']);
  expect(await ids({ muscle: 'biceps-brachii', place: home, inMyPlan: ['one-arm-dumbbell-row', 'push-up'] })).toEqual(['one-arm-dumbbell-row']);
  expect([await ids({ family: 'horizontal-push' }), await ids({ modality: 'strength', notChecked: true }), await ids({ inMyPlan: [] })]).toEqual([['push-up'], ['push-up'], []]);
});

test('S-ATLAS-002-2 the active parts and how to take each off', async () => {
  const { chips } = await load();
  const names = { muscle: (id) => `muscle ${id}`, family: (id) => `family ${id}`, modality: (id) => `kind ${id}` };
  const filter = { place: home, notChecked: true, inMyPlan: ['a'], laterality: 'unilateral', modality: 'strength', family: 'squat', muscle: LAT };
  const all = chips(filter, names, 'en');
  expect(all.map((c) => c.label)).toEqual([`muscle ${LAT}`, 'family squat', 'kind strength', 'One side', 'In my plan', 'Not checked', 'Home']);
  expect(all.map((c) => c.part)).toEqual(['muscle', 'family', 'modality', 'laterality', 'inMyPlan', 'notChecked', 'place']);
  for (const { part, without } of all) expect(chips(without, names, 'en').map((c) => c.part), part).toEqual(all.map((c) => c.part).filter((p) => p !== part));
  expect(chips({ laterality: 'bilateral', inMyPlan: ['a'], notChecked: true }, names, 'pl').map((c) => c.label)).toEqual(['Obie strony', 'W moim planie', 'Niesprawdzone']);
  expect(chips({ notChecked: false, place: null }, names, 'en')).toEqual([]);
});
