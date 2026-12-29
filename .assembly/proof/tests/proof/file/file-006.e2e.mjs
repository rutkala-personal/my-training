// FILE-006: RescueScreen has no props; it reads the store. Any other status draws nothing. Texts: too-new "This data comes from a newer version of the app. Nothing was changed."; upgrade-failed "The data of the old app could not be taken
// over. Nothing was changed."; no-database "The phone does not open the app's data. Nothing was changed." Buttons: "Try again", which calls reload(), and "Save my raw data as a file", which calls saveFile of ./export with the name
// my-training-raw-2026-12-29.json (the phone's day): with too-new { <store>: its rows } of every store of the open database, else the untouched text under STORAGE_KEY of client/src/core/storage.ts. Without such a text this button is not there.
// Polish: "Te dane pochodzą z nowszej wersji aplikacji. Nic nie zmieniono.", "Nie udało się przejąć danych ze starej aplikacji. Nic nie zmieniono.", "Telefon nie otwiera danych aplikacji. Nic nie zmieniono.",
// "Spróbuj ponownie", "Zapisz surowe dane jako plik".
import { expect, test } from '../../shared/check.mjs';
import { savedBy, V1_KEY } from '../../shared/files.mjs';
import { showPart } from '../../shared/part.mjs';
import { showScreen } from '../../shared/screen.mjs';

export const PROVES = ['client/src/files/RescueScreen.tsx'];
/** Prepares the phone on an empty page of the same address, then shows the screen. */
async function show(page, { work = () => {}, value, status, ...options }) {
  await page.clock.setFixedTime(new Date('2026-12-29T12:00:00'));
  await showPart(page, {}, `h('p', null, 'empty')`);
  await expect(page.locator('#part p')).toHaveText('empty');
  await page.evaluate(work, value);
  await showScreen(page, { RescueScreen: '/src/files/RescueScreen.tsx' }, `h(function Frame() {
    window.store = useStore();
    return h('div', { 'data-status': window.store.status }, h(RescueScreen));
  })`, options);
  await expect(page.locator(`[data-status="${status}"]`)).toHaveCount(1);
}
const buttons = (page, names) => expect(page.getByRole('button')).toHaveText(names);
const says = (page, text) => expect(page.getByText(text, { exact: true })).toBeVisible();
const keep = ([key, value]) => localStorage.setItem(key, value);
const newer = async () => {
  const db = await (await import('/src/core/db/open.ts')).openDatabase();
  await db.put('places', { id: 'h1', name: 'Room', equipment: [] });
  await db.put('meta', { key: 'version', value: { version: 4, minReader: 4 } });
  db.close();
};

test('S-FILE-006-1 stored version 4, minReader 4: "This data comes from a newer version of the app. Nothing was changed."', async ({ page }) => {
  await show(page, { work: newer, status: 'too-new' });
  await says(page, 'This data comes from a newer version of the app. Nothing was changed.');
  await buttons(page, ['Try again', 'Save my raw data as a file']);
  const file = await savedBy(page, page.getByRole('button', { name: 'Save my raw data as a file' }));
  expect(file.name).toBe('my-training-raw-2026-12-29.json');
  expect(JSON.parse(file.text)).toMatchObject({ places: [{ id: 'h1', name: 'Room', equipment: [] }], meta: [{ key: 'version', value: { version: 4, minReader: 4 } }], sessions: [] });
});

test('S-FILE-006-2 tap "Save my raw data as a file": the file equals the stored text', async ({ page }) => {
  const text = '{"version":1, "żółw": broken';
  await show(page, { work: keep, value: [V1_KEY, text], status: 'upgrade-failed' });
  await says(page, 'The data of the old app could not be taken over. Nothing was changed.');
  await buttons(page, ['Try again', 'Save my raw data as a file']);
  expect(await savedBy(page, page.getByRole('button', { name: 'Save my raw data as a file' }))).toEqual({ name: 'my-training-raw-2026-12-29.json', text });
  expect(await page.evaluate((key) => localStorage.getItem(key), V1_KEY)).toBe(text);
});

test('S-FILE-006-2 a phone that does not open the data, and trying again', async ({ page }) => {
  await page.addInitScript(() => {
    const open = IDBFactory.prototype.open;
    window.repair = () => { IDBFactory.prototype.open = open; };
    IDBFactory.prototype.open = () => { throw new Error('refused'); };
  });
  await show(page, { status: 'no-database' });
  await says(page, "The phone does not open the app's data. Nothing was changed.");
  await buttons(page, ['Try again']);
  await page.evaluate(() => window.repair());
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.locator('[data-status="ready"]')).toHaveCount(1);
  await expect(page.locator('[data-status] > *')).toHaveCount(0);
});

test('S-FILE-006-1 in Polish', async ({ page }) => {
  await show(page, { work: newer, status: 'too-new', language: 'pl' });
  await says(page, 'Te dane pochodzą z nowszej wersji aplikacji. Nic nie zmieniono.');
  await buttons(page, ['Spróbuj ponownie', 'Zapisz surowe dane jako plik']);
});
