// BODY-008: the list of muscles. Names stand in the agreed names of the file. Groups and muscles come from useCatalog, in its order; each group is a heading, each muscle a button with its name alone.
import { expect, test } from '../../shared/check.mjs';
import { showScreen } from '../../shared/screen.mjs';

export const PROVES = ['client/src/body/MuscleList.tsx'];
const show = (page, options) => showScreen(page, { MuscleList: '/src/body/MuscleList.tsx' }, `h(MuscleList, { onPick: (id) => { (window.picked ??= []).push(id); } })`, options);

test('S-BODY-008-1 MuscleList: 35 buttons under 16 headings', async ({ page }) => {
  await show(page);
  await expect(page.getByRole('button')).toHaveCount(35);
  await expect(page.getByRole('heading')).toHaveCount(16);
  await expect(page.getByRole('heading').first()).toHaveText('Chest');
  const sizes = await page.getByRole('button').evaluateAll((all) => all.map((b) => b.getBoundingClientRect()).map((r) => Math.min(r.width, r.height)));
  expect(Math.min(...sizes)).toBeGreaterThanOrEqual(44);
  const order = await page.evaluate(() => [...document.querySelectorAll('h1, h2, h3, h4, button')].map((e) => e.textContent).slice(0, 5));
  expect(order).toEqual(['Chest', 'Upper chest', 'Mid chest', 'Shoulders', 'Front deltoid']);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'fits the phone').toBe(true);
});

test('S-BODY-008-2 tap "Równoległoboczne": onPick("rhomboids")', async ({ page }) => {
  await show(page, { language: 'pl' });
  await page.getByRole('button', { name: 'Równoległoboczne', exact: true }).click();
  expect(await page.evaluate(() => window.picked)).toEqual(['rhomboids']);
  await expect(page.getByRole('heading', { name: 'Górna część pleców' })).toBeVisible();
});
