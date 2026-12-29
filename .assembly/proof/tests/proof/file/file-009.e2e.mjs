// FILE-009: EraseAll has no props. The button "Erase everything" opens: "All plans, sessions and notes on this phone are removed. This cannot be undone.", the buttons "Export first" (exportAll of ./export, then settings.lastExportAt),
// "Erase" and "Cancel", and a field with the label "Type erase to confirm". "Erase" can be used only while the field holds exactly the word (spaces around it and capitals do not matter). Then, in this order: eraseAll(db); localStorage.clear(),
// or the data of the first app would come back; removeAllClips() of client/src/core/clips.ts; reload() of the store. When eraseAll fails, role alert says "Nothing was erased." and the rest does not happen.
// Polish: "Usuń wszystko", "Wszystkie plany, sesje i notatki na tym telefonie zostaną usunięte. Tego nie można cofnąć.", "Najpierw eksportuj", "Usuń", "Anuluj", "Wpisz usuń, aby potwierdzić", "Nic nie usunięto."
import { expect, test } from '../../shared/check.mjs';
import { everything, savedBy, V1_KEY } from '../../shared/files.mjs';
import { planItem, session, sessionPlan, setsOn } from '../../shared/rows.mjs';
import { showRoute } from '../../shared/screen.mjs';

export const PROVES = ['client/src/files/EraseAll.tsx'];
const rows = { put: { sessionPlans: [sessionPlan('plan-a', 'A')], planItems: [planItem('i', 'Squat', 'barbell-squat')], sessions: [session('s1', '2026-12-28')], setRecords: setsOn(2, '2026-12-28', 'barbell-squat') } };
const button = (page, name) => page.getByRole('button', { name, exact: true });
/** Opens the part on a phone that also has a stored clip and the data of the first app. */
async function show(page, options) {
  await showRoute(page, 'EraseAll', '/src/files/EraseAll.tsx', { route: { screen: 'today' }, rows, settings: { startedAt: '2026-12-01T10:00:00.000Z' }, ...options });
  await page.evaluate(async (key) => {
    localStorage.setItem(key, '{"version":1}');
    await (await caches.open('clips')).put('/clips/pullups.mp4', new Response('x'));
  }, V1_KEY);
}
const clips = (page) => page.evaluate(async () => (await (await caches.open('clips')).keys()).length);

test('S-FILE-009-1 "yes": the button cannot be used, data is there', async ({ page }) => {
  await show(page);
  await expect(page.getByRole('textbox')).toHaveCount(0);
  await button(page, 'Erase everything').click();
  await expect(page.getByText('All plans, sessions and notes on this phone are removed. This cannot be undone.', { exact: true })).toBeVisible();
  const before = await everything(page);
  await expect(button(page, 'Erase')).toBeDisabled();
  await page.getByLabel('Type erase to confirm').fill('yes');
  await expect(button(page, 'Erase')).toBeDisabled();
  expect(await everything(page)).toEqual(before);
  expect((await savedBy(page, button(page, 'Export first'))).name).toBe('my-training-2026-12-29.json');
  await button(page, 'Cancel').click();
  await expect(page.getByRole('textbox')).toHaveCount(0);
  expect((await everything(page)).setRecords.length).toBe(2);
});

test('S-FILE-009-2 "erase": all stores empty, first start is shown', async ({ page }) => {
  await show(page);
  await button(page, 'Erase everything').click();
  await page.getByLabel('Type erase to confirm').fill(' Erase ');
  await button(page, 'Erase').click();
  await expect.poll(() => page.evaluate(() => [window.store.status, window.store.data.sessionPlans.length, window.store.data.sessions.length, window.store.data.settings.startedAt])).toEqual(['ready', 0, 0, null]);
  const { meta, ...lists } = await everything(page);
  expect(meta.map((m) => m.key).sort()).toEqual(['settings', 'user', 'version']);
  expect(Object.values(lists).flat()).toEqual([]);
  expect([await clips(page), await page.evaluate(() => localStorage.length)]).toEqual([0, 0]);
});

test('S-FILE-009-2 in Polish "usuń", on a phone that refuses', async ({ page }) => {
  await show(page, { language: 'pl' });
  await button(page, 'Usuń wszystko').click();
  const field = page.getByLabel('Wpisz usuń, aby potwierdzić');
  await field.fill('erase');
  await expect(button(page, 'Usuń')).toBeDisabled();
  await field.fill('usuń');
  const before = await everything(page);
  await page.evaluate(() => { for (const name of ['delete', 'clear']) IDBObjectStore.prototype[name] = () => { throw new DOMException('no', 'UnknownError'); }; });
  await button(page, 'Usuń').click();
  await expect(page.getByRole('alert')).toHaveText('Nic nie usunięto.');
  expect(await everything(page)).toEqual(before);
  expect([await clips(page), await page.evaluate(() => localStorage.length)]).toEqual([1, 1]);
});
