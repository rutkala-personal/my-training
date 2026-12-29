// CORE-049: clips on the phone. Names and the store stand in the agreed names of the file. keepClips first removes the files of other exercises, then loads the missing ones with fetch, one after the other; what is stored already is not loaded again. Only
// an answer with status 200 that is no page (content-type text/html is the start page or the sign-in) is stored; anything else is left out and the rest goes on, and a later call tries it again. While navigator.connection.saveData is true, nothing is
// loaded and nothing removed. A second call while the first still runs: the first stops after its present file. A plan is not deleted when its archivedAt is null, and the same for its exercises.
import { expect, test } from '../../shared/check.mjs';
import { DEV, showPart } from '../../shared/part.mjs';
import { planItem, sessionPlan } from '../../shared/rows.mjs';

export const PROVES = ['client/src/core/clips.ts'];
const SIX = ['barbell-squat', 'inverted-row', 'pullups', 'seated-cable-rows', 'one-arm-dumbbell-row', 'dumbbell-bench-press'];
const FOUR = ['plank', 'dips', 'lunge', 'curl'];
/** An empty page; answers holds what the host says to a path that is not all right. */
async function start(page, { save = false } = {}) {
  const phone = { asked: [], now: 0, most: 0, answers: {} };
  await page.addInitScript((on) => Object.defineProperty(navigator, 'connection', { value: { saveData: on }, configurable: true }), save);
  await page.route(`${DEV}/clips/*`, async (route) => {
    const { pathname } = new URL(route.request().url());
    phone.asked.push(pathname);
    phone.most = Math.max(phone.most, phone.now += 1);
    await new Promise((done) => setTimeout(done, 20));
    phone.now -= 1;
    return route.fulfill(phone.answers[pathname] ?? { contentType: pathname.endsWith('.mp4') ? 'video/mp4' : 'image/webp', body: pathname });
  });
  await showPart(page, { '* as clips': '/src/core/clips.ts' }, `(window.clips = clips, h('p', null, 'ready'))`);
  await expect(page.getByText('ready')).toBeVisible();
  return phone;
}
const keep = (page, ids) => page.evaluate((list) => window.clips.keepClips(list), ids);
const stored = (page) => page.evaluate(async () => (await (await caches.open('clips')).keys()).map((r) => new URL(r.url).pathname).sort());
const files = (ids) => ids.flatMap((id) => [`/clips/${id}.mp4`, `/clips/${id}.webp`]).sort();

test('S-CORE-049-1 keepClips of 6 ids: 12 files are stored', async ({ page }) => {
  const phone = await start(page);
  await keep(page, SIX);
  expect(await stored(page)).toEqual(files(SIX));
  expect((await stored(page)).length).toBe(12);
  expect(phone.most, 'one after the other').toBe(1);
  await keep(page, SIX);
  expect(phone.asked.length, 'not loaded again').toBe(12);
  expect(await page.evaluate(async () => (await (await caches.open('clips')).match('/clips/pullups.mp4')).text())).toBe('/clips/pullups.mp4');
});

test('S-CORE-049-2 keepClips of 4 ids: 8 files are stored', async ({ page }) => {
  await start(page);
  await keep(page, SIX);
  await keep(page, FOUR);
  expect(await stored(page)).toEqual(files(FOUR));
  await page.evaluate(() => Promise.all([window.clips.keepClips(['barbell-squat', 'pullups', 'plank']), window.clips.keepClips(['dips'])]));
  expect(await stored(page), 'the last list counts').toEqual(files(['dips']));
  await page.evaluate(() => window.clips.removeAllClips());
  expect(await stored(page)).toEqual([]);
});

test('S-CORE-049-1 answers that are no clip are not stored', async ({ page }) => {
  const phone = await start(page);
  phone.answers = { '/clips/plank.mp4': { status: 404, body: '' }, '/clips/dips.mp4': { contentType: 'text/html; charset=utf-8', body: '<h1>Sign in</h1>' } };
  await keep(page, FOUR);
  expect(await stored(page)).toEqual(files(FOUR).filter((f) => !(f in phone.answers)));
  phone.answers = {};
  await keep(page, FOUR);
  expect(await stored(page)).toEqual(files(FOUR));
});

test('S-CORE-049-2 "Save data" on the phone', async ({ page }) => {
  const phone = await start(page, { save: true });
  await page.evaluate(async () => (await caches.open('clips')).put('/clips/old.mp4', new Response('x')));
  await keep(page, SIX);
  expect([phone.asked, await stored(page)]).toEqual([[], ['/clips/old.mp4']]);
});

test('S-CORE-049-1 the exercises of all plans', async ({ page }) => {
  await start(page);
  const gone = { archivedAt: '2026-12-02T10:00:00.000Z' };
  const data = { sessionPlans: [sessionPlan('plan-a', 'A'), sessionPlan('plan-b', 'B'), sessionPlan('plan-c', 'C', gone)],
    planItems: [planItem('4', 'Dips', 'dips', { planId: 'plan-b' }), planItem('2', 'Pull', 'pullups', { order: 1 }), planItem('1', 'Squat', 'barbell-squat'), planItem('3', 'Typed', null, { order: 2 }), planItem('5', 'Squat', 'barbell-squat', { planId: 'plan-b', order: 1 }), planItem('6', 'Mine', 'own-1', { order: 3 }), planItem('7', 'Old', 'plank', { order: 4, ...gone }), planItem('8', 'Old plan', 'curl', { planId: 'plan-c' })] };
  expect(await page.evaluate((d) => window.clips.clipsNeeded(d), data)).toEqual(['barbell-squat', 'pullups', 'dips']);
});
