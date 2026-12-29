// ATLAS-004: filters. FilterPanel({ filter, exercises, inPlan, onChange }): filter is Filter of atlas/filters.ts, exercises are all ResolvedExercise of the atlas, inPlan the ids of those in the plans, onChange(filter) gives the whole new filter.
// The button "Filters" ("Filtry") with aria-expanded opens and closes the panel. In it, every choice a button with aria-pressed, a second tap takes it off, one choice in each part:
// "One side", "Both sides", "In my plan", "Not checked"; a group (role group) "Kind" ("Rodzaj") with the kinds and a group "Movement" ("Ruch") with the movement patterns that exist among the exercises; and MuscleList below
// the heading "Muscle" ("Mięsień"), without aria-pressed. Names: names.modalities and names.families of "../core/names.json", each a Record from the id to { en, pl }.
// Active filters (chips) stand above the results also while the panel is closed: buttons "<label> ×", which take that one off. route.with.filter { muscle, inMyPlan, notChecked } is the filter at the start;
// inMyPlan becomes the ids of the exercises in plans that are not archived. The place is not part of the chips here.
import { expect, test } from '../../shared/check.mjs';
import { exercise, exercises } from '../../shared/catalog.mjs';
import { planItem, sessionPlan } from '../../shared/rows.mjs';
import { showRoute } from '../../shared/screen.mjs';

export const PROVES = ['client/src/atlas/AtlasScreen.tsx', 'client/src/atlas/FilterPanel.tsx'];
const MANY = { exercises: [...exercises, ...Array.from({ length: 1163 }, (_, n) => exercise(`variant-${n}`, `Variant ${n}`, 'barbell', { neck: 1 }, { laterality: n < 200 ? 'unilateral' : 'bilateral' }))] };
const show = (page, options) => showRoute(page, 'AtlasScreen', '/src/atlas/AtlasScreen.tsx', { route: { screen: 'atlas' }, ...options });
const count = (page, text) => expect(page.getByRole('status').filter({ hasText: /\d/ })).toHaveText(text);
const button = (page, name) => page.getByRole('button', { name, exact: true });

test('S-ATLAS-004-1 1170 exercises: the number of unilateral exercises, in less than 200 ms', async ({ page }) => {
  await show(page, { change: MANY });
  await count(page, '1170 exercises');
  await expect(button(page, 'Filters')).toHaveAttribute('aria-expanded', 'false');
  await button(page, 'Filters').click();
  await expect(button(page, 'Filters')).toHaveAttribute('aria-expanded', 'true');
  const took = await button(page, 'One side').evaluate(async (e) => {
    const begun = performance.now();
    e.click();
    while (!document.body.innerText.includes('201 exercises') && performance.now() - begun < 2000) await new Promise(requestAnimationFrame);
    return performance.now() - begun;
  });
  await count(page, '201 exercises');
  expect(took).toBeLessThan(200);
  await expect(button(page, 'One side')).toHaveAttribute('aria-pressed', 'true');
});

test('S-ATLAS-004-2 tap "One side ×": "1170 exercises"', async ({ page }) => {
  await show(page, { change: MANY });
  await button(page, 'Filters').click();
  await button(page, 'One side').click();
  await button(page, 'Filters').click();
  await count(page, '201 exercises');
  await button(page, 'One side ×').click();
  await count(page, '1170 exercises');
  await expect(button(page, 'One side ×')).toHaveCount(0);
});

test('S-ATLAS-004-1 every part, together and off again', async ({ page }) => {
  await show(page, { rows: { put: { sessionPlans: [sessionPlan('plan-a', 'A')], planItems: [planItem('i1', 'Pull', 'pullups')] } } });
  await button(page, 'Filters').click();
  await page.getByRole('group', { name: 'Movement' }).getByRole('button', { name: 'Squat', exact: true }).click();
  await count(page, '2 exercises');
  await expect(page.getByRole('group', { name: 'Movement' }).getByRole('button')).toHaveCount(1);
  await page.getByRole('group', { name: 'Kind' }).getByRole('button', { name: 'Strength', exact: true }).click();
  await count(page, '1 exercise');
  await page.getByRole('group', { name: 'Kind' }).getByRole('button', { name: 'Strength', exact: true }).click();
  await count(page, '2 exercises');
  await button(page, 'Squat ×').click();
  await button(page, 'Not checked').click();
  await count(page, '6 exercises');
  await button(page, 'In my plan').click();
  await count(page, '1 exercise');
  await button(page, 'In my plan ×').click();
  await button(page, 'Latissimus dorsi').click();
  await count(page, '4 exercises');
  await button(page, 'One side').click();
  await button(page, 'Both sides').click();
  await count(page, '3 exercises');
  await page.getByRole('searchbox').fill('cable');
  await count(page, '1 exercise');
});

test('S-ATLAS-004-2 filters the route brings in', async ({ page }) => {
  await show(page, { route: { screen: 'atlas', with: { filter: { muscle: 'latissimus-dorsi', notChecked: true, inMyPlan: true } } }, rows: { put: { sessionPlans: [sessionPlan('plan-a', 'A')], planItems: [planItem('i1', 'Pull', 'pullups')] } }, language: 'pl' });
  await count(page, '1 ćwiczenie');
  for (const label of ['Najszerszy grzbietu ×', 'W moim planie ×', 'Niesprawdzone ×']) await expect(button(page, label)).toBeVisible();
  await button(page, 'W moim planie ×').click();
  await count(page, '4 ćwiczenia');
});
