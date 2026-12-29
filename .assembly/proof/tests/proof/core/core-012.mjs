// CORE-012: the database of the phone. openDatabase() gives the open database of idb; close() ends it. META is { version: 'version', user: 'user',
// settings: 'settings', beforeUpgrade: 'before-upgrade' }, the keys of the store meta, whose rows are { key, ... }. A database is made empty.
// Whatever stops the opening, thrown or answered, the promise is rejected with an Error whose message is "no-database".
import 'fake-indexeddb/auto';
import { expect, test } from '../../shared/check.mjs';

export const PROVES = ['client/src/core/db/open.ts'];
const load = () => import('../../../client/src/core/db/open.ts');
const STORES = ['meta', 'sessionPlans', 'planItems', 'blocks', 'cycles', 'sessions', 'setRecords', 'weekSums', 'notes', 'ownExercises', 'exerciseEdits', 'places', 'suggestions', 'swaps'];

test('S-CORE-012-1 openDatabase(): 14 stores; setRecords has the indexes day and exerciseId', async () => {
  const { openDatabase, META } = await load();
  const db = await openDatabase();
  try {
    expect([db.name, db.version]).toEqual(['my-training', 1]);
    expect([...db.objectStoreNames].sort()).toEqual([...STORES].sort());
    const tx = db.transaction(STORES);
    const keys = Object.fromEntries(STORES.map((s) => [s, tx.objectStore(s).keyPath]));
    expect(keys).toEqual({ ...Object.fromEntries(STORES.map((s) => [s, 'id'])), exerciseEdits: 'exerciseId', meta: 'key', weekSums: 'key' });
    const indexes = Object.fromEntries(STORES.map((s) => [s, [...tx.objectStore(s).indexNames].sort()]).filter(([, names]) => names.length));
    expect(indexes).toEqual({ setRecords: ['day', 'exerciseId'], weekSums: ['week'] });
    expect(['day', 'exerciseId'].map((i) => tx.objectStore('setRecords').index(i).keyPath)).toEqual(['day', 'exerciseId']);
    expect(tx.objectStore('weekSums').index('week').keyPath).toBe('week');
    for (const s of STORES) expect(await db.count(s), s).toBe(0);
    expect(META).toEqual({ version: 'version', user: 'user', settings: 'settings', beforeUpgrade: 'before-upgrade' });
  } finally {
    db.close();
  }
});

test('S-CORE-012-1 what was stored is there when it is opened again', async () => {
  const { openDatabase } = await load();
  const first = await openDatabase();
  await first.put('places', { id: 'h1', name: 'Room', equipment: [] });
  first.close();
  const again = await openDatabase();
  expect(await again.get('places', 'h1')).toEqual({ id: 'h1', name: 'Room', equipment: [] });
  again.close();
});

test('S-CORE-012-2 indexedDB.open throws: the promise is rejected with the message "no-database"', async () => {
  const { openDatabase } = await load();
  const real = globalThis.indexedDB;
  const set = (value) => Object.defineProperty(globalThis, 'indexedDB', { value, configurable: true, writable: true });
  try {
    set({ open() { throw new Error('refused'); } });
    await expect(openDatabase()).rejects.toThrow(/^no-database$/);
    set(undefined);
    await expect(openDatabase()).rejects.toThrow(/^no-database$/);
    set(real);
    const newer = await new Promise((done) => { const r = real.open('my-training', 9); r.onsuccess = () => done(r.result); });
    newer.close(); // a later app left version 9: the browser answers with an error
    await expect(openDatabase()).rejects.toThrow(/^no-database$/);
  } finally {
    set(real);
  }
});
