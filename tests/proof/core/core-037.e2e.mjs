// CORE-037: the app without a connection. Names stand in the agreed names of offline.ts. vite-plugin-pwa with generateSW: file sw.js, injectRegister null, registerType "prompt", no skipWaiting: a new version waits until the app was closed. Kept at the
// first visit: js, css, html, svg, json, webmanifest up to 6 MB, never /clips. Every navigation gets the kept index.html, except one with "?signin" in its address and every one below /cdn-cgi/, which go to the host: there Cloudflare shows the sign-in and takes its answer. The manifest: name and short_name my-training,
// display standalone, start_url and scope "/", background_color and theme_color as the light --bg of theme.css, the icon icon.svg (sizes "any"); useCredentials true. startOffline also looks for a new version each time the app comes back into view.
// The check builds a copy of the product and serves it from a small host (tests/shared/host.mjs).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '../../shared/check.mjs';
import { build, removeBuilds, serve, STARTS, visit } from '../../shared/host.mjs';

export const PROVES = ['vite.config.ts', 'client/src/core/offline.ts'];
test.describe.configure({ mode: 'default' }); // one build for all
let first, second, host;
const PLANK = 'client/public/catalog-037.json';
test.beforeAll(() => {
  test.setTimeout(180_000);
  first = build({ ...STARTS, [PLANK]: () => JSON.stringify('x'.repeat(5e6)) }, { 'clips/plank.mp4': 'film' });
  second = build({ ...STARTS, 'client/index.html': (text) => text.replace('<title>my-training</title>', '<title>my-training, new</title>') });
});
test.afterAll(removeBuilds);
test.beforeEach(async () => { host = await serve(first); });
test.afterEach(() => host.close());
const today = (page) => page.getByRole('heading', { name: 'Today', level: 1 });

test('S-CORE-037-1 network off, processor 4 times slower: "Today" after less than 2000 ms', async ({ page, browserName }) => {
  await visit(page, host);
  host.mode = 'off';
  if (browserName === 'chromium') await (await page.context().newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: 4 }); // only there can it be slowed down
  const times = [];
  for (let n = 0; n < 3; n += 1) {
    const start = Date.now();
    await page.goto(host.url);
    await expect(today(page)).toBeVisible();
    times.push(Date.now() - start);
  }
  expect(Math.min(...times), `${times} ms`).toBeLessThan(2000);
});

test('S-CORE-037-1 what is kept, and what is not', async ({ page }) => {
  await visit(page, host);
  const kept = await page.evaluate(async () => (await Promise.all((await caches.keys()).map(async (c) => (await (await caches.open(c)).keys()).map((r) => new URL(r.url).pathname)))).flat());
  for (const path of ['/index.html', '/icon.svg', '/catalog-037.json']) expect(kept).toContain(path);
  expect(kept.filter((p) => p.startsWith('/clips'))).toEqual([]);
  await page.goto(host.url);
  host.asked.length = 0;
  for (const path of ['/?signin', '/cdn-cgi/access/authorized?nonce=1', '/plans']) await page.goto(host.url + path);
  expect(host.asked.filter((p) => /signin|cdn-cgi|plans/.test(p)), 'the sign-in goes to the host').toEqual(['/?signin', '/cdn-cgi/access/authorized?nonce=1']);
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute('crossorigin', 'use-credentials');
  const css = readFileSync(new URL('../../../client/src/theme.css', import.meta.url), 'utf8');
  const bg = /--bg:\s*([^;]+);/.exec(css)[1].trim();
  const manifest = JSON.parse(readFileSync(join(first, new URL(await page.locator('link[rel="manifest"]').evaluate((l) => l.href)).pathname), 'utf8'));
  expect(manifest).toMatchObject({ name: 'my-training', short_name: 'my-training', display: 'standalone', start_url: '/', scope: '/', background_color: bg, theme_color: bg, icons: [{ sizes: 'any', type: 'image/svg+xml' }] });
});

test('S-CORE-037-2 new version found at set 2: the page is not loaded again; the new version runs after the app is opened again', async ({ page, context }) => {
  await visit(page, host);
  await page.goto(host.url);
  await page.evaluate(() => { window.here = true; });
  host.dist = second;
  await page.evaluate(async () => {
    const seen = await navigator.serviceWorker.ready;
    document.dispatchEvent(new Event('visibilitychange'));
    await new Promise((done) => { const look = () => (seen.waiting ? done() : setTimeout(look, 50)); look(); });
  });
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => [window.here, document.title])).toEqual([true, 'my-training']);
  const next = await context.newPage();
  await page.close();
  await next.waitForTimeout(500);
  host.mode = 'off';
  await next.goto(host.url);
  await expect(next).toHaveTitle('my-training, new');
});
