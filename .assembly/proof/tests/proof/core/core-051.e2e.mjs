// CORE-051: save first, then show. save(db, change) is a promise like write (CORE-013): one transaction, rejected when anything fails; `change` never names weekSums. A sum whose
// week and exercise have no set left is removed. apply(change) stands in the agreed names of store.tsx; calls that follow each other at once are all kept, in their order.
import { expect, test } from '../../shared/check.mjs';
import { showPart } from '../../shared/part.mjs';

export const PROVES = ['client/src/core/db/save.ts', 'client/src/core/db/store.tsx'];
const record = (id, more = {}) => ({ id, sessionId: 's', itemId: 'i', exerciseId: null, name: 'Squat', order: 0, setNo: 1, kind: 'work', dropOf: null, target: null, reps: 5, sec: null, kg: 100, rir: null, loadKind: 'total', perSide: false, restSec: null, day: '2026-07-08', doneAt: null, fromLog: null, setsGiven: true, origin: 'plan', ...more });
async function start(page) {
  await showPart(page, { 'StoreProvider, useStore': '/src/core/db/store.tsx' }, `h(StoreProvider, null, h(function Probe() {
    const s = useStore();
    window.store = s;
    return h('p', null, s.status + (s.allLoaded ? ' all ' : ' ') + s.data.setRecords.length);
  }))`);
  await shows(page, 'ready all 0');
}
const shows = (page, text) => expect(page.locator('#part p')).toHaveText(text);
const apply = (page, change) => page.evaluate((c) => window.store.apply(c), change);
const stored = (page, store) => page.evaluate((s) => window.store.db.getAll(s), store);
/** From now on the store `name` refuses its next row. */
const refuseOnce = (page, name) => page.evaluate((store) => {
  const real = IDBObjectStore.prototype.put;
  IDBObjectStore.prototype.put = function (...args) {
    if (this.name !== store) return real.apply(this, args);
    IDBObjectStore.prototype.put = real;
    throw new DOMException('full', 'QuotaExceededError');
  };
}, name);

test('S-CORE-051-1 apply fails, apply again works: false, then true; one row', async ({ page }) => {
  await start(page);
  const change = { put: { setRecords: [record('r1')] } };
  await refuseOnce(page, 'setRecords');
  expect(await apply(page, change)).toBe(false);
  await shows(page, 'ready all 0');
  expect(await stored(page, 'setRecords')).toEqual([]);
  expect(await apply(page, change)).toBe(true);
  await shows(page, 'ready all 1');
  expect(await stored(page, 'setRecords')).toEqual([record('r1')]);
  await refuseOnce(page, 'weekSums');
  expect(await apply(page, { put: { setRecords: [record('r2')] } }), 'the sums belong to the same save').toBe(false);
  expect((await stored(page, 'setRecords')).length).toBe(1);
});

test('S-CORE-051-2 2026-07-08 from null to barbell-squat: weekSums of that week has barbell-squat', async ({ page }) => {
  await start(page);
  await apply(page, { put: { setRecords: [record('r1'), record('r2', { exerciseId: 'barbell-squat', day: '2026-07-06' })] } });
  const sum = (exerciseId, hardSets) => ({ key: `2026-07-06/${exerciseId ?? ''}`, week: '2026-07-06', exerciseId, hardSets, kg: hardSets * 500 });
  expect(await stored(page, 'weekSums')).toEqual([sum(null, 1), sum('barbell-squat', 1)]);
  await apply(page, { put: { setRecords: [record('r1', { exerciseId: 'barbell-squat' })] } });
  expect(await stored(page, 'weekSums')).toEqual([sum('barbell-squat', 2)]);
  expect(await page.evaluate(() => window.store.weekSums)).toEqual([sum('barbell-squat', 2)]);
  await apply(page, { remove: { setRecords: ['r2'] } });
  expect(await stored(page, 'weekSums')).toEqual([sum('barbell-squat', 1)]);
  await shows(page, 'ready all 1');
});

test('S-CORE-051-1 lists, settings and calls that follow each other', async ({ page }) => {
  await start(page);
  const both = await page.evaluate(() => Promise.all(['a', 'b'].map((id) => window.store.apply({ put: { places: [{ id, name: id, equipment: [] }] } }))));
  expect(both).toEqual([true, true]);
  await apply(page, { put: { places: [{ id: 'a', name: 'Home', equipment: [] }], exerciseEdits: [{ exerciseId: 'e', muscles: null, checkedAt: null }] } });
  await page.evaluate(() => window.store.apply({ put: { meta: [{ key: 'settings', value: { ...window.store.data.settings, language: 'pl' } }] } }));
  await apply(page, { remove: { places: ['b'] } });
  await expect.poll(() => page.evaluate(() => { const d = window.store.data; return [d.places.map((p) => p.name), d.exerciseEdits.length, d.settings.language]; })).toEqual([['Home'], 1, 'pl']);
  await page.evaluate(() => window.store.reload());
  await expect.poll(() => page.evaluate(() => [window.store.status, window.store.data.places.length, window.store.data.settings.language])).toEqual(['ready', 1, 'pl']);
});
