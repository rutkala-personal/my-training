// FILE-004: FilesPanel has no props. Export calls exportAll of ./export, then stores settings.lastExportAt and says "Saved as <name>".
// Import opens the phone's choice of a file. A good file shows "File of 24 December, version 1" (dayLabel; without exportedAt "File, version 1"), "3 plans, 7 sessions, 24 sets in the file", "1 plan, 1 session, 3 sets on this phone"
// (sets: rows with setsGiven) and the buttons "Replace my data", "Export first", "Cancel". After replaceAll the store is read again and "Your data was replaced." is shown. Faults stand in role alert and end with "Nothing was changed.":
// "file" "This is not a my-training file.", "newer" "This file comes from a newer version of the app.", "too-big" "This file is too big.", "damaged" "This file is damaged.", else "This file is damaged (<where>).", and a save that fails "Your data was not replaced."
// Polish: "Eksportuj", "Importuj", "Zapisano jako <name>", "Plik: 24 grudnia, wersja 1", "Plik, wersja 1", "3 plany, 7 sesji, 24 serie w pliku", "1 plan, 1 sesja, 3 serie na tym telefonie", "Zastąp moje dane", "Najpierw eksportuj", "Anuluj", "Dane zostały zastąpione.", "Nic nie zmieniono."
// after "To nie jest plik my-training.", "Ten plik pochodzi z nowszej wersji aplikacji.", "Ten plik jest za duży.", "Ten plik jest uszkodzony.", "Dane nie zostały zastąpione."
import { expect, test } from '../../shared/check.mjs';
import { choose, everything, savedBy, v1File } from '../../shared/files.mjs';
import { planItem, session, sessionPlan, setRecord, setsOn } from '../../shared/rows.mjs';
import { settingsOf, showRoute } from '../../shared/screen.mjs';

export const PROVES = ['client/src/files/FilesPanel.tsx'];
const rows = { put: { sessionPlans: [sessionPlan('plan-a', 'A')], planItems: [planItem('i', 'Squat', 'barbell-squat')], sessions: [session('s-2026-12-28', '2026-12-28')], setRecords: [...setsOn(3, '2026-12-28', 'barbell-squat'), setRecord('no', '2026-12-28', null, { setsGiven: false })] } };
const show = (page, options) => showRoute(page, 'FilesPanel', '/src/files/FilesPanel.tsx', { route: { screen: 'today' }, rows, ...options });
const button = (page, name) => page.getByRole('button', { name, exact: true });
const says = (page, text) => expect(page.getByText(text, { exact: true })).toBeVisible();

test('S-FILE-004-1 v1 export: "3 plans, 7 sessions, 24 sets in the file" and the button "Replace my data"', async ({ page }) => {
  await show(page);
  const before = await everything(page);
  await choose(page, button(page, 'Import'), await v1File());
  await says(page, '3 plans, 7 sessions, 24 sets in the file');
  await says(page, '1 plan, 1 session, 3 sets on this phone');
  await says(page, 'File of 24 December, version 1');
  await expect(button(page, 'Export first')).toBeVisible();
  await expect(button(page, 'Replace my data')).toBeVisible();
  expect(await everything(page), 'nothing is replaced yet').toEqual(before);
  await button(page, 'Cancel').click();
  await expect(button(page, 'Replace my data')).toHaveCount(0);
  await choose(page, button(page, 'Import'), await v1File());
  await button(page, 'Replace my data').click();
  await says(page, 'Your data was replaced.');
  expect((await everything(page)).sessions.length).toBe(7);
  expect(await page.evaluate(() => window.store.data.sessions.length), 'the app shows the new data').toBe(7);
});

test('S-FILE-004-1 the export brings everything back', async ({ page }) => {
  await show(page);
  await page.evaluate(() => window.store.db.put('meta', { key: 'before-upgrade', value: 'old text' }));
  const file = await savedBy(page, button(page, 'Export'));
  expect(file.name).toBe('my-training-2026-12-29.json');
  await says(page, 'Saved as my-training-2026-12-29.json');
  const { data, beforeUpgrade } = JSON.parse(file.text);
  expect([data.sessions.length, data.setRecords.length, beforeUpgrade]).toEqual([1, 4, 'old text']);
  await expect.poll(async () => (await settingsOf(page)).lastExportAt).toBe(new Date('2026-12-29T12:00:00').toISOString());
  await choose(page, button(page, 'Import'), file.text);
  await says(page, '1 plan, 1 session, 3 sets in the file');
  await says(page, 'File of today, version 2');
});

test('S-FILE-004-2 photo.jpg: "This is not a my-training file. Nothing was changed."', async ({ page }) => {
  await show(page);
  const before = await everything(page), alert = page.getByRole('alert');
  await choose(page, button(page, 'Import'), '\u00ff\u00d8 a photo', 'photo.jpg');
  await expect(alert).toHaveText('This is not a my-training file. Nothing was changed.');
  await expect(button(page, 'Replace my data')).toHaveCount(0);
  const file = JSON.parse(await v1File());
  file.data.logs[0].itemId = 'x';
  await choose(page, button(page, 'Import'), JSON.stringify(file));
  await expect(alert).toHaveText('This file is damaged. Nothing was changed.');
  await choose(page, button(page, 'Import'), await v1File());
  await page.evaluate(() => { IDBObjectStore.prototype.put = () => { throw new DOMException('full', 'QuotaExceededError'); }; });
  await button(page, 'Replace my data').click();
  await expect(alert).toHaveText('Your data was not replaced. Nothing was changed.');
  expect(await everything(page)).toEqual(before);
});

test('S-FILE-004-1 in Polish', async ({ page }) => {
  await show(page, { language: 'pl' });
  await choose(page, button(page, 'Importuj'), await v1File());
  for (const text of ['3 plany, 7 sesji, 24 serie w pliku', '1 plan, 1 sesja, 3 serie na tym telefonie', 'Plik: 24 grudnia, wersja 1']) await says(page, text);
  for (const name of ['Zastąp moje dane', 'Najpierw eksportuj', 'Anuluj']) await expect(button(page, name)).toBeVisible();
  await choose(page, button(page, 'Importuj'), 'x');
  await expect(page.getByRole('alert')).toHaveText('To nie jest plik my-training. Nic nie zmieniono.');
});
