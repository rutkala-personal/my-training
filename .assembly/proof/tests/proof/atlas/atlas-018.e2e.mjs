// ATLAS-018: EditMuscles on the exercise page. Names stand in the agreed names of ExerciseScreen.tsx. "Change muscles" ("Zmień mięśnie") opens MusclePicker with the present muscles, and "Save" and "Cancel" ("Zapisz", "Anuluj").
// Saving stores the list in exerciseEdits.muscles and keeps checkedAt; without a muscle: "Choose at least one muscle" ("Wybierz co najmniej jeden mięsień"). While exercise.changed is true: "Changed by you" ("Zmienione przez Ciebie") and
// "Set back" ("Przywróć"), which puts muscles to null and keeps checkedAt. An own exercise has instead "Change exercise" ("Zmień ćwiczenie"), which opens { screen: "own-exercise", id, from: "exercise" }.
// A failed save keeps the picker open and shows "Could not be saved on this phone. Try again."
import { expect, test } from '../../shared/check.mjs';
import { exercise, exercises } from '../../shared/catalog.mjs';
import { setsOn } from '../../shared/rows.mjs';
import { routeOf, showRoute, stored } from '../../shared/screen.mjs';

export const PROVES = ['client/src/atlas/EditMuscles.tsx', 'client/src/atlas/ExerciseScreen.tsx'];
const ROW = exercise('bent-over-barbell-row', 'Bent Over Barbell Row', 'barbell', { 'latissimus-dorsi': 1, 'biceps-brachii': 0.5 });
const show = (page, id, options) => showRoute(page, 'ExerciseScreen', '/src/atlas/ExerciseScreen.tsx', { route: { screen: 'exercise', id }, change: { exercises: [...exercises, ROW] }, ...options });
const button = (page, name) => page.getByRole('button', { name, exact: true });
const row = (page, text) => expect(page.getByRole('listitem').filter({ hasText: text }).first()).toBeVisible();
/** The load of the biceps by all stored sets, as the week and the muscle page count it. */
const load = (page) => page.evaluate(async (entry) => {
  const [{ loadOf }, { hardSets }, { resolve }] = await Promise.all(['/src/body/load.ts', '/src/core/hard-sets.ts', '/src/core/exercise.ts'].map((f) => import(f)));
  const data = { ...window.store.data, exerciseEdits: await window.store.db.getAll('exerciseEdits') };
  return loadOf(hardSets(data.setRecords), (id) => resolve(id, { byId: new Map([[entry.id, entry]]) }, data).muscles.map((m) => ({ ...m, groupId: m.id }))).muscles['biceps-brachii'];
}, ROW);

test('S-ATLAS-018-1 3 hard sets of bent-over-barbell-row: load of biceps goes from 1.5 to 3', async ({ page }) => {
  const at = '2026-12-20T10:00:00.000Z';
  await show(page, ROW.id, { rows: { put: { setRecords: setsOn(3, '2026-12-22', ROW.id), exerciseEdits: [{ exerciseId: ROW.id, muscles: null, checkedAt: at }] } } });
  await row(page, 'Biceps · Secondary');
  expect(await load(page)).toBe(1.5);
  await button(page, 'Change muscles').click();
  for (let n = 0; n < 3; n += 1) await button(page, 'Biceps').click();
  await button(page, 'Save').click();
  await expect(page.getByText('Changed by you')).toBeVisible();
  await expect(button(page, 'Save')).toHaveCount(0);
  await row(page, 'Biceps · Primary');
  expect(await load(page)).toBe(3);
  expect((await stored(page, 'exerciseEdits'))[0].checkedAt).toBe(at);
});

test('S-ATLAS-018-2 tap "Set back": "Secondary" beside biceps, no "Changed by you"', async ({ page }) => {
  await show(page, ROW.id, { rows: { put: { exerciseEdits: [{ exerciseId: ROW.id, muscles: [{ id: 'neck', share: 1 }], checkedAt: null }] } } });
  await row(page, 'Neck · Primary');
  await button(page, 'Set back').click();
  await row(page, 'Biceps · Secondary');
  await expect(page.getByText('Changed by you')).toHaveCount(0);
  await expect(button(page, 'Set back')).toHaveCount(0);
});

test('S-ATLAS-018-1 cancel, no muscle, a save that fails, an own exercise', async ({ page }) => {
  const own = { id: 'own-1', name: 'Ring row', muscles: [{ id: 'neck', share: 1 }], equipment: [], laterality: 'bilateral', measure: 'reps', archivedAt: null };
  await show(page, 'prying-goblet-squat', { rows: { put: { ownExercises: [own] } } });
  await button(page, 'Change muscles').click();
  await button(page, 'Biceps').click();
  await button(page, 'Cancel').click();
  expect(await stored(page, 'exerciseEdits')).toEqual([]);
  await button(page, 'Change muscles').click();
  for (let n = 0; n < 3; n += 1) await button(page, 'Adductors').click();
  await button(page, 'Save').click();
  await expect(page.getByText('Choose at least one muscle')).toBeVisible();
  await button(page, 'Neck').click();
  await page.evaluate(() => { const put = IDBObjectStore.prototype.put; IDBObjectStore.prototype.put = () => { IDBObjectStore.prototype.put = put; throw new DOMException('full', 'QuotaExceededError'); }; });
  await button(page, 'Save').click();
  await expect(page.getByText('Could not be saved on this phone. Try again.')).toBeVisible();
  await button(page, 'Save').click();
  await expect(page.getByText('Changed by you')).toBeVisible();
  await page.evaluate(() => window.nav.open({ screen: 'exercise', id: 'own-1' }));
  await button(page, 'Change exercise').click();
  expect(await routeOf(page)).toEqual({ screen: 'own-exercise', id: 'own-1', from: 'exercise' });
});
