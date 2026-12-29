// ATLAS-014: notes about the exercises of the plans; only those that are not archived, of plans that are not archived, count. First note: how many have exerciseId null and keepUnlinked false, "2 exercises are not on the
// body map", with "Connect them", which opens { screen: "link", from: <the present screen> }. Second note: how many different linked exercises are not checked (resolve().checked false; own ones never count),
// "5 exercises of your plans are not checked", with "Look at them", which opens { screen: "atlas", from, with: { filter: { inMyPlan: true, notChecked: true } } }. One: "1 exercise is not on the body map", "1 exercise of your plans is
// not checked". Polish: "2 ćwiczenia nie są na mapie ciała", "1 ćwiczenie nie jest na mapie ciała", "5 ćwiczeń nie jest na mapie ciała"; "1 ćwiczenie z Twoich planów nie jest sprawdzone", "2 ćwiczenia z Twoich planów nie są sprawdzone",
// "5 ćwiczeń z Twoich planów nie jest sprawdzonych"; "Połącz je", "Zobacz je". The second note waits until the catalogue is ready.
import { expect, test } from '../../shared/check.mjs';
import { planItem, sessionPlan } from '../../shared/rows.mjs';
import { routeOf, showRoute } from '../../shared/screen.mjs';

export const PROVES = ['client/src/atlas/LinkNote.tsx'];
const old = { archivedAt: '2026-12-02T10:00:00.000Z' };
const show = (page, planItems, options) => showRoute(page, 'LinkNote', '/src/atlas/LinkNote.tsx', { route: { screen: 'plan' }, rows: { put: { sessionPlans: [sessionPlan('plan-a', 'A'), sessionPlan('plan-b', 'B', old)], planItems } }, ...options });
const says = (page, text) => expect(page.getByText(text, { exact: true })).toBeVisible();
const none = [planItem('k', 'Kept', null, { keepUnlinked: true }), planItem('g', 'Gone', null, old), planItem('b', 'Other plan', null, { planId: 'plan-b' }), planItem('s', 'Squat', 'barbell-squat')];

test('S-ATLAS-014-1 planItems with exerciseId null and keepUnlinked false: 2: "2 exercises are not on the body map"', async ({ page }) => {
  await show(page, [...none, planItem('1', 'One', null), planItem('2', 'Two', null)]);
  await says(page, '2 exercises are not on the body map');
  await expect(page.getByText('not checked')).toHaveCount(0);
  await page.getByRole('button', { name: 'Connect them' }).click();
  expect(await routeOf(page)).toEqual({ screen: 'link', from: 'plan' });
});

test('S-ATLAS-014-1 exercises that are not checked', async ({ page }) => {
  await show(page, [...none, planItem('1', 'Pull', 'pullups'), planItem('2', 'Pull again', 'pullups'), planItem('3', 'Row', 'inverted-row')], { language: 'pl' });
  await says(page, '2 ćwiczenia z Twoich planów nie są sprawdzone');
  await page.getByRole('button', { name: 'Zobacz je' }).click();
  expect(await routeOf(page)).toEqual({ screen: 'atlas', from: 'plan', with: { filter: { inMyPlan: true, notChecked: true } } });
});

test('S-ATLAS-014-1 one of each, and in Polish', async ({ page }) => {
  const one = [planItem('1', 'One', null), planItem('2', 'Pull', 'pullups')];
  await show(page, one);
  await says(page, '1 exercise is not on the body map');
  await says(page, '1 exercise of your plans is not checked');
  await show(page, one, { language: 'pl' });
  await says(page, '1 ćwiczenie nie jest na mapie ciała');
  await says(page, '1 ćwiczenie z Twoich planów nie jest sprawdzone');
  await show(page, [...one, ...[3, 4, 5, 6].map((n) => planItem(`${n}`, 'More', null))], { language: 'pl' });
  await says(page, '5 ćwiczeń nie jest na mapie ciała');
});

test('S-ATLAS-014-2 0 and 0: nothing is drawn', async ({ page }) => {
  const checked = { exerciseId: 'pullups', muscles: null, checkedAt: '2026-12-02T10:00:00.000Z' };
  await showRoute(page, 'LinkNote', '/src/atlas/LinkNote.tsx', { route: { screen: 'plan' }, rows: { put: { sessionPlans: [sessionPlan('plan-a', 'A'), sessionPlan('plan-b', 'B', old)], planItems: [...none, planItem('1', 'Pull', 'pullups')], exerciseEdits: [checked] } } });
  await expect.poll(async () => (await routeOf(page)).screen).toBe('plan');
  await page.waitForTimeout(500);
  await expect(page.locator('[data-status] > *')).toHaveCount(0);
});
