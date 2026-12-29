// CORE-025: the new data as a v1 document. toV1(data) returns TrainingData of client/src/core/model.ts with version 1. Item gets the optional field
// exerciseId?: string | null there. For an item sets is the number of its targets that are no warm-up and own no dropOf (setsGiven false: null), the other values come from
// the first such target, reps from repsMin. The id of a log is fromLog, else the id of its first row; rows are taken by setNo. completedAt is doneAt of the first row,
// createdAt and updatedAt are doneAt, else those of the session. A note on a set belongs to the log of that set. A row with dropOf counts as no set of its own.
import { expect, test } from '../../shared/check.mjs';

export const PROVES = ['client/src/core/db/v1-view.ts', 'client/src/core/model.ts'];
const view = async (data) => (await import('../../../client/src/core/db/v1-view.ts')).toV1(data);
/** makeV1() and its upgrade as AppData. */
async function both() {
  const v1 = (await import('../../shared/v1-data.ts')).makeV1();
  const { user, ...lists } = (await import('../../../client/src/core/upgrade/plans.ts')).upgradePlans(v1);
  const setRecords = (await import('../../../client/src/core/upgrade/logs.ts')).upgradeLogs(v1);
  const data = { ...(await import('../../../client/src/core/db/model.ts')).emptyAppData('2026-12-29T08:00:00.000Z'), user, ...lists, setRecords };
  return { v1, data };
}
const plain = (list) => list.map(({ exerciseId, ...x }) => ({ ...x, ...('archivedAt' in x && { archivedAt: x.archivedAt ?? null }) }));
const untimed = (list) => list.map(({ createdAt, updatedAt, ...x }) => x).sort((a, b) => (a.id < b.id ? -1 : 1));

test('S-CORE-025-1 toV1(upgrade of makeV1()): plans, items, sessions, logs and notes equal makeV1() in id and values', async () => {
  const { v1, data } = await both();
  const back = await view(data);
  const full = (list) => list.map((x) => ({ ...x, archivedAt: x.archivedAt ?? null }));
  expect([back.version, back.user]).toEqual([1, v1.user]);
  expect(back.plans).toEqual(full(v1.plans));
  expect(plain(back.items)).toEqual(full(v1.items));
  expect(back.items.every((i) => i.exerciseId === null)).toBe(true);
  expect(back.sessions).toEqual(v1.sessions);
  expect(untimed(back.logs)).toEqual(untimed(v1.logs));
  expect(back.notes).toEqual(v1.notes);
});

test('S-CORE-025-1 rows that did not come from v1', async () => {
  const { v1, data } = await both();
  const [first] = data.setRecords;
  const session = v1.sessions.find((s) => s.status === 'in-progress');
  const item = data.planItems.find((i) => i.planId === session.planId);
  const row = (n, more) => ({ ...first, id: `new-${n}`, sessionId: session.id, itemId: item.id, fromLog: null, setNo: n, setsGiven: true, reps: 5, sec: null, kg: 100, restSec: 90, doneAt: '2026-12-29T10:00:00.000Z', ...more });
  data.setRecords.push(row(4, { kind: 'drop', dropOf: 'new-3', kg: 50 }), row(3, { kg: 105 }), row(2), row(1, { kind: 'warmup', kg: 40 }));
  item.exerciseId = 'barbell-squat';
  item.targets = [{ ...item.targets[0], id: 'w', kind: 'warmup', kg: 20 }, { ...item.targets[0], id: 'a', repsMin: 6, repsMax: 8, kg: 70 }, { ...item.targets[0], id: 'b' }];
  item.setsGiven = true;
  data.notes.push({ id: 'n', targetType: 'log', targetId: 'new-3', text: 'Hard', createdAt: '', updatedAt: '' });
  const back = await view(data);
  const log = back.logs.find((l) => l.sessionId === session.id && l.itemId === item.id);
  expect(log).toMatchObject({ sets: 2, reps: 5, weightKg: 100, timeSec: null, restSec: 90, completedAt: '2026-12-29T10:00:00.000Z' });
  expect(back.logs.length).toBe(v1.logs.length + 1);
  expect(back.notes.at(-1).targetId).toBe(log.id);
  expect(back.items.find((i) => i.id === item.id)).toMatchObject({ exerciseId: 'barbell-squat', sets: 2, reps: 6, weightKg: 70 });
});
