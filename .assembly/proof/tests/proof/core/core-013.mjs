// CORE-013: write(db, change), one transaction for one change (agreed names of client/src/core/db/write.ts and open.ts).
// A change without rows is done at once and starts no transaction. Only the stores the change names are opened.
import 'fake-indexeddb/auto';
import { expect, test } from '../../shared/check.mjs';

export const PROVES = ['client/src/core/db/write.ts'];
const session = (id) => ({ id, planId: null, status: 'finished', plannedFor: null, startedAt: null, finishedAt: null, createdAt: '', updatedAt: '', cycleId: null, placeId: null, restEndsAt: null, planCopy: null, ownItems: null });
const record = (id, more = {}) => ({ id, sessionId: 'a', itemId: 'i', exerciseId: null, name: 'Squat', order: 0, setNo: 1, kind: 'work', day: '2026-12-29', ...more });

/** Runs `use` with an empty database, write, and the list of transactions that were started. */
async function withDb(use) {
  const { write } = await import('../../../client/src/core/db/write.ts');
  const { openDatabase } = await import('../../../client/src/core/db/open.ts');
  const db = await openDatabase();
  const started = [];
  const real = IDBDatabase.prototype.transaction;
  try {
    for (const store of db.objectStoreNames) await db.clear(store);
    IDBDatabase.prototype.transaction = function (stores, mode, options) {
      started.push({ stores: [stores].flat().sort(), mode, durability: options?.durability });
      return real.call(this, stores, mode, options);
    };
    await use(db, write, started);
  } finally {
    IDBDatabase.prototype.transaction = real;
    db.close();
  }
}

test('S-CORE-013-1 put sessions [a] and setRecords [a row without id]: rejected; sessions has 0 rows', () => withDb(async (db, write) => {
  const { id, ...without } = record('x');
  await expect(write(db, { put: { sessions: [session('a')], setRecords: [without] } })).rejects.toBeTruthy();
  expect([await db.count('sessions'), await db.count('setRecords')]).toEqual([0, 0]);
}));

test('S-CORE-013-1 what a failed change would remove stays', () => withDb(async (db, write) => {
  await write(db, { put: { sessions: [session('a'), session('b')] } });
  await expect(write(db, { remove: { sessions: ['a'] }, put: { notes: [{ text: 'no id' }] } })).rejects.toBeTruthy();
  expect(await db.getAllKeys('sessions')).toEqual(['a', 'b']);
  await expect(write(db, { remove: { sessions: ['a'] }, put: { notes: [{ id: 'n', text: () => 'a function cannot be stored' }] } })).rejects.toBeTruthy();
  expect(await db.getAllKeys('sessions')).toEqual(['a', 'b']);
}));

test('S-CORE-013-2 put setRecords [s1]: durability "strict", setRecords has 1 row', () => withDb(async (db, write, started) => {
  await write(db, { put: { setRecords: [record('s1')] } });
  expect(started).toEqual([{ stores: ['setRecords'], mode: 'readwrite', durability: 'strict' }]);
  expect(await db.getAll('setRecords')).toEqual([record('s1')]);
}));

test('S-CORE-013-2 a change of many kinds is one transaction', () => withDb(async (db, write, started) => {
  await db.put('setRecords', record('s1', { reps: 5 }));
  await db.put('exerciseEdits', { exerciseId: 'e1', muscles: null, checkedAt: null });
  started.length = 0;
  await write(db, { put: { sessions: [session('a')], setRecords: [record('s1', { reps: 8 }), record('s2')] }, remove: { exerciseEdits: ['e1'], setRecords: ['s1', 'not there'] } });
  expect(started).toEqual([{ stores: ['exerciseEdits', 'sessions', 'setRecords'], mode: 'readwrite', durability: 'strict' }]);
  expect((await db.getAll('setRecords')).map((r) => [r.id, r.reps])).toEqual([['s1', 8], ['s2', undefined]]);
  expect([await db.count('sessions'), await db.count('exerciseEdits')]).toEqual([1, 0]);
  started.length = 0;
  await write(db, {});
  expect(started).toEqual([]);
}));
