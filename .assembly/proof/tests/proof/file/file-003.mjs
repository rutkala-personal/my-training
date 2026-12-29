// FILE-003: replacing everything. replaceAll(db, data, beforeUpgrade) and eraseAll(db) are promises that are rejected when anything fails; then the database is as before.
// Each is one single read-write transaction with durability strict. The store meta then has version, user and settings of data, and before-upgrade only when beforeUpgrade is not null.
import 'fake-indexeddb/auto';
import { expect, test } from '../../shared/check.mjs';

export const PROVES = ['client/src/files/replace.ts'];
const load = () => import('../../../client/src/files/replace.ts');
const NOW = '2026-12-29T08:00:00.000Z';
const TEXT = '{"version":1}';
const record = (id) => ({ id, sessionId: 's2', itemId: 'i', exerciseId: 'barbell-squat', name: 'Squat', order: 0, setNo: 1, kind: 'work', dropOf: null, target: null, reps: 8, sec: null, kg: 80, rir: null, loadKind: 'total', perSide: false, restSec: null, day: '2026-12-29', doneAt: NOW, fromLog: null, setsGiven: true, origin: 'plan' });
const all = async (db) => Object.fromEntries(await Promise.all([...db.objectStoreNames].map(async (s) => [s, await db.getAll(s)])));
/** A database that is in use, and new data for it. */
async function used() {
  globalThis.indexedDB = new IDBFactory();
  const db = await (await import('../../../client/src/core/db/open.ts')).openDatabase();
  await db.put('sessions', { id: 's1' });
  await db.put('places', { id: 'h1', name: 'Room', equipment: [] });
  await db.put('weekSums', { key: '2020-01-06/gone', week: '2020-01-06', exerciseId: 'gone', hardSets: 9, kg: 9 });
  await db.put('meta', { key: 'before-upgrade', value: 'old text' });
  const data = { ...(await import('../../../client/src/core/db/model.ts')).emptyAppData(NOW), sessions: [{ id: 's2' }], setRecords: [record('r1'), record('r2')], notes: [{ id: 'n1', text: 'Good' }] };
  return { db, data };
}
/** Runs `use` while the store notes refuses rows and transactions are counted. */
async function watched(failing, use) {
  const [put, transaction] = [IDBObjectStore.prototype.put, IDBDatabase.prototype.transaction];
  const started = [];
  IDBObjectStore.prototype.put = function (...args) {
    if (failing && this.name === 'notes') throw new DOMException('full', 'QuotaExceededError');
    return put.apply(this, args);
  };
  IDBDatabase.prototype.transaction = function (stores, mode, options) {
    if (mode === 'readwrite') started.push(options?.durability);
    return transaction.call(this, stores, mode, options);
  };
  try {
    await use();
  } finally {
    IDBObjectStore.prototype.put = put;
    IDBDatabase.prototype.transaction = transaction;
  }
  return started;
}

test('S-FILE-003-1 an error at the store notes: sessions as before', async () => {
  const { replaceAll } = await load();
  const { db, data } = await used();
  const before = await all(db);
  await watched(true, () => expect(replaceAll(db, data, TEXT)).rejects.toBeTruthy());
  expect((await db.getAll('sessions'))).toEqual([{ id: 's1' }]);
  expect(await all(db)).toEqual(before);
});

test('S-FILE-003-2 replaceAll with the text: meta before-upgrade equals the text', async () => {
  const { replaceAll } = await load();
  const { db, data } = await used();
  expect(await watched(false, () => replaceAll(db, data, TEXT))).toEqual(['strict']);
  expect(await db.get('meta', 'before-upgrade')).toEqual({ key: 'before-upgrade', value: TEXT });
  const now = await all(db);
  expect([now.sessions, now.setRecords.length, now.notes, now.places]).toEqual([[{ id: 's2' }], 2, data.notes, []]);
  expect(now.weekSums).toEqual([{ key: '2026-12-28/barbell-squat', week: '2026-12-28', exerciseId: 'barbell-squat', hardSets: 2, kg: 1280 }]);
  expect(now.meta.filter((m) => m.key !== 'before-upgrade')).toEqual([{ key: 'settings', value: data.settings }, { key: 'user', value: data.user }, { key: 'version', value: { version: 2, minReader: 2 } }]);
  await replaceAll(db, data, null);
  expect(await db.get('meta', 'before-upgrade')).toBe(undefined);
});

test('S-FILE-003-1 eraseAll(db) empties every store', async () => {
  const { eraseAll } = await load();
  const { db } = await used();
  expect(await watched(false, () => eraseAll(db))).toEqual(['strict']);
  expect(Object.values(await all(db)).flat()).toEqual([]);
});
