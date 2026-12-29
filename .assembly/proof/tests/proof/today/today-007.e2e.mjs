// TODAY-007: Screens calls keepClips(clipsNeeded(data)) once the store is ready, after the first screen is drawn (an effect), and again only when the list of ids is another one. Nothing on the screen speaks of it. No other file calls keepClips.
// The check builds the product with a small catalogue and clips, and serves it from a small host (tests/shared/host.mjs).
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CATALOG, CLIP, STILL } from '../../shared/catalog.mjs';
import { expect, test } from '../../shared/check.mjs';
import { bring, v2File } from '../../shared/files.mjs';
import { build, removeBuilds, serve } from '../../shared/host.mjs';
import { planItem, sessionPlan } from '../../shared/rows.mjs';

export const PROVES = ['client/src/today/Screens.tsx'];
test.describe.configure({ mode: 'default' }); // one build for all
const IDS = CATALOG.exercises.filter((e) => e.clip).map((e) => e.id);
const { exercises, muscles, groups, figure } = CATALOG;
const json = (name, value) => [`client/public/catalog/${name}.json`, () => JSON.stringify(value)];
let host;
test.beforeAll(async () => {
  test.setTimeout(120_000);
  host = await serve(build(Object.fromEntries([json('exercises', exercises), json('muscles', { muscles, groups }), json('figure', figure)]), Object.fromEntries(IDS.flatMap((id) => [[`clips/${id}.mp4`, CLIP], [`clips/${id}.webp`, STILL]]))));
});
test.afterAll(() => { host.close(); removeBuilds(); });
test.beforeEach(() => { host.mode = 'on'; });
const stored = (page) => page.evaluate(async () => (await (await caches.open('clips')).keys()).length);
const button = (page, name) => page.getByRole('button', { name, exact: true });
/** A phone with one plan of the 6 exercises that have a clip. */
async function open(page) {
  await page.goto(host.url);
  await bring(page, v2File({ sessionPlans: [sessionPlan('plan-a', 'All')], planItems: IDS.map((id, n) => planItem(`i${n}`, n ? id : 'Squat', id, { order: n })) }));
  await expect.poll(() => stored(page)).toBe(12);
}

test('S-TODAY-007-1 network off, open barbell-squat: the clip plays; 12 files are stored', async ({ page }) => {
  expect(IDS.length).toBe(6);
  await open(page);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await page.reload();
  host.mode = 'off';
  await page.reload();
  await button(page, 'Plan').click();
  await button(page, 'Squat').click();
  await expect(page.getByRole('heading', { name: 'Barbell Squat', level: 1 })).toBeVisible();
  await expect.poll(() => page.locator('video').evaluate((v) => v.readyState >= 2 && !v.error)).toBe(true);
  expect(await stored(page)).toBe(12);
});

test('S-TODAY-007-2 remove "Squat": 10 files are stored', async ({ page }) => {
  await open(page);
  await button(page, 'Plan').click();
  await button(page, 'Edit plan All').click();
  await button(page, 'Remove exercise 1').click();
  await button(page, 'Save changes').click();
  await expect.poll(() => stored(page)).toBe(10);
  host.asked.length = 0;
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Today', level: 1 })).toBeVisible();
  await page.waitForTimeout(500);
  expect(host.asked.filter((p) => p.startsWith('/clips')), 'nothing is loaded twice').toEqual([]);
});

test('S-TODAY-007-2 it is the only place', () => {
  const SRC = fileURLToPath(new URL('../../../client/src/', import.meta.url));
  expect(readdirSync(SRC, { recursive: true }).filter((f) => /\.tsx?$/.test(f) && /keepClips\(/.test(readFileSync(join(SRC, f), 'utf8')))
    .map((f) => f.replaceAll('\\', '/')).sort()).toEqual(['core/clips.ts', 'today/Screens.tsx']);
});
