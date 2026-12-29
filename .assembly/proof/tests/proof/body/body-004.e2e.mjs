// BODY-004: muscles with hidden: true in the catalogue. Their regions are drawn after all others, with a dashed line (stroke-dasharray), and only while the step is above 0 or the muscle is chosen.
// They have the colour of their step. "Dashed: lies underneath" stands below the figure only while such a region is drawn; in Polish "Linia przerywana: leży pod spodem".
import { expect, test } from '../../shared/check.mjs';
import { showScreen } from '../../shared/screen.mjs';

export const PROVES = ['client/src/body/BodyFigure.tsx'];
const show = async (page, props, options) => {
  await showScreen(page, { BodyFigure: '/src/body/BodyFigure.tsx' }, `h('main', null, h(BodyFigure, ${JSON.stringify(props)}), h('i', { style: { color: 'var(--load-5)' } }))`, options);
  await expect(page.getByRole('img')).toBeVisible();
};
/** The muscles whose regions have a dashed line. */
const dashed = (page) => page.locator('path[data-muscle]').evaluateAll((all) => all.filter((e) => getComputedStyle(e).strokeDasharray !== 'none').map((e) => e.dataset.muscle));
const NOTE = 'Dashed: lies underneath';

test('S-BODY-004-1 levels {rhomboids: 5}: a dashed area on the back and "Dashed: lies underneath"', async ({ page }) => {
  await show(page, { levels: { rhomboids: 5 } });
  expect(await dashed(page)).toEqual(['rhomboids', 'rhomboids']);
  await expect(page.getByText(NOTE)).toBeVisible();
  const area = page.locator('path[data-muscle="rhomboids"]').first();
  expect(await area.evaluate((e) => getComputedStyle(e).fill)).toBe(await page.locator('main > i').evaluate((e) => getComputedStyle(e).color));
  const box = await area.boundingBox();
  expect(box.x).toBeGreaterThan(page.viewportSize().width / 2);
  const top = await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.getAttribute('data-muscle'), [box.x + 2, box.y + 2]);
  expect(top, 'over the muscle that covers it').toBe('rhomboids');
});

test('S-BODY-004-1 chosen without load, and in Polish', async ({ page }) => {
  await show(page, { levels: {}, selected: 'rhomboids' }, { language: 'pl' });
  expect(await dashed(page)).toEqual(['rhomboids', 'rhomboids']);
  await expect(page.getByText('Linia przerywana: leży pod spodem')).toBeVisible();
});

test('S-BODY-004-2 levels {rectus-femoris: 5}: 0 dashed areas', async ({ page }) => {
  await show(page, { levels: { 'rectus-femoris': 5, rhomboids: 0 } });
  expect(await dashed(page)).toEqual([]);
  await expect(page.locator('path[data-muscle="rhomboids"]')).toHaveCount(0);
  await expect(page.getByText(NOTE)).toHaveCount(0);
  expect(await page.locator('path[data-muscle="rectus-femoris"]').count()).toBe(2);
  await show(page, { levels: { rhomboids: 1 } });
  await expect(page.getByText(NOTE)).toBeVisible();
});
