// CORE-036: an exercise as the user sees it. All names and types stand in the agreed names of the file. An edit whose muscles are null only
// says that the user checked the exercise: changed stays false. An own exercise is never changed. fitsPlace needs every piece of equipment.
import { expect, test } from '../../shared/check.mjs';

export const PROVES = ['client/src/core/exercise.ts'];
const load = () => import('../../../client/src/core/exercise.ts');
const row = {
  id: 'bent-over-barbell-row', name: { en: 'Bent Over Barbell Row', pl: 'Wiosłowanie sztangą' }, aliases: { en: [], pl: [] }, family: 'row', modality: 'strength', force: 'pull', mechanic: 'compound', equipment: 'barbell', laterality: 'bilateral',
  measure: 'weight_reps', sources: ['open-exercise-db'], muscles: [{ id: 'latissimus-dorsi', share: 1 }, { id: 'biceps-brachii', share: 0.5 }], fine: true, instructions: { en: ['Row.'] }, clip: true, checked: false,
};
const old = { ...row, id: 'old-row', retired: true, checked: true };
const catalog = { byId: new Map([[row.id, row], [old.id, old]]) };
const own = { id: 'own-7f3', name: 'Garage press', muscles: [{ id: 'mid-chest', share: 1 }], equipment: ['dumbbell', 'bench'], laterality: 'unilateral', measure: 'weight_reps', archivedAt: null };
const data = (more = {}) => ({ ownExercises: [own], exerciseEdits: [], ...more });
const edit = (more) => data({ exerciseEdits: [{ exerciseId: row.id, muscles: null, checkedAt: null, ...more }] });

test('S-CORE-036-1 edit of "bent-over-barbell-row": biceps-brachii 1: shares has biceps-brachii 1, changed true', async () => {
  const { resolve, shares } = await load();
  const found = resolve(row.id, catalog, edit({ muscles: [{ id: 'biceps-brachii', share: 1 }] }));
  expect(shares(found)).toEqual({ 'biceps-brachii': 1 });
  expect([found.changed, found.own, found.entry]).toEqual([true, false, row]);
  expect(shares(resolve(row.id, catalog, data()))).toEqual({ 'latissimus-dorsi': 1, 'biceps-brachii': 0.5 });
});

test('S-CORE-036-1 the exercise of the catalogue, checked, retired and own ones', async () => {
  const { resolve } = await load();
  expect(resolve(row.id, catalog, data())).toEqual({ id: row.id, name: row.name, muscles: row.muscles, equipment: ['barbell'], laterality: 'bilateral', measure: 'weight_reps', own: false, changed: false, retired: false, checked: false, entry: row });
  expect(resolve(row.id, catalog, edit({ checkedAt: '2026-12-29T08:00:00.000Z' }))).toMatchObject({ changed: false, checked: true, muscles: row.muscles });
  expect(resolve(old.id, catalog, data())).toMatchObject({ retired: true, checked: true });
  expect(resolve(own.id, catalog, data())).toEqual({ id: own.id, name: { en: 'Garage press', pl: 'Garage press' }, muscles: own.muscles, equipment: own.equipment, laterality: 'unilateral', measure: 'weight_reps', own: true, changed: false, retired: false, checked: false, entry: null });
  expect(resolve(own.id, catalog, data({ ownExercises: [{ ...own, archivedAt: '2026-12-29T08:00:00.000Z' }] })).retired).toBe(true);
});

test('S-CORE-036-2 resolve("nothing"): null', async () => {
  const { resolve } = await load();
  expect(resolve('nothing', catalog, data())).toBe(null);
  expect(resolve('own-gone', catalog, data())).toBe(null);
});

test('S-CORE-036-2 what can be done in a place', async () => {
  const { fitsPlace } = await load();
  const at = (equipment, place) => fitsPlace({ equipment }, place && { id: 'h', name: 'Room', equipment: place });
  expect([at(['barbell'], null), at(['barbell'], ['barbell']), at(['barbell'], ['dumbbell']), at(['none'], []), at(['body only'], []), at(['dumbbell', 'bench'], ['dumbbell']), at(['dumbbell', 'bench'], ['bench', 'dumbbell']), at([], [])])
    .toEqual([true, true, false, true, true, false, true, true]);
});
