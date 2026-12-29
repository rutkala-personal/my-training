// FILE-007: BringBack has no props; without a copy (saveCopy) it draws nothing. The button "Go back to before the upgrade" opens: "2 sessions logged since then will be removed" (sessions of the store whose id is not in the copy; one:
// "1 session logged since then will be removed"; none: "No session was logged since then"), and the buttons "Bring back", "Export first" (exportAll of ./export, then settings.lastExportAt) and "Cancel". "Bring back" calls bringBack, reads the store
// again and says "Your data is as it was before the upgrade."; when it fails, role alert says "Nothing was changed." "Save the old data as a file" stands there all the time and calls saveFile of ./export with the text of the copy and the name
// my-training-old-2026-12-29.json (the phone's day). Polish: "Wróć do stanu sprzed aktualizacji", "2 sesje zapisane od tego czasu zostaną usunięte", "1 sesja zapisana od tego czasu zostanie usunięta",
// "5 sesji zapisanych od tego czasu zostanie usuniętych", "Od tego czasu nie zapisano żadnej sesji", "Przywróć", "Najpierw eksportuj", "Anuluj", "Dane są takie jak przed aktualizacją.", "Nic nie zmieniono.", "Zapisz stare dane jako plik".
import { expect, test } from '../../shared/check.mjs';
import { everything, savedBy } from '../../shared/files.mjs';
import { session } from '../../shared/rows.mjs';
import { settingsOf, showRoute } from '../../shared/screen.mjs';

export const PROVES = ['client/src/files/BringBack.tsx'];
const text = async () => JSON.stringify((await import('../../shared/v1-data.ts')).makeV1());
/** The app after the upgrade of makeV1(), with `more` sessions since. */
async function show(page, more, options) {
  await showRoute(page, 'BringBack', '/src/files/BringBack.tsx', { route: { screen: 'today' }, ...options });
  await expect(page.locator('[data-status] > *'), 'without a copy').toHaveCount(0);
  await page.evaluate(async ([v1, rows]) => {
    const { upgradeFromText } = await import('/src/core/upgrade/run.ts');
    await upgradeFromText(window.store.db, v1);
    for (const row of rows) await window.store.db.put('sessions', row);
    await window.store.reload();
    window.nav.open({ screen: 'plan' });
  }, [await text(), Array.from({ length: more }, (_, n) => session(`new-${n}`, '2026-12-28'))]);
  await expect(page.locator('[data-status] > *')).toHaveCount(0);
  await page.evaluate(() => window.nav.open({ screen: 'today' }));
}
const button = (page, name) => page.getByRole('button', { name, exact: true });
const says = (page, words) => expect(page.getByText(words, { exact: true })).toBeVisible();
const count = async (page) => (await everything(page)).sessions.length;

test('S-FILE-007-1 bring back: "2 sessions logged since then will be removed"', async ({ page }) => {
  await show(page, 2);
  await expect(button(page, 'Bring back')).toHaveCount(0);
  await button(page, 'Go back to before the upgrade').click();
  await says(page, '2 sessions logged since then will be removed');
  await expect(button(page, 'Cancel')).toBeVisible();
  expect((await savedBy(page, button(page, 'Export first'))).name).toBe('my-training-2026-12-29.json');
  await expect.poll(async () => (await settingsOf(page)).lastExportAt).not.toBe(null);
  expect(await count(page)).toBe(9);
});

test('S-FILE-007-2 tap "Bring back": 7 sessions', async ({ page }) => {
  await show(page, 1);
  await button(page, 'Go back to before the upgrade').click();
  await says(page, '1 session logged since then will be removed');
  await button(page, 'Bring back').click();
  await says(page, 'Your data is as it was before the upgrade.');
  expect(await count(page)).toBe(7);
  expect(await page.evaluate(() => window.store.data.sessions.length)).toBe(7);
  expect(await savedBy(page, button(page, 'Save the old data as a file'))).toEqual({ name: 'my-training-old-2026-12-29.json', text: await text() });
});

test('S-FILE-007-2 a phone that does not save', async ({ page }) => {
  await show(page, 0);
  await button(page, 'Go back to before the upgrade').click();
  await says(page, 'No session was logged since then');
  const before = await everything(page);
  await page.evaluate(() => { IDBObjectStore.prototype.put = () => { throw new DOMException('full', 'QuotaExceededError'); }; });
  await button(page, 'Bring back').click();
  await expect(page.getByRole('alert')).toHaveText('Nothing was changed.');
  expect(await everything(page)).toEqual(before);
});

test('S-FILE-007-1 in Polish', async ({ page }) => {
  await show(page, 2, { language: 'pl' });
  await button(page, 'Wróć do stanu sprzed aktualizacji').click();
  await says(page, '2 sesje zapisane od tego czasu zostaną usunięte');
  for (const name of ['Przywróć', 'Najpierw eksportuj', 'Anuluj', 'Zapisz stare dane jako plik']) await expect(button(page, name)).toBeVisible();
});
