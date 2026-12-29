// PLAN-003: "From the atlas", a button beside "Add exercise" in the form of a plan. It shows AtlasScreen with onChoose in place of the form, with a button "Back to the plan"; what was typed stays. The chosen exercise fills the last row when its name
// is empty, else it is a new last row; its name is that of resolve() in the present language, and exerciseId goes into Item. A typed name that is changed afterwards keeps the link. The bridge (v1-change.ts) stores exerciseId.
import { expect, test } from '../../shared/check.mjs';
import { planItem, sessionPlan } from '../../shared/rows.mjs';
import { inPhone, showApp } from '../../shared/screen.mjs';

export const PROVES = ['client/src/plans/PlansScreen.tsx'];
const rows = { sessionPlans: [sessionPlan('plan-a', 'Lower')], planItems: [planItem('i1', 'My squat', 'barbell-squat')] };
const button = (page, name) => page.getByRole('button', { name, exact: true });
const name = (page, n) => page.getByRole('textbox', { name: `Exercise ${n} name`, exact: true });
async function open(page, options) {
  await showApp(page, { rows, ...options });
  await page.getByRole('navigation').getByRole('button', { name: 'Plan', exact: true }).click();
}
const pick = (page, text) => page.getByRole('listitem').filter({ hasText: text }).getByRole('button').first().click();
const stored = async (page) => (await inPhone(page, 'planItems')).filter((i) => !i.archivedAt).sort((a, b) => a.order - b.order).map((i) => [i.name, i.exerciseId]);

test('S-PLAN-003-1 choose pullups: "Pullups" as the last exercise, exerciseId "pullups"', async ({ page }) => {
  await open(page);
  await button(page, 'Edit plan Lower').click();
  await page.getByRole('textbox', { name: 'Reps for exercise 1', exact: true }).fill('5');
  await button(page, 'From the atlas').click();
  await page.getByRole('searchbox').fill('pull');
  await pick(page, 'Pullups');
  await expect(name(page, 2)).toHaveValue('Pullups');
  await expect(page.getByRole('textbox', { name: 'Reps for exercise 1', exact: true }), 'what was typed stays').toHaveValue('5');
  expect(await stored(page), 'nothing is stored yet').toEqual([['My squat', 'barbell-squat']]);
  await button(page, 'Save changes').click();
  await expect(page.getByText('“Lower” updated.')).toBeVisible();
  expect(await stored(page)).toEqual([['My squat', 'barbell-squat'], ['Pullups', 'pullups']]);
});

test('S-PLAN-003-1 a new plan: the empty row is filled, and going back changes nothing', async ({ page }) => {
  await open(page);
  await button(page, 'New plan').click();
  await page.getByRole('textbox', { name: 'Plan name' }).fill('Upper');
  await button(page, 'From the atlas').click();
  await button(page, 'Back to the plan').click();
  await expect(page.getByRole('textbox', { name: 'Plan name' })).toHaveValue('Upper');
  await button(page, 'From the atlas').click();
  await pick(page, 'Inverted Row');
  await expect(name(page, 1)).toHaveValue('Inverted Row');
  await expect(name(page, 2)).toHaveCount(0);
  await button(page, 'Add exercise').click();
  await name(page, 2).fill('My thing');
  await button(page, 'Save plan').click();
  await expect(page.getByText('“Upper” saved on this phone.')).toBeVisible();
  const items = (await inPhone(page, 'planItems')).filter((i) => i.planId !== 'plan-a').sort((a, b) => a.order - b.order);
  expect(items.map((i) => [i.name, i.exerciseId])).toEqual([['Inverted Row', 'inverted-row'], ['My thing', null]]);
});

test('S-PLAN-003-1 the name in the chosen language', async ({ page }) => {
  await open(page, { settings: { language: 'pl' } });
  await button(page, 'New plan').click();
  await button(page, 'From the atlas').click();
  await pick(page, 'Przysiad ze sztangą');
  await expect(name(page, 1)).toHaveValue('Przysiad ze sztangą');
});
