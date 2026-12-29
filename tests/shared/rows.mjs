// Rows of the phone's own database for checks, by the agreed names of client/src/core/db/model.ts; `more` changes any field.
const AT = '2026-12-01T10:00:00.000Z';
const times = { createdAt: AT, updatedAt: AT };

export const sessionPlan = (id, name, more = {}) => ({ id, name, archivedAt: null, ...times, ...more });
export const target = (id, more = {}) => ({ id, dropOf: null, kind: 'work', repsMin: 8, repsMax: 8, sec: null, kg: 80, rir: null, tempo: null, skipped: false, ...more });
/** An exercise of a plan with three sets. */
export const planItem = (id, name, exerciseId, more = {}) => ({
  id, planId: 'plan-a', order: 0, name, exerciseId, keepUnlinked: false, targets: [1, 2, 3].map((n) => target(`${id}-${n}`)), setsGiven: true, loadKind: 'total', perSide: false, restSec: 90,
  group: null, roundRestSec: null, rule: null, archivedAt: null, ...times, ...more,
});
export const session = (id, day, more = {}) => ({
  id, planId: 'plan-a', status: 'completed', plannedFor: null, startedAt: `${day}T09:00:00.000Z`, finishedAt: `${day}T10:00:00.000Z`, ...times, cycleId: null, placeId: null, restEndsAt: null, planCopy: null, ownItems: null, ...more,
});
/** One set done, 8 × 80 kg. */
export const setRecord = (id, day, exerciseId, more = {}) => ({
  id, sessionId: `s-${day}`, itemId: 'item', exerciseId, name: exerciseId ?? 'Typed', order: 0, setNo: 1, kind: 'work', dropOf: null, target: null, reps: 8, sec: null, kg: 80, rir: null, loadKind: 'total', perSide: false,
  restSec: null, day, doneAt: `${day}T09:10:00.000Z`, fromLog: null, setsGiven: true, origin: 'plan', ...more,
});
/** `count` sets of one exercise on one day. */
export const setsOn = (count, day, exerciseId, more = {}) => Array.from({ length: count }, (_, n) => setRecord(`${day}-${exerciseId ?? 'typed'}-${n}`, day, exerciseId, { setNo: n + 1, ...more }));
