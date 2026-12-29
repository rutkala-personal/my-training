// FILE-005: FirstStart has no props. It has the buttons "Bring my data from the old app" and "Start new". The first opens the steps, an ordered list of three: "Open the old app on this phone.", "Tap Export under Files. A file is saved.",
// "Come back here and choose that file.", and the button "Choose the file". A good file goes into the phone at once by replaceAll; then "Sessions 7 → 7, logs 9 → 9" is shown (before: counts of readFile; after: read again from the database;
// logs are the different fromLog, as in readFile) and the button "Continue", which calls reload() of the store. Before "Continue" the store is not read again, because the app takes this page away as soon as there is data.
// Faults stand in role alert, "Nothing was changed: " and the reason: "file" "this is not a my-training file", "newer" "this file comes from a newer version of the app", "too-big" "this file is too big", "damaged" "this file is damaged",
// "not-saved" (replaceAll failed) "the phone did not save the data", else `where` as it is. "Start new" stores settings.startedAt, the present time. Polish: "Przenieś dane ze starej aplikacji", "Zacznij od nowa",
// "Otwórz starą aplikację na tym telefonie.", "Naciśnij Export w części Files. Plik zostanie zapisany.", "Wróć tutaj i wybierz ten plik.", "Wybierz plik", "Sesje 7 → 7, wpisy 9 → 9", "Dalej", "Nic nie zmieniono: ",
// "to nie jest plik my-training", "ten plik pochodzi z nowszej wersji aplikacji", "ten plik jest za duży", "ten plik jest uszkodzony", "telefon nie zapisał danych".
import { expect, test } from '../../shared/check.mjs';
import { choose, everything, v1File } from '../../shared/files.mjs';
import { settingsOf, showRoute } from '../../shared/screen.mjs';

export const PROVES = ['client/src/files/FirstStart.tsx'];
const show = (page, options) => showRoute(page, 'FirstStart', '/src/files/FirstStart.tsx', { route: { screen: 'today' }, ...options });
const button = (page, name) => page.getByRole('button', { name, exact: true });
const says = (page, text) => expect(page.getByText(text, { exact: true })).toBeVisible();
const sessions = (page) => page.evaluate(() => window.store.data.sessions.length);

test('S-FILE-005-1 makeV1() as a file: "Sessions 7 → 7, logs 9 → 9" and the button "Continue"', async ({ page }) => {
  await show(page);
  await button(page, 'Bring my data from the old app').click();
  await expect(page.getByRole('listitem')).toHaveText(['Open the old app on this phone.', 'Tap Export under Files. A file is saved.', 'Come back here and choose that file.']);
  await choose(page, button(page, 'Choose the file'), await v1File());
  await says(page, 'Sessions 7 → 7, logs 9 → 9');
  expect(await sessions(page), 'the page stays until Continue').toBe(0);
  expect((await everything(page)).setRecords.length).toBe(25);
  await button(page, 'Continue').click();
  await expect.poll(() => sessions(page)).toBe(7);
});

test('S-FILE-005-1 "Start new" stores the time', async ({ page }) => {
  await show(page);
  await button(page, 'Start new').click();
  await expect.poll(async () => (await settingsOf(page)).startedAt).toBe(new Date('2026-12-29T12:00:00').toISOString());
  expect(await sessions(page)).toBe(0);
});

test('S-FILE-005-1 in Polish', async ({ page }) => {
  await show(page, { language: 'pl' });
  await expect(button(page, 'Zacznij od nowa')).toBeVisible();
  await button(page, 'Przenieś dane ze starej aplikacji').click();
  await expect(page.getByRole('listitem')).toHaveCount(3);
  await choose(page, button(page, 'Wybierz plik'), 'x');
  await expect(page.getByRole('alert')).toHaveText('Nic nie zmieniono: to nie jest plik my-training');
  await choose(page, button(page, 'Wybierz plik'), await v1File());
  await says(page, 'Sesje 7 → 7, wpisy 9 → 9');
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(button(page, 'Dalej')).toBeVisible();
});

test('S-FILE-005-2 compareUpgrade names log L4: "Nothing was changed: log L4 is missing" and the start page stays', async ({ page }) => {
  await page.route('**/src/core/upgrade/compare.ts*', (route) => route.fulfill({ contentType: 'text/javascript', body: `export const compareUpgrade = () => ['log L4 is missing'];` }));
  await show(page);
  const before = await everything(page);
  await button(page, 'Bring my data from the old app').click();
  await choose(page, button(page, 'Choose the file'), await v1File());
  await expect(page.getByRole('alert')).toHaveText('Nothing was changed: log L4 is missing');
  await expect(button(page, 'Choose the file')).toBeVisible();
  await expect(button(page, 'Continue')).toHaveCount(0);
  expect(await everything(page)).toEqual(before);
});

test('S-FILE-005-2 a phone that does not save', async ({ page }) => {
  await show(page);
  const before = await everything(page);
  await button(page, 'Bring my data from the old app').click();
  await page.evaluate(() => { IDBObjectStore.prototype.put = () => { throw new DOMException('full', 'QuotaExceededError'); }; });
  await choose(page, button(page, 'Choose the file'), await v1File());
  await expect(page.getByRole('alert')).toHaveText('Nothing was changed: the phone did not save the data');
  expect(await everything(page)).toEqual(before);
});
