// ATLAS-016: an own exercise. No props. route.id is the one to change, none is a new one with route.with.name as its name. Text field "Name", MusclePicker, a check box for each equipment of the catalogue but "body only" and
// "none", radio buttons "Both sides" (chosen at the start), "One side", and "Reps" (at the start, measure "weight_reps"), "Seconds" (measure "weighted_time"); buttons "Save", "Back". The name is stored without spaces around it.
// Missing: "Give it a name", "Choose at least one muscle", both when both; nothing is stored. The id is "own-" and crypto.randomUUID(). After saving: back(). "Remove" stands only at an existing one and asks once,
// "Yes, remove it": archivedAt is set, set records stay, then back(). A failed save keeps everything and shows "Could not be saved on this phone. Try again."
// Polish: "Nazwa", "Obie strony", "Jedna strona", "Powtórzenia", "Sekundy", "Zapisz", "Wstecz", "Podaj nazwę", "Wybierz co najmniej jeden mięsień", "Usuń", "Tak, usuń". Names of equipment: names.equipment of "../core/names.json", a Record to { en, pl }.
import { expect, test } from '../../shared/check.mjs';
import { setsOn } from '../../shared/rows.mjs';
import { routeOf, showRoute, stored } from '../../shared/screen.mjs';

export const PROVES = ['client/src/atlas/OwnExerciseScreen.tsx'];
const show = (page, more = {}, options = {}) => showRoute(page, 'OwnExerciseScreen', '/src/atlas/OwnExerciseScreen.tsx', { route: { screen: 'own-exercise', ...more }, ...options });
const button = (page, name) => page.getByRole('button', { name, exact: true });
const RING = { id: 'own-1', name: 'Ring row', muscles: [{ id: 'latissimus-dorsi', share: 1 }], equipment: ['dumbbell'], laterality: 'unilateral', measure: 'weighted_time', archivedAt: null };

test('S-ATLAS-016-1 name "Ring row", no muscle: "Choose at least one muscle", nothing stored', async ({ page }) => {
  await show(page, { with: { name: 'Ring row' } });
  await expect(page.getByRole('textbox', { name: 'Name' })).toHaveValue('Ring row');
  await button(page, 'Save').click();
  await expect(page.getByText('Choose at least one muscle')).toBeVisible();
  await expect(page.getByText('Give it a name')).toHaveCount(0);
  expect(await stored(page, 'ownExercises')).toEqual([]);
  await button(page, 'Biceps').click();
  await page.getByRole('textbox', { name: 'Name' }).fill('  ');
  await button(page, 'Save').click();
  await expect(page.getByText('Give it a name')).toBeVisible();
  await page.getByRole('textbox', { name: 'Name' }).fill(' Ring row ');
  await button(page, 'Save').click();
  await expect.poll(async () => (await routeOf(page)).screen).toBe('today');
  const [own] = await stored(page, 'ownExercises');
  expect(own).toEqual({ id: own.id, name: 'Ring row', muscles: [{ id: 'biceps-brachii', share: 1 }], equipment: [], laterality: 'bilateral', measure: 'weight_reps', archivedAt: null });
  expect(own.id).toMatch(/^own-.{8,}/);
});

test('S-ATLAS-016-1 an existing one is changed', async ({ page }) => {
  await show(page, { id: 'own-1' }, { rows: { put: { ownExercises: [RING] } } });
  for (const [role, name] of [['radio', 'One side'], ['radio', 'Seconds'], ['checkbox', 'Dumbbell']]) await expect(page.getByRole(role, { name, exact: true })).toBeChecked();
  await page.getByRole('radio', { name: 'Both sides' }).check();
  await page.getByRole('radio', { name: 'Reps' }).check();
  await page.getByRole('checkbox', { name: 'Barbell' }).check();
  await page.getByRole('checkbox', { name: 'Dumbbell' }).uncheck();
  await button(page, 'Save').click();
  await expect.poll(() => stored(page, 'ownExercises')).toEqual([{ ...RING, equipment: ['barbell'], laterality: 'bilateral', measure: 'weight_reps' }]);
});

test('S-ATLAS-016-2 remove "Ring row": archivedAt is set, history shows "Ring row"', async ({ page }) => {
  const setRecords = setsOn(2, '2026-12-20', 'own-1', { name: 'Ring row' });
  await show(page, { id: 'own-1' }, { rows: { put: { ownExercises: [RING], setRecords } } });
  await button(page, 'Remove').click();
  expect((await stored(page, 'ownExercises'))[0].archivedAt).toBe(null);
  await button(page, 'Yes, remove it').click();
  await expect.poll(async () => (await stored(page, 'ownExercises'))[0].archivedAt).toMatch(/^2026-12-29T/);
  expect(await stored(page, 'setRecords')).toEqual(setRecords);
  await expect.poll(async () => (await routeOf(page)).screen).toBe('today');
});

test('S-ATLAS-016-1 a save that fails, and Polish', async ({ page }) => {
  await show(page, {}, { language: 'pl' });
  await expect(button(page, 'Usuń')).toHaveCount(0);
  await button(page, 'Zapisz').click();
  for (const text of ['Podaj nazwę', 'Wybierz co najmniej jeden mięsień']) await expect(page.getByText(text)).toBeVisible();
  await show(page, { id: 'own-1' }, { rows: { put: { ownExercises: [RING] } } });
  await page.evaluate(() => { IDBObjectStore.prototype.put = () => { throw new DOMException('full', 'QuotaExceededError'); }; });
  await page.getByRole('textbox', { name: 'Name' }).fill('Rings');
  await button(page, 'Save').click();
  await expect(page.getByText('Could not be saved on this phone. Try again.')).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Name' })).toHaveValue('Rings');
});
