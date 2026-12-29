// SESS-001: the exercise on the screen of a running session. When it is linked, its still picture (/clips/<id>.webp, alt "", left out when the entry has no clip, the catalogue failed or the picture does not load) and the button "Show" stand below
// its name. "Show" opens { screen: "exercise", id, from: "today" }. The link comes from exerciseId of the item. App keeps the session drawn, hidden, meanwhile (TODAY-003), so going back finds everything as it was.
// Whatever happens to the catalogue, fields, list and timer stay as they are, with no message about it.
import { expect, test } from '../../shared/check.mjs';
import { planItem, session, sessionPlan } from '../../shared/rows.mjs';
import { DEV } from '../../shared/part.mjs';
import { inPhone, showApp } from '../../shared/screen.mjs';

export const PROVES = ['client/src/session/SessionScreen.tsx'];
const rows = { sessionPlans: [sessionPlan('plan-a', 'Lower')], planItems: [planItem('i1', 'Squat', 'barbell-squat'), planItem('i2', 'My thing', null, { order: 1 }), planItem('i3', 'Goblet', 'prying-goblet-squat', { order: 2 })], sessions: [session('s1', '2026-12-29', { status: 'in-progress', finishedAt: null })] };
const button = (page, name) => page.getByRole('button', { name, exact: true });
const reps = (page) => page.getByRole('textbox', { name: 'Reps done', exact: true });
const still = (page) => page.locator('img[src$="/clips/barbell-squat.webp"]');
async function open(page) {
  await showApp(page, { rows });
  await button(page, 'Continue session').click();
  await expect(page.getByRole('heading', { name: 'Squat', level: 1 })).toBeVisible();
}

test('S-SESS-001-1 type 8 reps, tap "Show", back: 8 stands in the field', async ({ page }) => {
  await open(page);
  await expect(still(page)).toBeVisible();
  await reps(page).fill('8');
  await page.getByRole('textbox', { name: 'Weight (kg) done', exact: true }).fill('82.5');
  await button(page, 'Show').click();
  await expect(page.getByRole('heading', { name: 'Barbell Squat', level: 1 })).toBeVisible();
  await button(page, 'Back').click();
  await expect(page.getByRole('heading', { name: 'Squat', level: 1 })).toBeVisible();
  await expect(reps(page)).toHaveValue('8');
  await expect(page.getByRole('textbox', { name: 'Weight (kg) done', exact: true })).toHaveValue('82.5');
  await button(page, 'Show').click();
  await page.goBack();
  await expect(reps(page), 'the back key of the phone too').toHaveValue('8');
});

test('S-SESS-001-1 without a link, and without a clip', async ({ page }) => {
  await open(page);
  await button(page, 'Next exercise').click();
  await expect(page.getByRole('heading', { name: 'My thing', level: 1 })).toBeVisible();
  await expect(button(page, 'Show')).toHaveCount(0);
  await expect(page.locator('img')).toHaveCount(0);
  await button(page, 'Next exercise').click();
  await expect(page.getByRole('heading', { name: 'Goblet', level: 1 })).toBeVisible();
  await expect(button(page, 'Show')).toBeVisible();
  await expect(page.locator('img')).toHaveCount(0);
});

test('S-SESS-001-2 /catalog/exercises.json answers 500: the log is there after a new start', async ({ page }) => {
  await showApp(page, { rows });
  await page.route(`${DEV}/catalog/exercises.json`, (route) => route.fulfill({ status: 500, body: '' }));
  await page.goto(`${DEV}/`);
  await button(page, 'Continue session').click();
  await expect(page.getByRole('heading', { name: 'Squat', level: 1 })).toBeVisible();
  await page.waitForTimeout(500);
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(page.locator('img')).toHaveCount(0);
  await reps(page).fill('8');
  await button(page, 'Done, log Squat').click();
  await expect(page.getByText('“Squat” logged.')).toBeVisible();
  expect((await inPhone(page, 'setRecords')).map((r) => [r.itemId, r.reps, r.exerciseId])).toEqual([1, 2, 3].map(() => ['i1', 8, 'barbell-squat']));
  await page.goto(`${DEV}/`);
  await button(page, 'Continue session').click();
  await expect(page.getByRole('button', { name: 'Go to exercise 1, Squat, logged' })).toBeVisible();
});
