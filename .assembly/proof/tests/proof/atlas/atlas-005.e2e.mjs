// ATLAS-005: places. No props; heading "Places" ("Miejsca"), "Back" ("Wstecz") calls back(). A group of radio buttons chooses the place (settings.placeId): one for each place by its name, and "Everywhere" ("Wszędzie") for null.
// Beside each place "Edit <name>" and "Remove <name>" ("Zmień <name>", "Usuń <name>"); the second asks once: "Yes, remove <name>" ("Tak, usuń <name>"), "Keep it" ("Zostaw"). "Add a place" ("Dodaj miejsce") opens the form:
// text field "Name" ("Nazwa"), a check box for each equipment of the catalogue but "body only" and "none", by its name in the present language, sorted by that name; buttons "All", "None", "Save", "Cancel"
// ("Wszystko", "Nic", "Zapisz", "Anuluj"). Without a name: "Give the place a name" ("Nazwij to miejsce"), nothing is stored. A new place is not chosen by itself. A removed place that was chosen sets placeId to null in the same save.
// A save that fails keeps the form and shows "Could not be saved on this phone. Try again." Names of equipment: import names from "../core/names.json"; names.equipment is a Record to { en, pl }.
import { expect, test } from '../../shared/check.mjs';
import { exercise, exercises } from '../../shared/catalog.mjs';
import { settingsOf, showRoute, stored } from '../../shared/screen.mjs';

export const PROVES = ['client/src/atlas/PlacesScreen.tsx'];
const change = { exercises: [...exercises, exercise('step-up', 'Step-up', 'bench', { vasti: 1 })] };
const show = (page, options) => showRoute(page, 'PlacesScreen', '/src/atlas/PlacesScreen.tsx', { route: { screen: 'places' }, change, ...options });
const button = (page, name) => page.getByRole('button', { name, exact: true });
const HOME = { rows: { put: { places: [{ id: 'h', name: 'Home', equipment: ['dumbbell'] }] } }, settings: { placeId: 'h' } };

test('S-ATLAS-005-1 save: places has {name: "Home", equipment: ["dumbbell", "bench"]}', async ({ page }) => {
  await show(page);
  await button(page, 'Add a place').click();
  expect(await page.getByRole('checkbox').evaluateAll((all) => all.map((e) => e.labels[0].textContent.trim()))).toEqual(['Barbell', 'Bench', 'Cable machine', 'Dumbbell']);
  await button(page, 'Save').click();
  await expect(page.getByText('Give the place a name')).toBeVisible();
  expect(await stored(page, 'places')).toEqual([]);
  await page.getByRole('textbox', { name: 'Name' }).fill('  Home ');
  await page.getByRole('checkbox', { name: 'Dumbbell' }).check();
  await page.getByRole('checkbox', { name: 'Bench' }).check();
  await button(page, 'Save').click();
  await expect(page.getByRole('radio', { name: 'Home' })).not.toBeChecked();
  const [place, ...others] = await stored(page, 'places');
  expect([place.name, [...place.equipment].sort(), others.length]).toEqual(['Home', ['bench', 'dumbbell'], 0]);
  await page.getByRole('radio', { name: 'Home' }).check();
  await expect.poll(async () => (await settingsOf(page)).placeId).toBe(place.id);
  await page.getByRole('radio', { name: 'Everywhere' }).check();
  await expect.poll(async () => (await settingsOf(page)).placeId).toBe(null);
});

test('S-ATLAS-005-1 rename, all and none, and a save that fails', async ({ page }) => {
  await show(page, HOME);
  await button(page, 'Edit Home').click();
  await expect(page.getByRole('checkbox', { name: 'Dumbbell' })).toBeChecked();
  await button(page, 'All').click();
  expect(await page.getByRole('checkbox', { checked: true }).count()).toBe(4);
  await button(page, 'None').click();
  expect(await page.getByRole('checkbox', { checked: true }).count()).toBe(0);
  await page.getByRole('textbox', { name: 'Name' }).fill('Garage');
  await page.evaluate(() => { const put = IDBObjectStore.prototype.put; IDBObjectStore.prototype.put = () => { IDBObjectStore.prototype.put = put; throw new DOMException('full', 'QuotaExceededError'); }; });
  await button(page, 'Save').click();
  await expect(page.getByText('Could not be saved on this phone. Try again.')).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Name' })).toHaveValue('Garage');
  await button(page, 'Save').click();
  await expect(page.getByRole('radio', { name: 'Garage' })).toBeChecked();
  expect(await stored(page, 'places')).toEqual([{ id: 'h', name: 'Garage', equipment: [] }]);
});

test('S-ATLAS-005-2 remove "Home": settings.placeId is null', async ({ page }) => {
  await show(page, HOME);
  await button(page, 'Remove Home').click();
  await button(page, 'Keep it').click();
  expect((await stored(page, 'places')).length).toBe(1);
  await button(page, 'Remove Home').click();
  await button(page, 'Yes, remove Home').click();
  await expect(page.getByRole('radio', { name: 'Everywhere' })).toBeChecked();
  expect([(await settingsOf(page)).placeId, await stored(page, 'places')]).toEqual([null, []]);
});

test('S-ATLAS-005-1 in Polish', async ({ page }) => {
  await show(page, { ...HOME, language: 'pl' });
  await expect(page.getByRole('heading', { name: 'Miejsca' })).toBeVisible();
  await button(page, 'Zmień Home').click();
  expect(await page.getByRole('checkbox').evaluateAll((all) => all.map((e) => e.labels[0].textContent.trim()))).toEqual(['Hantle', 'Ławka', 'Sztanga', 'Wyciąg']);
});
