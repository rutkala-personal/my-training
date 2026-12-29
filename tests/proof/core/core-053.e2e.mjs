// CORE-053: clips from the phone. A rule of generateSW (runtimeCaching) for the addresses below /clips/: a file that lies in the Cache Storage under the name "clips" (each under its address, /clips/<id>.mp4 and /clips/<id>.webp) is answered from there,
// also in parts (rangeRequests of workbox); any other comes from the host, which sends the whole file with 200 also when a part is asked for, as Cloudflare does; handlerWillRespond cuts the part (206, 416 beyond the end), because an iPhone plays nothing else. It is never put into a store, also not by the rule itself (cacheWillUpdate that gives null). core/clips.ts alone fills that store (CORE-049). clientsClaim: the rule holds from the first visit on.
import { expect, test } from '../../shared/check.mjs';
import { build, removeBuilds, serve, STARTS, visit } from '../../shared/host.mjs';

export const PROVES = ['vite.config.ts'];
test.describe.configure({ mode: 'default' }); // one build for all
let dist, host;
const FILM = Array.from({ length: 100 }, (_, n) => String(n % 10)).join('');
test.beforeAll(() => { test.setTimeout(120_000); dist = build(STARTS, { 'clips/pullups.mp4': FILM, 'clips/pullups.webp': 'picture', 'clips/plank.mp4': 'plank' }); });
test.afterAll(removeBuilds);
test.beforeEach(async ({ page }) => {
  host = await serve(dist);
  await visit(page, host);
  await page.waitForFunction(() => navigator.serviceWorker.controller); // the page is under the offline store at its first visit already
});
test.afterEach(() => host.close());
const get = (page, path, headers = {}) => page.evaluate(async ([p, h]) => { try { const r = await fetch(p, { headers: h }); return [r.status, await r.text(), r.headers.get('content-range')]; } catch { return 'no answer'; } }, [path, headers]);
const keep = (page, ...paths) => page.evaluate(async (list) => { const store = await caches.open('clips'); for (const p of list) await store.put(p, await fetch(p, { cache: 'no-store' })); }, paths);
const stored = (page) => page.evaluate(async () => (await (await caches.open('clips')).keys()).map((r) => new URL(r.url).pathname));

test('S-CORE-053-1 network off, /clips/pullups.mp4: status 200, or 206 for a part', async ({ page }) => {
  await keep(page, '/clips/pullups.mp4', '/clips/pullups.webp');
  host.mode = 'off';
  expect(await get(page, '/clips/pullups.mp4')).toEqual([200, FILM, null]);
  expect(await get(page, '/clips/pullups.mp4', { Range: 'bytes=0-1' })).toEqual([206, '01', 'bytes 0-1/100']);
  expect(await get(page, '/clips/pullups.mp4', { Range: 'bytes=95-' })).toEqual([206, '56789', 'bytes 95-99/100']);
  expect(await get(page, '/clips/pullups.webp')).toEqual([200, 'picture', null]);
  expect(await get(page, '/clips/plank.mp4')).toBe('no answer');
});

test('S-CORE-053-2 /clips/plank.mp4: the store "clips" has no plank', async ({ page }) => {
  await keep(page, '/clips/pullups.mp4');
  expect(await get(page, '/clips/plank.mp4')).toEqual([200, 'plank', null]);
  expect((await get(page, '/clips/plank.mp4', { Range: 'bytes=1-2' }))).toEqual([206, 'la', 'bytes 1-2/5']);
  expect(await get(page, '/clips/plank.mp4', { Range: 'bytes=3-' })).toEqual([206, 'nk', 'bytes 3-4/5']);
  expect((await get(page, '/clips/plank.mp4', { Range: 'bytes=9-' }))[0]).toBe(416);
  await page.waitForTimeout(300);
  expect(await stored(page)).toEqual(['/clips/pullups.mp4']);
  host.asked.length = 0;
  await get(page, '/clips/pullups.mp4');
  expect(host.asked, 'a stored clip does not ask the host').toEqual([]);
});
