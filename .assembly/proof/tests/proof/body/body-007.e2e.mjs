// BODY-007: a tap on the figure, with nearest() of client/src/body/nearest.ts. Its rings come from the drawn regions, mirrored copies too, hidden ones only while they are drawn; a region is a path
// of curves with one "M" for each ring, so points are taken along it (getPointAtLength). The border of a tapped muscle stays until `selected` changes. Only regions of the tapped view count.
import { expect, test } from '../../shared/check.mjs';
import { showScreen } from '../../shared/screen.mjs';

export const PROVES = ['client/src/body/BodyFigure.tsx'];
const show = async (page, props, onPick = 'onPick: (id) => window.picked.push(id),') => {
  await showScreen(page, { BodyFigure: '/src/body/BodyFigure.tsx' }, `(window.picked = [], h('main', null, h(BodyFigure, { ${onPick} ...${JSON.stringify(props)} }), h('p', { style: { marginTop: 100 } }, 'far away')))`);
  await expect(page.getByRole('img')).toBeVisible();
};
const picked = (page) => page.evaluate(() => window.picked);
/** Taps beside the middle of the n-th region of a muscle, by screen pixels. */
async function tap(page, id, { n = 0, right = 0, down = 0 } = {}) {
  const box = await page.locator(`path[data-muscle="${id}"]`).nth(n).boundingBox();
  await page.touchscreen.tap(box.x + box.width / 2 + right, box.y + box.height / 2 + down);
}
const border = (page, id) => page.locator(`path[data-muscle="${id}"]`).evaluateAll((all) => all.map((e) => { const s = getComputedStyle(e); return `${s.stroke} ${s.strokeWidth}`; }));

test('S-BODY-007-1 tap in the middle of the left lat: onPick("latissimus-dorsi"), border on both sides', async ({ page }) => {
  await show(page, { levels: {} });
  const [without] = await border(page, 'latissimus-dorsi');
  await tap(page, 'latissimus-dorsi');
  expect(await picked(page)).toEqual(['latissimus-dorsi']);
  await expect.poll(() => border(page, 'latissimus-dorsi')).not.toContain(without);
  const [left, right] = await border(page, 'latissimus-dorsi');
  expect(left).toBe(right);
  await tap(page, 'mid-chest', { n: 1 });
  expect(await picked(page), 'the mirrored side of the other view').toEqual(['latissimus-dorsi', 'mid-chest']);
  await expect.poll(() => border(page, 'latissimus-dorsi')).toEqual([without, without]);
});

test('S-BODY-007-1 beside a muscle, over a hidden one, and far from all', async ({ page }) => {
  await show(page, { levels: { rhomboids: 3 } });
  const lowest = 'tibialis-anterior';
  const { height } = await page.locator(`path[data-muscle="${lowest}"]`).first().boundingBox();
  await tap(page, lowest, { down: height / 2 + 15 });
  await tap(page, 'rhomboids');
  expect(await picked(page)).toEqual([lowest, 'rhomboids']);
  await tap(page, lowest, { down: height / 2 + 60 });
  expect((await picked(page)).length).toBe(2);
  await show(page, { levels: {} });
  await tap(page, 'middle-trapezius');
  expect(await picked(page), 'a hidden muscle that is not drawn').toEqual(['middle-trapezius']);
});

test('S-BODY-007-2 tap: no change', async ({ page }) => {
  await show(page, { levels: {} });
  await tap(page, 'mid-chest');
  expect(await picked(page)).toEqual(['mid-chest']);
  await show(page, { levels: {} }, '');
  const before = await page.locator('main').innerHTML();
  await tap(page, 'mid-chest');
  await page.waitForTimeout(100);
  expect(await page.locator('main').innerHTML()).toBe(before);
});
