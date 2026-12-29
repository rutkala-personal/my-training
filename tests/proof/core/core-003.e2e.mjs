// CORE-003: the page can be zoomed and has an icon.
import { expect, test } from '../../shared/check.mjs';

export const PROVES = ['client/index.html', 'client/public/icon.svg'];

test('S-CORE-003-1 meta name viewport: "width=device-width, initial-scale=1, viewport-fit=cover"', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('meta[name=viewport]')).toHaveAttribute('content', 'width=device-width, initial-scale=1, viewport-fit=cover');
  await expect(page).toHaveTitle('my-training');
});

test('S-CORE-003-2 GET /icon.svg: status 200, type image/svg+xml', async ({ page, request }) => {
  await page.goto('/');
  const address = await page.locator('link[rel=icon]').getAttribute('href');
  expect(address).toBe('/icon.svg');
  const answer = await request.get(address);
  expect(answer.status()).toBe(200);
  expect(answer.headers()['content-type']).toContain('image/svg+xml');
  expect(await answer.text()).toContain('<svg');
});
