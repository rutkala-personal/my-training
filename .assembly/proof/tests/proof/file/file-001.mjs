// FILE-001: the export. makeExport(data, beforeUpgrade, now) and exportName(now) take now as a Date; exportedAt is its ISO text, the name has the phone's own day.
// minReader is that of data. data is the AppData that readAll gives, unchanged. Writing settings.lastExportAt is the work of FILE-004.
import 'fake-indexeddb/auto';
import { expect, test } from '../../shared/check.mjs';

process.env.TZ = 'Europe/Warsaw';
export const PROVES = ['client/src/files/export.ts'];
const load = () => import('../../../client/src/files/export.ts');
const NOW = new Date('2026-12-28T23:30:00.000Z');
const LISTS = ['sessionPlans', 'planItems', 'blocks', 'cycles', 'sessions', 'setRecords', 'notes', 'ownExercises', 'exerciseEdits', 'places', 'suggestions', 'swaps'];
/** A database with n rows in the n-th list. */
async function filled() {
  const db = await (await import('../../../client/src/core/db/open.ts')).openDatabase();
  for (const [i, store] of LISTS.entries()) {
    for (let n = 0; n <= i; n += 1) await db.put(store, { [store === 'exerciseEdits' ? 'exerciseId' : 'id']: `${store}-${n}`, ...(store === 'setRecords' && { day: `20${10 + n}-01-01`, exerciseId: 'barbell-squat' }) });
  }
  await db.put('meta', { key: 'settings', value: { language: 'pl', placeId: null, lastExportAt: null, startedAt: null, groupLines: { lats: 12 } } });
  return (await import('../../../client/src/core/db/read.ts')).readAll(db);
}

test('S-FILE-001-1 makeExport(readAll(db)): every list has the same number of rows', async () => {
  const { makeExport } = await load();
  const data = await filled();
  const file = JSON.parse(JSON.stringify(makeExport(data, '{"version":1}', NOW)));
  expect(LISTS.map((l) => file.data[l].length)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  expect(file).toEqual({ app: 'my-training', version: 2, minReader: 2, exportedAt: '2026-12-28T23:30:00.000Z', data: JSON.parse(JSON.stringify(data)), beforeUpgrade: '{"version":1}' });
  expect(file.data.settings.groupLines).toEqual({ lats: 12 });
  expect(makeExport(data, null, NOW).beforeUpgrade).toBe(null);
});

test('S-FILE-001-2 exerciseId "barbell-squat": the id is in, instructions are not', async () => {
  const { makeExport } = await load();
  const text = JSON.stringify(makeExport(await filled(), null, NOW));
  expect(text).toContain('"barbell-squat"');
  expect(text).not.toContain('instructions');
});

test('S-FILE-001-1 the name of the file', async () => {
  const { exportName } = await load();
  expect(exportName(NOW)).toBe('my-training-2026-12-29.json');
});
