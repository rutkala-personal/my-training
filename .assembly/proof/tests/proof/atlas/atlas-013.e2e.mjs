// ATLAS-013: connect typed exercises. No props. It goes through the plan exercises with exerciseId null and keepUnlinked false that are not archived and whose plan is not archived, by plan, then by order.
// route.with.itemId asks for that one alone, even with keepUnlinked true. Heading (h1): the typed name, with the name of the plan below. Buttons: each proposal of proposals() by its name, nothing chosen;
// "Pick another in the atlas" ("Wybierz inne z atlasu"), which shows AtlasScreen with onChoose in this place; "Leave it unlinked" ("Zostaw bez połączenia"); "Back" ("Wstecz") calls back() and stores nothing.
// A choice stores, in one save: exerciseId and keepUnlinked false on the plan exercise, and exerciseId on all set records with its itemId that have none. Read those from the database (db), not from data.setRecords,
// because old ones may not be loaded yet. "Leave it unlinked" sets keepUnlinked. Then the next one follows; after the last: "Everything is connected" ("Wszystko jest połączone").
// A failed save shows "Could not be saved on this phone. Try again." and stays at the same exercise.
import { expect, test } from '../../shared/check.mjs';
import { planItem, sessionPlan, setsOn } from '../../shared/rows.mjs';
import { routeOf, showRoute, stored } from '../../shared/screen.mjs';

export const PROVES = ['client/src/atlas/LinkScreen.tsx'];
const plans = [sessionPlan('plan-a', 'Lower'), sessionPlan('plan-b', 'Old', { archivedAt: '2026-12-02T10:00:00.000Z' })];
const items = [
  planItem('i1', 'Squat', null), planItem('i2', 'Ring thing', null, { order: 1 }), planItem('i3', 'Pullups', 'pullups', { order: 2 }), planItem('i4', 'Kept', null, { order: 3, keepUnlinked: true }),
  planItem('i5', 'Gone', null, { order: 4, archivedAt: '2026-12-02T10:00:00.000Z' }), planItem('i6', 'Elsewhere', null, { planId: 'plan-b' }),
];
const sets = [...setsOn(5, '2026-12-20', null, { itemId: 'i1' }), ...setsOn(4, '2024-12-20', null, { itemId: 'i1' }), ...setsOn(2, '2026-12-21', null, { itemId: 'i2' })];
const show = (page, options) => showRoute(page, 'LinkScreen', '/src/atlas/LinkScreen.tsx', { route: { screen: 'link' }, rows: { put: { sessionPlans: plans, planItems: items, setRecords: sets } }, ...options });
const button = (page, name) => page.getByRole('button', { name, exact: true });
const title = (page, name) => expect(page.getByRole('heading', { level: 1, name, exact: true })).toBeVisible();
const item = async (page, id) => (await stored(page, 'planItems')).find((i) => i.id === id);
const linked = async (page, id) => (await stored(page, 'setRecords')).filter((r) => r.exerciseId === id).length;

test('S-ATLAS-013-1 tap "Barbell Squat": exerciseId "barbell-squat" on 1 plan exercise and 9 sets', async ({ page }) => {
  await show(page);
  await title(page, 'Squat');
  await expect(page.getByText('Lower', { exact: true })).toBeVisible();
  await button(page, 'Barbell Squat').click();
  await title(page, 'Ring thing');
  expect((await stored(page, 'planItems')).filter((i) => i.exerciseId === 'barbell-squat').map((i) => [i.id, i.name])).toEqual([['i1', 'Squat']]);
  expect([await linked(page, 'barbell-squat'), await linked(page, null)]).toEqual([9, 2]);
});

test('S-ATLAS-013-1 another one from the atlas, and leave it unlinked', async ({ page }) => {
  await show(page);
  await button(page, 'Leave it unlinked').click();
  await title(page, 'Ring thing');
  expect([(await item(page, 'i1')).keepUnlinked, (await item(page, 'i1')).exerciseId]).toEqual([true, null]);
  await button(page, 'Pick another in the atlas').click();
  await page.getByRole('searchbox').fill('inverted');
  await page.getByRole('listitem').getByRole('button').first().click();
  await expect(page.getByText('Everything is connected')).toBeVisible();
  expect([(await item(page, 'i2')).exerciseId, await linked(page, 'inverted-row')]).toEqual(['inverted-row', 2]);
  await page.evaluate(() => window.nav.open({ screen: 'link', with: { itemId: 'i1' } }));
  await title(page, 'Squat');
});

test('S-ATLAS-013-2 back: exerciseId is null', async ({ page }) => {
  await show(page);
  await title(page, 'Squat');
  await button(page, 'Back').click();
  expect([(await routeOf(page)).screen, (await item(page, 'i1')).exerciseId, (await item(page, 'i1')).keepUnlinked, await linked(page, null)]).toEqual(['today', null, false, 11]);
});

test('S-ATLAS-013-2 a save that fails, and Polish', async ({ page }) => {
  await show(page, { language: 'pl' });
  await expect(button(page, 'Wybierz inne z atlasu')).toBeVisible();
  await expect(button(page, 'Zostaw bez połączenia')).toBeVisible();
  await show(page);
  await page.evaluate(() => { IDBObjectStore.prototype.put = () => { throw new DOMException('full', 'QuotaExceededError'); }; });
  await button(page, 'Barbell Squat').click();
  await expect(page.getByText('Could not be saved on this phone. Try again.')).toBeVisible();
  await title(page, 'Squat');
  expect(await linked(page, null)).toBe(11);
});
