// CORE-009: what v1 does today and what stays. openApp(page, v1Document, day) in tests/shared/open-app.ts sets the clock of the page to noon of
// the day, from where it runs on, puts the document once under the key of v1 (STORAGE_KEY of client/src/core/storage.ts) and opens "/".
// When the page is loaded again, what the app saved in between stays: the document is not put a second time.
// The file is run by Node itself and by Playwright; it returns a promise.
import { expect, test } from '../../shared/check.mjs';

export const PROVES = ['tests/shared/open-app.ts'];
const DAY = '2026-12-29';
async function open(page) {
  const { openApp } = await import('../../shared/open-app.ts');
  const { makeV1 } = await import('../../shared/v1-data.ts');
  await openApp(page, makeV1(), DAY);
}
const tab = (page, name) => page.getByRole('navigation').getByRole('button', { name, exact: true }).click();
const button = (page, name) => page.getByRole('button', { name, exact: true });

test('S-CORE-009-1 openApp(page, makeV1(), "2026-12-29"): "In progress" and the button "Continue session"', async ({ page }) => {
  await open(page);
  await expect(page.getByText('In progress', { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Lower' })).toBeVisible();
  await expect(button(page, 'Continue session')).toBeVisible();
  const now = () => page.evaluate(() => [new Date().toLocaleDateString('sv-SE'), new Date().getHours(), Date.now()]);
  const first = await now();
  expect(first.slice(0, 2)).toEqual([DAY, 12]);
  await expect.poll(async () => (await now())[2], 'the clock runs').toBeGreaterThan(first[2]);
});

test('S-CORE-009-2 delete the plan "Upper": "Upper" is not in Plans, and is in History', async ({ page }) => {
  await open(page);
  await tab(page, /^Plans?$/); // the tab is called Plan later
  await button(page, 'Edit plan Upper').click();
  await button(page, 'Delete plan Upper').click();
  await button(page, 'Yes, delete plan').click();
  await expect(button(page, 'Edit plan Lower')).toBeVisible();
  await expect(button(page, 'Edit plan Upper')).toHaveCount(0);
  await tab(page, 'History');
  await expect(page.getByRole('heading', { name: 'Upper' }).first()).toBeVisible();
});

test('S-CORE-009-3 Squat 4 sets, 8 reps, 80 kg: "4 sets · 8 reps · 80 kg"', async ({ page }) => {
  await open(page);
  await button(page, 'Continue session').click();
  await expect(page.getByRole('heading', { name: 'Squat' })).toBeVisible();
  for (const [field, value] of [['Sets', '4'], ['Reps', '8'], ['Weight (kg)', '80'], ['Time (sec)', ''], ['Rest (sec)', '']]) {
    await page.getByRole('textbox', { name: `${field} done`, exact: true }).fill(value);
  }
  await button(page, 'Done, log Squat').click();
  await expect(page.getByText('“Squat” logged.')).toBeVisible();
  await page.reload();
  await button(page, 'Continue session').click();
  await expect(page.getByText('4 sets · 8 reps · 80 kg', { exact: true }).first()).toBeVisible();
});
