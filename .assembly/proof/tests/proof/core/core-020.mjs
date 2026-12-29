// CORE-020: upgradeFromText(db, text). counts are those of the v1 document: { plans, exercises, sessions, logs, sets, notes }; sets is the sum of the
// sets of its logs, a log without a number adds none. Written are the lists of upgradePlans and upgradeLogs, and in the store meta the rows version
// { version: 2, minReader: 2 }, user, settings (those of emptyAppData, unless a row is there) and before-upgrade (the text).
// reason: the reason of readV1; the first difference of compareUpgrade; or "not-saved" when the write fails. When the second comparison, after reading
// back, finds a difference, what was written is removed again. upgradeFromText starts from an empty database and does not make week sums.
import 'fake-indexeddb/auto';
import { vi } from 'vitest';
import { expect, test } from '../../shared/check.mjs';

export const PROVES = ['client/src/core/upgrade/run.ts'];
const COMPARE = '../../../client/src/core/upgrade/compare.ts';
const text = async (change = () => {}) => {
  const v1 = (await import('../../shared/v1-data.ts')).makeV1();
  change(v1);
  return JSON.stringify(v1);
};
/** A fresh database and upgradeFromText; `answers` are what compareUpgrade says, call after call, in place of the real one. */
async function start(answers) {
  vi.resetModules();
  if (answers) vi.doMock(COMPARE, () => ({ compareUpgrade: () => answers.shift() ?? [] }));
  else vi.doUnmock(COMPARE);
  globalThis.indexedDB = new IDBFactory();
  const { upgradeFromText } = await import('../../../client/src/core/upgrade/run.ts');
  const db = await (await import('../../../client/src/core/db/open.ts')).openDatabase();
  return { db, upgradeFromText };
}
const rows = async (db) => {
  let sum = 0;
  for (const store of db.objectStoreNames) sum += await db.count(store);
  return sum;
};

test('S-CORE-020-1 upgradeFromText(db, JSON.stringify(makeV1())): ok true; meta before-upgrade equals the text; 7 sessions', async () => {
  const { db, upgradeFromText } = await start();
  const given = await text();
  expect(await upgradeFromText(db, given)).toEqual({ ok: true, counts: { plans: 3, exercises: 7, sessions: 7, logs: 9, sets: 24, notes: 4 } });
  expect(await db.get('meta', 'before-upgrade')).toEqual({ key: 'before-upgrade', value: given });
  expect(await db.get('meta', 'version')).toEqual({ key: 'version', value: { version: 2, minReader: 2 } });
  expect((await db.get('meta', 'user')).value).toEqual(JSON.parse(given).user);
  expect((await db.get('meta', 'settings')).value).toMatchObject({ language: null, startedAt: null });
  const counts = await Promise.all(['sessionPlans', 'planItems', 'sessions', 'setRecords', 'notes'].map((s) => db.count(s)));
  expect(counts).toEqual([3, 7, 7, 25, 4]);
});

test('S-CORE-020-2 compareUpgrade returns ["log L4 is missing"]: {ok: false, reason: "log L4 is missing"}, all stores empty', async () => {
  const before = await start([['log L4 is missing', 'log L5 is missing']]);
  expect(await before.upgradeFromText(before.db, await text())).toEqual({ ok: false, reason: 'log L4 is missing' });
  expect(await rows(before.db)).toBe(0);
  const later = await start([[], ['log L4 is missing']]);
  expect(await later.upgradeFromText(later.db, await text())).toEqual({ ok: false, reason: 'log L4 is missing' });
  expect(await rows(later.db), 'found after reading back').toBe(0);
});

test('S-CORE-020-2 a text that cannot be read changes nothing', async () => {
  const { db, upgradeFromText } = await start();
  expect(await upgradeFromText(db, 'no json')).toEqual({ ok: false, reason: 'not-v1' });
  expect(await upgradeFromText(db, await text((d) => { d.logs[0].itemId = 'x'; }))).toEqual({ ok: false, reason: 'damaged' });
  expect(await upgradeFromText(db, await text((d) => { d.version = 3; }))).toEqual({ ok: false, reason: 'newer' });
  expect(await rows(db)).toBe(0);
});

test('S-CORE-020-2 a write that fails changes nothing', async () => {
  const { db, upgradeFromText } = await start();
  const real = IDBObjectStore.prototype.put;
  IDBObjectStore.prototype.put = function (...args) {
    if (this.name === 'notes') throw new DOMException('full', 'QuotaExceededError');
    return real.apply(this, args);
  };
  try {
    expect(await upgradeFromText(db, await text())).toEqual({ ok: false, reason: 'not-saved' });
  } finally {
    IDBObjectStore.prototype.put = real;
  }
  expect(await rows(db)).toBe(0);
});
