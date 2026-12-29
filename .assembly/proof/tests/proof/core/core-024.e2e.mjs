// CORE-024: the start of the data. All names and types stand in the agreed names of the file; `apply` is not part of this issue. v1 data lies in localStorage under STORAGE_KEY of
// client/src/core/storage.ts. An empty database without v1 data gets the meta rows version, user and settings of emptyAppData. An upgrade that fails leaves the database empty.
// Week sums are made again when there are set records and no sum. The day of today is the phone's own.
import { expect, test } from '../../shared/check.mjs';
import { showPart } from '../../shared/part.mjs';

export const PROVES = ['client/src/core/db/store.tsx'];
const KEY = 'my-training:data:v1';
const start = (page) => showPart(page, { 'StoreProvider, useStore': '/src/core/db/store.tsx' }, `h(StoreProvider, null, h(function Probe() {
  const s = useStore();
  window.store = s;
  (window.seen ??= []).push([s.status, s.allLoaded, s.data.setRecords.length]);
  return h('p', null, s.status, s.allLoaded ? ' all' : '');
}))`);
/** An empty page of the same address, where the phone can be prepared before the app starts. */
async function prepare(page, work, value) {
  await page.clock.setFixedTime(new Date('2026-12-29T12:00:00'));
  await showPart(page, {}, `h('p', null, 'empty')`);
  await expect(page.locator('#part p')).toHaveText('empty');
  await page.evaluate(work, value);
}
const shows = (page, text) => expect(page.locator('#part p')).toHaveText(text);
const v1 = async () => JSON.stringify((await import('../../shared/v1-data.ts')).makeV1());
/** One set a week from 2024 to 2026, stored by the app's own database. */
const threeYears = async ({ version }) => {
  const { openDatabase } = await import('/src/core/db/open.ts');
  const db = await openDatabase();
  const tx = db.transaction(['setRecords', 'meta'], 'readwrite');
  for (let n = 0, day = Date.UTC(2026, 11, 29); n < 156; n += 1, day -= 7 * 864e5) {
    void tx.objectStore('setRecords').put({ id: `r${n}`, sessionId: 's', itemId: 'i', exerciseId: 'barbell-squat', name: 'Squat', order: 0, setNo: 1, kind: 'work', dropOf: null, target: null, reps: 5, sec: null, kg: 100, rir: null, loadKind: 'total', perSide: false, restSec: null, day: new Date(day).toISOString().slice(0, 10), doneAt: null, fromLog: null, setsGiven: true, origin: 'plan' });
  }
  void tx.objectStore('meta').put({ key: 'version', value: version });
  await tx.done;
  db.close();
};

test('S-CORE-024-1 makeV1() in localStorage: status "ready", data.sessions has 7 rows', async ({ page }) => {
  const text = await v1();
  await prepare(page, ([key, value]) => localStorage.setItem(key, value), [KEY, text]);
  await start(page);
  await shows(page, 'ready all');
  const read = () => page.evaluate(() => [window.store.data.sessions.length, window.store.data.setRecords.length, window.store.weekSums.length > 0, window.seen[0][0]]);
  expect(await read()).toEqual([7, 25, true, 'loading']);
  expect(await page.evaluate((key) => localStorage.getItem(key), KEY), 'the text of v1 stays').toBe(text);
  await start(page);
  await shows(page, 'ready all');
  expect((await read())[0], 'not a second time').toBe(7);
});

test('S-CORE-024-2 sets from 2024 to 2026: ready with 56 days, then allLoaded true with all sets', async ({ page }) => {
  await prepare(page, threeYears, { version: { version: 2, minReader: 2 } });
  await start(page);
  await shows(page, 'ready all');
  const seen = await page.evaluate(() => window.seen);
  expect(seen.find(([status]) => status === 'ready')).toEqual(['ready', false, 9]);
  expect(seen.at(-1)).toEqual(['ready', true, 156]);
  expect(await page.evaluate(() => window.store.weekSums.length), 'missing sums are made again').toBe(156);
});

test('S-CORE-024-1 a new phone, and one that is opened again', async ({ page }) => {
  await prepare(page, () => {});
  await start(page);
  await shows(page, 'ready all');
  const user = await page.evaluate(() => window.store.data.user.id);
  await page.evaluate(() => window.store.reload());
  await shows(page, 'ready all');
  expect(await page.evaluate(() => [window.store.data.user.id, window.store.data.version])).toEqual([user, 2]);
});

test('S-CORE-024-2 data that cannot be opened is left alone', async ({ page }) => {
  await prepare(page, threeYears, { version: { version: 4, minReader: 4 } });
  await start(page);
  await shows(page, 'too-new');
  expect(await page.evaluate(async () => [await window.store.db.count('setRecords'), await window.store.db.count('weekSums')])).toEqual([156, 0]);
  await page.context().addInitScript(() => { IDBFactory.prototype.open = () => { throw new Error('refused'); }; });
  await start(page);
  await shows(page, 'no-database');
});

test('S-CORE-024-1 v1 data that is damaged', async ({ page }) => {
  await prepare(page, (key) => localStorage.setItem(key, '{"version":1}'), KEY);
  await start(page);
  await shows(page, 'upgrade-failed');
  expect(await page.evaluate(async (key) => [window.store.reason, await window.store.db.count('sessions'), localStorage.getItem(key)], KEY)).toEqual(['damaged', 0, '{"version":1}']);
});
