// PLAN-001: the body of a session. Names stand in the agreed names of the file. Its load is loadOf(hardSets(setsOf(items)), ...) with the shares of resolve(). BodyFigure gets step(load of the muscle, highest load) as levels and the title
// "Planned load, front and back" ("Planowane obciążenie, przód i tył"); below it LoadList with `load`. A tap on a muscle opens { screen: "muscle", id, from: <the present screen> }. Items with setsGiven false stand below by their own names:
// "Not counted: Plank, Row (no number of sets)" ("Nieliczone: Plank, Row (bez liczby serii)"). Without any load the figure stays and the list is empty. While the catalogue loads: LoadingState with the label "Loading the body" ("Wczytuję ciało");
// when it failed: ErrorState with the title "The body cannot be shown" ("Nie można pokazać ciała"), "Training still works" ("Trening działa dalej") in its text, and "Try again", which calls retry().
import { exercise, exercises } from '../../shared/catalog.mjs';
import { expect, test } from '../../shared/check.mjs';
import { planItem, target } from '../../shared/rows.mjs';
import { routeOf, showRoute } from '../../shared/screen.mjs';

export const PROVES = ['client/src/plans/SessionBody.tsx'];
const more = { exercises: [...exercises, exercise('bent-over-barbell-row', 'Bent Over Barbell Row', 'barbell', { 'latissimus-dorsi': 1, 'biceps-brachii': 0.5 })] };
const sets = (id, name, exerciseId, n, change) => planItem(id, name, exerciseId, { targets: Array.from({ length: n }, (_, i) => target(`${id}-${i}`)), ...change });
const squat = sets('a', 'Squat', 'barbell-squat', 4), row = sets('b', 'Row', 'bent-over-barbell-row', 3);
const plank = sets('c', 'Plank', null, 1, { setsGiven: false });
const show = (page, items, options) => showRoute(page, 'SessionBody', '/src/plans/SessionBody.tsx', { route: { screen: 'plan' }, props: JSON.stringify({ items }), change: more, ...options });
const line = (page, text) => page.getByRole('listitem').filter({ hasText: text });

test('S-PLAN-001-1 barbell-squat 4, bent-over-barbell-row 3: "Quadriceps 4" and "Lats 3"', async ({ page }) => {
  await show(page, [squat, row]);
  await expect(line(page, 'Quadriceps · 4 sets')).toBeVisible();
  await expect(line(page, 'Lats · 3 sets')).toBeVisible();
  await expect(line(page, 'Adductors · 2 sets')).toBeVisible();
  const colour = (id) => page.locator(`path[data-muscle="${id}"]`).first().evaluate((p) => getComputedStyle(p).fill);
  const [quads, lats, chest] = [await colour('vasti'), await colour('latissimus-dorsi'), await colour('mid-chest')];
  expect(new Set([quads, lats, chest]).size, 'three different colours').toBe(3);
  await expect(page.getByRole('img', { name: /Planned load, front and back/ })).toBeVisible();
  await expect(page.getByText('Not counted')).toHaveCount(0);
});

test('S-PLAN-001-1 a warm-up does not count, an exercise without a link is named, a tap opens the muscle', async ({ page }) => {
  const warm = sets('d', 'Squat', 'barbell-squat', 2, { targets: [target('d1', { kind: 'warmup' }), target('d2')] });
  await show(page, [warm, sets('e', 'Typed', null, 3)]);
  await expect(line(page, 'Quadriceps · 1 set')).toBeVisible();
  await expect(page.getByText('Not on the body map: 3 sets')).toBeVisible();
  await page.locator('path[data-muscle="vasti"]').first().click();
  expect(await routeOf(page)).toEqual({ screen: 'muscle', id: 'vasti', from: 'plan' });
});

test('S-PLAN-001-2 setsGiven false: "Not counted: Plank (no number of sets)"', async ({ page }) => {
  await show(page, [squat, plank]);
  await expect(page.getByText('Not counted: Plank (no number of sets)', { exact: true })).toBeVisible();
  await expect(page.getByText('Not on the body map')).toHaveCount(0);
  await show(page, [plank, { ...plank, id: 'x', name: 'Row' }], { language: 'pl' });
  await expect(page.getByText('Nieliczone: Plank, Row (bez liczby serii)', { exact: true })).toBeVisible();
  await expect(page.locator('path[data-muscle]').first()).toBeVisible();
});

test('S-PLAN-001-2 the body cannot be loaded, and nothing to show', async ({ page }) => {
  await show(page, [squat], { change: { ...more, failAfter: Promise.resolve() } });
  await expect(page.getByText('The body cannot be shown')).toBeVisible();
  await expect(page.getByText(/Training still works/)).toBeVisible();
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(line(page, 'Quadriceps · 4 sets')).toBeVisible();
  await show(page, []);
  await page.waitForTimeout(300);
  await expect(page.locator('[data-status] > *')).toHaveCount(0);
});
