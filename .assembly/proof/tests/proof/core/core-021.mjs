// CORE-021: back to the day of the upgrade. bringBack(db) answers like upgradeFromText (CORE-020), saveCopy(db) { ok: true, text }.
// Kept are the copy itself and the language of the settings; all other stores and settings are as after the first upgrade, weekSums is empty.
// When anything fails, the database stays as it was before the call.
import 'fake-indexeddb/auto';
import { expect, test } from '../../shared/check.mjs';

export const PROVES = ['client/src/core/upgrade/bring-back.ts'];
const load = () => import('../../../client/src/core/upgrade/bring-back.ts');
async function fresh() {
  globalThis.indexedDB = new IDBFactory();
  return (await import('../../../client/src/core/db/open.ts')).openDatabase();
}
/** Everything in the database. */
const all = async (db) => Object.fromEntries(await Promise.all([...db.objectStoreNames].map(async (s) => [s, await db.getAll(s)])));
/** An upgraded app that was used afterwards. */
async function used() {
  const db = await fresh();
  const text = JSON.stringify((await import('../../shared/v1-data.ts')).makeV1());
  await (await import('../../../client/src/core/upgrade/run.ts')).upgradeFromText(db, text);
  const first = await all(db);
  const [session] = first.sessions;
  for (const id of ['new-1', 'new-2']) await db.put('sessions', { ...session, id });
  await db.put('setRecords', { ...first.setRecords[0], id: 'new-set', sessionId: 'new-1', fromLog: null });
  await db.put('setRecords', { ...first.setRecords[1], reps: 99 });
  await db.delete('sessionPlans', first.sessionPlans[2].id);
  await db.put('weekSums', { key: '2026-12-28/e', week: '2026-12-28', exerciseId: 'e', hardSets: 1, kg: 1 });
  await db.put('places', { id: 'h1', name: 'Room', equipment: [] });
  await db.put('meta', { key: 'settings', value: { language: 'pl', placeId: 'h1', lastExportAt: '2026-12-29T08:00:00.000Z', startedAt: null, groupLines: { lats: 12 } } });
  return { db, text, first };
}

test('S-CORE-021-1 bringBack(db): 7 sessions, the 2 new ones are gone', async () => {
  const { bringBack, saveCopy } = await load();
  const { db, text, first } = await used();
  expect(await db.count('sessions')).toBe(9);
  expect(await bringBack(db)).toMatchObject({ ok: true, counts: { sessions: 7, logs: 9 } });
  const now = await all(db);
  expect(now.sessions.length).toBe(7);
  const settings = now.meta.find((m) => m.key === 'settings');
  expect(settings.value).toEqual({ language: 'pl', placeId: null, lastExportAt: null, startedAt: null, groupLines: {} });
  settings.value.language = null; // the language is the only thing that stays
  expect(now).toEqual(first);
  expect(await saveCopy(db)).toEqual({ ok: true, text });
});

test('S-CORE-021-1 a write that fails leaves the app as it was', async () => {
  const { bringBack } = await load();
  const { db } = await used();
  const before = await all(db);
  const real = IDBObjectStore.prototype.put;
  IDBObjectStore.prototype.put = function (...args) {
    if (this.name === 'notes') throw new DOMException('full', 'QuotaExceededError');
    return real.apply(this, args);
  };
  try {
    expect((await bringBack(db)).ok).toBe(false);
  } finally {
    IDBObjectStore.prototype.put = real;
  }
  expect(await all(db)).toEqual(before);
});

test('S-CORE-021-2 bringBack(db): {ok: false, reason: "no-copy"}', async () => {
  const { bringBack, saveCopy } = await load();
  const db = await fresh();
  await db.put('places', { id: 'h1', name: 'Room', equipment: [] });
  expect(await bringBack(db)).toEqual({ ok: false, reason: 'no-copy' });
  expect(await saveCopy(db)).toEqual({ ok: false, reason: 'no-copy' });
  expect(await db.count('places'), 'nothing is cleared').toBe(1);
});
