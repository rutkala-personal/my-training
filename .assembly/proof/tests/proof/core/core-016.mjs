// CORE-016: plans, sessions and notes of v1 in the form of version 2 (agreed names of client/src/core/db/model.ts).
// The ids of the targets of an exercise are "<item id>-1", "<item id>-2" and so on. timeSec becomes sec, weightKg becomes kg. A target without
// a value has null there; rir, tempo and dropOf are null, skipped is false. loadKind is total; perSide and keepUnlinked are false;
// group, roundRestSec and rule are null; fromItemId is left out. archivedAt stays, a missing one becomes null. The order of the lists stays.
import { expect, test } from '../../shared/check.mjs';

export const PROVES = ['client/src/core/upgrade/plans.ts'];
const v1 = async () => (await import('../../shared/v1-data.ts')).makeV1();
const upgrade = async (data) => (await import('../../../client/src/core/upgrade/plans.ts')).upgradePlans(data);
const first = async (more) => {
  const data = await v1();
  Object.assign(data.items[0], { sets: null, reps: null, weightKg: null, timeSec: null, restSec: null }, more);
  return { old: data.items[0], item: (await upgrade(data)).planItems[0] };
};
const target = (id, more) => ({ id, dropOf: null, kind: 'work', repsMin: null, repsMax: null, sec: null, kg: null, rir: null, tempo: null, skipped: false, ...more });

test('S-CORE-016-1 sets 4, reps 8, weightKg 80, restSec 120: 4 targets {kind work, repsMin 8, repsMax 8, kg 80}, setsGiven true, restSec 120', async () => {
  const { old, item } = await first({ sets: 4, reps: 8, weightKg: 80, restSec: 120 });
  expect(item).toEqual({
    id: old.id, planId: old.planId, order: old.order, name: old.name, exerciseId: null, keepUnlinked: false,
    targets: [1, 2, 3, 4].map((n) => target(`${old.id}-${n}`, { repsMin: 8, repsMax: 8, kg: 80 })), setsGiven: true,
    loadKind: 'total', perSide: false, restSec: 120, group: null, roundRestSec: null, rule: null,
    archivedAt: old.archivedAt ?? null, createdAt: old.createdAt, updatedAt: old.updatedAt,
  });
});

test('S-CORE-016-2 sets null, reps 8: 1 target, setsGiven false', async () => {
  const { old, item } = await first({ reps: 8 });
  expect([item.targets, item.setsGiven]).toEqual([[target(`${old.id}-1`, { repsMin: 8, repsMax: 8 })], false]);
  const seconds = await first({ sets: 2, timeSec: 45 });
  expect(seconds.item.targets).toEqual([1, 2].map((n) => target(`${old.id}-${n}`, { sec: 45 })));
  const nothing = await first({});
  expect([nothing.item.targets.length, nothing.item.setsGiven]).toEqual([1, false]);
});

test('S-CORE-016-3 makeV1(): 3 sessionPlans, 7 planItems, 7 sessions, 4 notes, same ids', async () => {
  const data = await v1();
  const now = await upgrade(data);
  expect(Object.keys(now).sort()).toEqual(['notes', 'planItems', 'sessionPlans', 'sessions', 'user']);
  expect([now.sessionPlans.length, now.planItems.length, now.sessions.length, now.notes.length]).toEqual([3, 7, 7, 4]);
  const ids = (list) => list.map((x) => x.id);
  expect([ids(now.sessionPlans), ids(now.planItems), ids(now.sessions), ids(now.notes)]).toEqual([ids(data.plans), ids(data.items), ids(data.sessions), ids(data.notes)]);
  expect(now.sessionPlans).toEqual(data.plans.map((p) => ({ ...p, archivedAt: p.archivedAt ?? null })));
  expect(now.sessions).toEqual(data.sessions.map((s) => ({ ...s, cycleId: null, placeId: null, restEndsAt: null, planCopy: null, ownItems: null })));
  expect(now.notes).toEqual(data.notes.map((n) => (n.targetType === 'log' ? { ...n, targetId: `${n.targetId}-1` } : n)));
  expect(now.user).toEqual(data.user);
  expect(data, 'the old document is not changed').toEqual(await v1());
});
