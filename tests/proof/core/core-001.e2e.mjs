// CORE-001: the stand-ins for what v1 took from the platform it was built on.
import { expect, test } from '../../shared/check.mjs';
import { DEV, showPart } from '../../shared/part.mjs';

export const PROVES = ['client/src/ui/platform.tsx'];
const FROM = '/src/ui/platform.tsx';

test('S-CORE-001-1 <QueryClientProvider client={spaceQueryClient}>Hello</QueryClientProvider>: the page text is "Hello"', async ({ page }) => {
  await showPart(page, { 'QueryClientProvider, spaceQueryClient': FROM }, `h(QueryClientProvider, { client: spaceQueryClient }, 'Hello')`);
  await expect(page.locator('#part')).toHaveText('Hello');
  // Asked again until it fits: the development server may load the page a second time.
  await expect.poll(() => page.locator('#part').innerHTML()).toBe('Hello');
});

test('S-CORE-001-2 SafeAreaTopScrim backgroundColor "red": position fixed, height env(safe-area-inset-top)', async ({ page }) => {
  await showPart(page, { SafeAreaTopScrim: FROM }, `h(SafeAreaTopScrim, { backgroundColor: 'red' })`);
  const strip = page.locator('#part > *');
  await expect(strip).toHaveCSS('position', 'fixed');
  await expect(strip).toHaveCSS('background-color', 'rgb(255, 0, 0)');
  expect(await strip.evaluate((e) => [e.style.height, e.style.top])).toEqual(['env(safe-area-inset-top)', '0px']);
});

test('the client for the old server is empty and asks nobody', async ({ page }) => {
  const asked = [];
  page.on('request', (r) => { if (!r.url().startsWith(DEV)) asked.push(r.url()); });
  await showPart(page, { createActionClient: FROM }, `JSON.stringify(createActionClient())`);
  await expect(page.locator('#part')).toHaveText('{}');
  expect(asked).toEqual([]);
});
