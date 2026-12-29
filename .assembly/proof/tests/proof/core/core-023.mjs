// CORE-023: hard sets and kilograms of each exercise and week (WeekSum in the agreed names of client/src/core/db/open.ts). weekOf(day) is the Monday.
// The week of a record is that of its day. The key of the shared row without a link is "<week>/" with nothing behind it. kg adds nothing for sets
// whose kilograms are null. The rows of sumsFor are sorted by key. rebuildWeekSums(db) puts them into weekSums in place of all that was there, in one change.
import 'fake-indexeddb/auto';
import { expect, test } from '../../shared/check.mjs';

export const PROVES = ['client/src/core/week-sums.ts'];
const load = () => import('../../../client/src/core/week-sums.ts');
const record = (id, more = {}) => ({ id, sessionId: 's', itemId: 'i', exerciseId: 'barbell-squat', name: 'Squat', order: 0, setNo: 1, kind: 'work', dropOf: null, target: null, reps: 8, sec: null, kg: 80, rir: null, loadKind: 'total', perSide: false, restSec: null, day: '2026-12-29', doneAt: null, fromLog: null, setsGiven: true, origin: 'plan', ...more });
const WEEK = [record('r1', { kind: 'warmup', kg: 60, reps: 5 }), record('r2'), record('r3', { day: '2026-12-28' }), record('r4', { day: '2027-01-03' })];
const SUM = { key: '2026-12-28/barbell-squat', week: '2026-12-28', exerciseId: 'barbell-squat', hardSets: 3, kg: 2220 };

test('S-CORE-023-1 warmup 60 kg × 5, three times 80 kg × 8: {key: "2026-12-28/barbell-squat", hardSets: 3, kg: 2220}', async () => {
  const { sumsFor } = await load();
  expect(sumsFor(WEEK)).toEqual([SUM]);
  expect(sumsFor([])).toEqual([]);
});

test('S-CORE-023-1 other weeks, other exercises and sets without a link have rows of their own', async () => {
  const { sumsFor } = await load();
  const more = [record('a', { day: '2026-12-27' }), record('b', { exerciseId: 'chin-up', loadKind: 'assisted' }), record('c', { exerciseId: null, name: 'One' }), record('d', { exerciseId: null, name: 'Two', kg: null })];
  expect(sumsFor([...more, ...WEEK])).toEqual([
    { key: '2026-12-21/barbell-squat', week: '2026-12-21', exerciseId: 'barbell-squat', hardSets: 1, kg: 640 },
    { key: '2026-12-28/', week: '2026-12-28', exerciseId: null, hardSets: 2, kg: 640 },
    SUM,
    { key: '2026-12-28/chin-up', week: '2026-12-28', exerciseId: 'chin-up', hardSets: 1, kg: 0 },
  ]);
});

test('S-CORE-023-2 2026-12-27 and 2026-12-28: "2026-12-21" and "2026-12-28"', async () => {
  const { weekOf } = await load();
  expect([weekOf('2026-12-27'), weekOf('2026-12-28')]).toEqual(['2026-12-21', '2026-12-28']);
  expect([weekOf('2027-01-01'), weekOf('2027-03-28'), weekOf('2027-03-29'), weekOf('2028-03-01')]).toEqual(['2026-12-28', '2027-03-22', '2027-03-29', '2028-02-28']);
});

test('S-CORE-023-1 rebuildWeekSums(db) makes all rows again', async () => {
  const { rebuildWeekSums } = await load();
  const db = await (await import('../../../client/src/core/db/open.ts')).openDatabase();
  for (const r of WEEK) await db.put('setRecords', r);
  await db.put('weekSums', { key: '2020-01-06/gone', week: '2020-01-06', exerciseId: 'gone', hardSets: 9, kg: 9 });
  await db.put('weekSums', { ...SUM, hardSets: 1 });
  await rebuildWeekSums(db);
  expect(await db.getAll('weekSums')).toEqual([SUM]);
  expect(await db.count('setRecords')).toBe(4);
  db.close();
});
