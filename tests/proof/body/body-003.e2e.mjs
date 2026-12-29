// BODY-003: the figure. All names stand in the agreed names of the file. It takes the figure and the names from useCatalog and draws nothing before the catalogue is ready.
// The one element with role "img" holds both views; an <svg> inside it has aria-hidden. Its name (aria-label): the title, then ". Most load: " and the three muscles with the highest step above 0, highest first, equal ones in the
// order of the catalogue, their names with a small first letter. In Polish "Ciało, przód i tył. Najwięcej obciążenia: ". Without load only the title. "Front" and "Back" are "Przód" and "Tył".
import { expect, test } from '../../shared/check.mjs';
import { showScreen } from '../../shared/screen.mjs';

export const PROVES = ['client/src/body/BodyFigure.tsx'];
const show = async (page, props, options) => {
  await showScreen(page, { BodyFigure: '/src/body/BodyFigure.tsx' }, `h('main', null, h(BodyFigure, ${JSON.stringify(props)}), ...[0, 1, 2, 3, 4, 5].map((n) => h('i', { id: 'load-' + n, style: { color: 'var(--load-' + n + ')' } })), h('p', null, 'below'))`, options);
  await expect(page.getByRole('img')).toBeVisible();
};
const fill = (shape) => shape.evaluate((e) => getComputedStyle(e).fill);
const load = (page, n) => page.locator(`#load-${n}`).evaluate((e) => getComputedStyle(e).color);

test('S-BODY-003-1 levels {rectus-femoris: 5}: the shape and its mirrored copy have the colour --load-5', async ({ page }) => {
  for (const mode of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme: mode });
    await show(page, { levels: { 'rectus-femoris': 5, vasti: 2 } });
    const thighs = page.locator('path[data-muscle="rectus-femoris"]');
    await expect(thighs).toHaveCount(2);
    for (const thigh of await thighs.all()) expect(await fill(thigh)).toBe(await load(page, 5));
    expect(await fill(page.locator('path[data-muscle="vasti"]').first())).toBe(await load(page, 2));
    expect(await fill(page.locator('path[data-muscle="gastrocnemius"]').first())).toBe(await load(page, 0));
  }
});

test('S-BODY-003-1 both views side by side, each mirrored at its middle', async ({ page }) => {
  await show(page, { levels: {} });
  const at = async (id) => {
    const [a, b] = await Promise.all([0, 1].map((n) => page.locator(`path[data-muscle="${id}"]`).nth(n).boundingBox()));
    return { y: [a.y, b.y], middle: (a.x + b.x + b.width) / 2, apart: Math.abs(a.x - b.x) };
  };
  const [front, other, back] = [await at('upper-chest'), await at('biceps-brachii'), await at('gluteus-maximus')];
  expect(front.y[0]).toBeCloseTo(front.y[1], 1);
  expect(front.middle, 'one middle for the whole view').toBeCloseTo(other.middle, 1);
  expect(front.apart).toBeGreaterThan(20);
  const { width } = page.viewportSize();
  expect(front.middle).toBeLessThan(width / 2);
  expect(back.middle).toBeGreaterThan(width / 2);
  const words = await Promise.all(['Front', 'Back'].map((w) => page.getByText(w, { exact: true }).boundingBox()));
  expect(words[0].x).toBeLessThan(words[1].x);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'fits the phone').toBe(true);
});

test('S-BODY-003-2 levels of latissimus-dorsi 5, mid-chest 4, biceps-brachii 3: "Body, front and back. Most load: latissimus dorsi, mid chest, biceps"', async ({ page }) => {
  const levels = { 'gluteus-maximus': 1, 'biceps-brachii': 3, 'mid-chest': 4, 'latissimus-dorsi': 5 };
  const named = (name) => expect(page.getByRole('img', { name, exact: true })).toBeVisible();
  await show(page, { levels });
  await named('Body, front and back. Most load: latissimus dorsi, mid chest, biceps');
  await show(page, { levels, title: 'Week 2' });
  await named('Week 2. Most load: latissimus dorsi, mid chest, biceps');
  await show(page, { levels: { 'mid-chest': 0 } });
  await named('Body, front and back');
  await show(page, { levels: { vasti: 2, 'rectus-femoris': 2 } }, { language: 'pl' });
  await named('Ciało, przód i tył. Najwięcej obciążenia: prosty uda, vasti (pl)');
  await expect(page.getByText('Przód', { exact: true })).toBeVisible();
  await expect(page.getByText('Tył', { exact: true })).toBeVisible();
});

test('S-BODY-003-1 the chosen muscle has a border on both sides', async ({ page }) => {
  await show(page, { levels: {}, selected: 'mid-chest' });
  const border = (id, n) => page.locator(`path[data-muscle="${id}"]`).nth(n).evaluate((e) => { const s = getComputedStyle(e); return `${s.stroke} ${s.strokeWidth}`; });
  const [left, right, other] = [await border('mid-chest', 0), await border('mid-chest', 1), await border('upper-chest', 0)];
  expect(left).toBe(right);
  expect(left).not.toBe(other);
  expect(left).not.toMatch(/none/);
});
