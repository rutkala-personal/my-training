// CORE-027: which screen is open. The first route is { screen: "today" }. open(route) adds an entry to the history of the browser
// (the route is its state), back() does what the back key does. A page that is loaded again starts at "today";
// this first entry gets its state before the screen is painted (useLayoutEffect), so that nothing opened early is overwritten.
// All names and types stand in the agreed names of client/src/core/route.tsx.
import { expect, test } from '../../shared/check.mjs';
import { showPart } from '../../shared/part.mjs';

export const PROVES = ['client/src/core/route.tsx'];
const show = (page) => showPart(page, { 'RouteProvider, useRoute': '/src/core/route.tsx' },
  `h(RouteProvider, null, h(function Probe() { const r = useRoute(); window.nav = r; return h('p', null, JSON.stringify(r.route)); }))`);
const now = async (page) => JSON.parse(await page.locator('#part p').textContent());
const open = (page, route) => page.evaluate((r) => window.nav.open(r), route);
const isOn = (page, screen) => expect(page.locator('#part p')).toContainText(`"screen":"${screen}"`);

test('S-CORE-027-1 open exercise, open muscle, history.back() twice: route.screen is "atlas"', async ({ page }) => {
  await show(page);
  await isOn(page, 'today');
  const address = page.url();
  await open(page, { screen: 'atlas' });
  await isOn(page, 'atlas');
  await open(page, { screen: 'exercise', id: 'barbell-squat', from: 'atlas' });
  await isOn(page, 'exercise');
  await open(page, { screen: 'muscle', id: 'rectus-femoris', with: { filter: { muscle: 'vasti' } } });
  await isOn(page, 'muscle');
  expect(await now(page)).toEqual({ screen: 'muscle', id: 'rectus-femoris', with: { filter: { muscle: 'vasti' } } });
  await page.evaluate(() => history.back());
  await isOn(page, 'exercise');
  expect(await now(page)).toEqual({ screen: 'exercise', id: 'barbell-squat', from: 'atlas' });
  await page.evaluate(() => history.back());
  await isOn(page, 'atlas');
  expect(page.url(), 'the address stays the same').toBe(address);
});

test('S-CORE-027-1 back() goes one screen back, and another screen can follow', async ({ page }) => {
  await show(page);
  await isOn(page, 'today');
  await open(page, { screen: 'plan' });
  await isOn(page, 'plan');
  await open(page, { screen: 'block', id: 'b1' });
  await isOn(page, 'block');
  await page.evaluate(() => window.nav.back());
  await isOn(page, 'plan');
  await open(page, { screen: 'history' });
  await isOn(page, 'history');
  await page.evaluate(() => window.nav.back());
  await isOn(page, 'plan');
});
