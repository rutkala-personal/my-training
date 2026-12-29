// PLAN-002: the body on the plan screen. In the list each plan with exercises has the button "Show body of <plan>" with aria-expanded; it opens SessionBody of its plan exercises below them. In the form of a plan (new or edit) SessionBody stands below
// the exercises all the time and follows what is typed: a number in Sets that differs from the stored one counts as that many targets of kind "work" and setsGiven true, an empty field as setsGiven false; a new typed exercise has exerciseId null.
// Exercises come from the store by the id of the item; what the store does not have is taken from the props, with exerciseId of the item. In the list the name of a linked exercise is a button that opens { screen: "exercise", id, from: "plan" };
// others stay text. The words of this screen stay English in this release; SessionBody has its own.
import { expect, test } from '../../shared/check.mjs';
import { planItem, sessionPlan, target } from '../../shared/rows.mjs';
import { inPhone, showApp } from '../../shared/screen.mjs';

export const PROVES = ['client/src/plans/PlansScreen.tsx'];
const rows = { sessionPlans: [sessionPlan('plan-a', 'Lower')], planItems: [planItem('i1', 'Squat', 'barbell-squat'), planItem('i2', 'My own thing', null, { order: 1, targets: [target('i2-1')] })] };
async function open(page) {
  await showApp(page, { rows });
  await page.getByRole('navigation').getByRole('button', { name: 'Plan', exact: true }).click();
}
const line = (page, text) => page.getByRole('listitem').filter({ hasText: text }).last();
const button = (page, name) => page.getByRole('button', { name, exact: true });
const sets = (page, n) => page.getByRole('textbox', { name: `Sets for exercise ${n}`, exact: true });

test('S-PLAN-002-1 type 4: "Quadriceps 4", nothing stored yet', async ({ page }) => {
  await open(page);
  await button(page, 'Edit plan Lower').click();
  await expect(line(page, 'Quadriceps · 3 sets')).toBeVisible();
  await expect(page.getByText('Not on the body map: 1 set')).toBeVisible();
  await sets(page, 1).fill('4');
  await expect(line(page, 'Quadriceps · 4 sets')).toBeVisible();
  expect((await inPhone(page, 'planItems')).find((i) => i.id === 'i1').targets.length).toBe(3);
  await sets(page, 1).fill('');
  await expect(page.getByText('Not counted: Squat (no number of sets)')).toBeVisible();
  await sets(page, 1).fill('4');
  await button(page, 'Remove exercise 2').click();
  await expect(page.getByText('Not on the body map')).toHaveCount(0);
  await button(page, 'Save changes').click();
  await expect(page.getByText('“Lower” updated.')).toBeVisible();
  expect((await inPhone(page, 'planItems')).find((i) => i.id === 'i1')).toMatchObject({ exerciseId: 'barbell-squat', targets: [{}, {}, {}, {}] });
});

test('S-PLAN-002-1 in the list the body opens and closes', async ({ page }) => {
  await open(page);
  const show = button(page, 'Show body of Lower');
  await expect(show).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('path[data-muscle]')).toHaveCount(0);
  await show.click();
  await expect(line(page, 'Quadriceps · 3 sets')).toBeVisible();
  await expect(show).toHaveAttribute('aria-expanded', 'true');
  await show.click();
  await expect(page.locator('path[data-muscle]')).toHaveCount(0);
});

test('S-PLAN-002-2 tap "Squat": route exercise, id barbell-squat', async ({ page }) => {
  await open(page);
  await expect(button(page, 'My own thing')).toHaveCount(0);
  await button(page, 'Squat').click();
  await expect(page.getByRole('heading', { name: 'Barbell Squat', level: 1 })).toBeVisible();
  expect(await page.evaluate(() => JSON.stringify(history.state))).toContain('"barbell-squat"');
  await button(page, 'Back').click();
  await expect(button(page, 'Edit plan Lower')).toBeVisible();
});
