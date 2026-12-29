// ATLAS-003: the atlas. Names stand in the agreed names of the file. Exercises of the catalogue through resolve(), without retired ones; makeIndex once, find for the typed text, then narrow (atlas/filters.ts).
// Search field (type search) "Search exercises", number of results in an element with role status: "1170 exercises", "1 exercise"; Polish "Szukaj ćwiczeń", "1 ćwiczenie", "3 ćwiczenia", "1170 ćwiczeń".
// Each result is an <li> with one button: name, equipment, and "in plan" ("w planie") when a plan exercise that is not archived, of a plan that is not archived, has its id. 40 rows, 40 more each time the end of the
// list comes near the screen. A tap opens { screen: "exercise", id, from: "atlas" }. While the catalogue loads: LoadingState with the label "Loading exercises". Failed: ErrorState with "Training still works" in its
// text and "Try again", which calls retry(). Nothing found: "Nothing found" and "Clear search and filters"; Polish "Nic nie znaleziono", "Wyczyść szukanie i filtry".
// Names of equipment: import names from "../core/names.json"; names.equipment is a Record from the name of the catalogue to { en, pl }.
import { expect, test } from '../../shared/check.mjs';
import { exercise, exercises } from '../../shared/catalog.mjs';
import { planItem, sessionPlan } from '../../shared/rows.mjs';
import { routeOf, showRoute } from '../../shared/screen.mjs';

export const PROVES = ['client/src/atlas/AtlasScreen.tsx'];
const MANY = { exercises: [...exercises, ...Array.from({ length: 1163 }, (_, n) => exercise(`variant-${n}`, `Variant ${1000 + n}`, 'barbell', { neck: 1 }))] };
const show = (page, options) => showRoute(page, 'AtlasScreen', '/src/atlas/AtlasScreen.tsx', { route: { screen: 'atlas' }, ...options });
const rows = (page) => page.getByRole('listitem').getByRole('button');
const count = (page, text) => expect(page.getByRole('status').filter({ hasText: /\d/ })).toHaveText(text);
const field = (page) => page.getByRole('searchbox', { name: 'Search exercises' });

test('S-ATLAS-003-1 1170 in the catalogue: "1170 exercises", 40 rows drawn', async ({ page }) => {
  await show(page, { change: MANY });
  await count(page, '1170 exercises');
  await expect(rows(page)).toHaveCount(40);
  await expect(rows(page).first()).toContainText('Barbell Squat');
  await rows(page).last().scrollIntoViewIfNeeded();
  await page.mouse.wheel(0, 4000);
  await expect.poll(() => rows(page).count()).toBeGreaterThanOrEqual(80);
  await field(page).fill('variant 1007');
  await count(page, '1 exercise');
  await expect(rows(page)).toHaveCount(1);
});

test('S-ATLAS-003-1 name, equipment, plan and a tap', async ({ page }) => {
  const plans = [sessionPlan('plan-a', 'A'), sessionPlan('plan-b', 'B', { archivedAt: '2026-12-02T10:00:00.000Z' })];
  const items = [planItem('i1', 'Pull', 'pullups'), planItem('i2', 'Row', 'inverted-row', { archivedAt: '2026-12-02T10:00:00.000Z' }), planItem('i3', 'Press', 'dumbbell-bench-press', { planId: 'plan-b' })];
  await show(page, { rows: { put: { sessionPlans: plans, planItems: items } }, language: 'pl' });
  await count(page, '7 ćwiczeń');
  await expect(rows(page).filter({ hasText: 'w planie' })).toHaveCount(1);
  await expect(rows(page).filter({ hasText: 'Pullups' })).toContainText(/Masa ciała.*w planie/s);
  await page.getByRole('searchbox', { name: 'Szukaj ćwiczeń' }).fill('przysiad');
  await count(page, '1 ćwiczenie');
  await expect(rows(page).first()).toContainText('Przysiad ze sztangą');
  await rows(page).first().click();
  expect(await routeOf(page)).toEqual({ screen: 'exercise', id: 'barbell-squat', from: 'atlas' });
});

test('S-ATLAS-003-1 a list to pick from', async ({ page }) => {
  await show(page, { props: '{ onChoose: (id) => { window.chosen = id; } }' });
  await rows(page).filter({ hasText: 'Pullups' }).click();
  expect([await page.evaluate(() => window.chosen), (await routeOf(page)).screen]).toEqual(['pullups', 'atlas']);
});

test('S-ATLAS-003-2 "zzz": "Nothing found" and the button "Clear search and filters"', async ({ page }) => {
  await show(page);
  await field(page).fill('zzz');
  await expect(page.getByText('Nothing found')).toBeVisible();
  await expect(rows(page)).toHaveCount(0);
  await page.getByRole('button', { name: 'Clear search and filters' }).click();
  await expect(field(page)).toHaveValue('');
  await count(page, '7 exercises');
});

test('S-ATLAS-003-2 while it loads and when it fails', async ({ page }) => {
  let go = () => {};
  const failAfter = new Promise((done) => { go = done; });
  await show(page, { change: { failAfter }, early: true });
  await expect(page.getByRole('status', { name: 'Loading exercises' })).toBeVisible();
  go();
  await expect(page.getByRole('alert')).toContainText('Training still works');
  await page.getByRole('button', { name: 'Try again' }).click();
  await count(page, '7 exercises');
});
