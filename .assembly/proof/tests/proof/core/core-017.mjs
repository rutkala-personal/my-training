// CORE-017: a log of v1 as set records (agreed names of client/src/core/db/model.ts). setNo counts from 1. name and order come from the item of the log,
// also when it is archived; exerciseId is null, perSide false, dropOf null. timeSec becomes sec, weightKg kg; doneAt is completedAt.
// day: the phone's own day of completedAt, else of the session's finishedAt, else of its startedAt, else its plannedFor; when all are missing, of the log's createdAt.
import { expect, test } from '../../shared/check.mjs';

process.env.TZ = 'Europe/Warsaw';
export const PROVES = ['client/src/core/upgrade/logs.ts'];
const v1 = async () => (await import('../../shared/v1-data.ts')).makeV1();
const upgrade = async (data) => (await import('../../../client/src/core/upgrade/logs.ts')).upgradeLogs(data);
/** The rows of the first log after these changes of it and of its session. */
async function first(log, session = {}) {
  const data = await v1();
  const old = data.logs[0];
  Object.assign(old, { id: 'L1', sets: null, reps: null, weightKg: null, timeSec: null, restSec: null }, log);
  Object.assign(data.sessions.find((s) => s.id === old.sessionId), session);
  return { old, item: data.items.find((i) => i.id === old.itemId), rows: (await upgrade(data)).filter((r) => r.fromLog === old.id) };
}

test('S-CORE-017-1 log L1: sets 4, reps 8, weightKg 80: 4 rows L1-1 to L1-4, each reps 8, kg 80, fromLog "L1", target null', async () => {
  const { old, item, rows } = await first({ sets: 4, reps: 8, weightKg: 80, restSec: 90, completedAt: '2026-12-28T23:30:00.000Z' });
  expect(rows).toEqual([1, 2, 3, 4].map((n) => ({
    id: `L1-${n}`, sessionId: old.sessionId, itemId: old.itemId, exerciseId: null, name: item.name, order: item.order, setNo: n, kind: 'work', dropOf: null,
    target: null, reps: 8, sec: null, kg: 80, rir: null, loadKind: 'total', perSide: false, restSec: 90,
    day: '2026-12-29', doneAt: '2026-12-28T23:30:00.000Z', fromLog: 'L1', setsGiven: true, origin: 'plan',
  })));
});

test('S-CORE-017-2 log L9: sets null, reps 10: 1 row, setsGiven false', async () => {
  const { rows } = await first({ id: 'L9', reps: 10, timeSec: 30 });
  expect(rows.map((r) => [r.id, r.reps, r.sec, r.kg, r.setNo, r.setsGiven])).toEqual([['L9-1', 10, 30, null, 1, false]]);
});

test('S-CORE-017-1 the day when the log has no time of its own', async () => {
  const day = async (session) => (await first({ sets: 1, completedAt: null, createdAt: '2026-11-01T12:00:00.000Z' }, session)).rows[0]?.day;
  const all = { finishedAt: '2026-12-10T23:30:00.000Z', startedAt: '2026-12-08T12:00:00.000Z', plannedFor: '2026-12-07' };
  expect(await day(all)).toBe('2026-12-11');
  expect(await day({ ...all, finishedAt: null })).toBe('2026-12-08');
  expect(await day({ ...all, finishedAt: null, startedAt: null })).toBe('2026-12-07');
  expect(await day({ finishedAt: null, startedAt: null, plannedFor: null })).toBe('2026-11-01');
});

test('S-CORE-017-3 makeV1(): 9 different values of fromLog', async () => {
  const data = await v1();
  const rows = await upgrade(data);
  expect(new Set(rows.map((r) => r.fromLog)).size).toBe(9);
  expect(rows.length).toBe(data.logs.reduce((n, l) => n + (l.sets ?? 1), 0));
  expect(new Set(rows.map((r) => r.id)).size, 'every id once').toBe(rows.length);
  expect(data, 'the old document is not changed').toEqual(await v1());
});
