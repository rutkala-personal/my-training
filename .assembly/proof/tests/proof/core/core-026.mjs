// CORE-026: what a v1 screen changed, as a Change (agreed names of client/src/core/db/write.ts). before and after are v1 documents, before is toV1(data).
// Only what differs is in the change; without a difference it is {}, and a store without rows is left out. New plans, exercises, sessions, notes and logs get the form that
// CORE-016 and CORE-017 give them (ids of targets "<item id>-1", of rows "<log id>-1"). An exercise whose sets, reps, weightKg or timeSec changed gets new targets; else its targets stay.
// All fields that v1 does not know stay as they are in data. A changed log puts its rows anew and removes those that are too many. Something missing in after is removed.
import { expect, test } from '../../shared/check.mjs';

process.env.TZ = 'Europe/Warsaw';
export const PROVES = ['client/src/core/db/v1-change.ts'];
const T = '2026-12-29T10:00:00.000Z';
const times = { createdAt: T, updatedAt: T };
const numbers = { sets: 4, reps: 8, weightKg: 80, timeSec: null, restSec: 120 };
const target = (id) => ({ id, dropOf: null, kind: 'work', repsMin: 8, repsMax: 8, sec: null, kg: 80, rir: 2, tempo: null, skipped: false });
const row = (log, n) => ({ id: `${log}-${n}`, sessionId: 'S1', itemId: 'I1', exerciseId: 'barbell-squat', name: 'Squat', order: 0, setNo: n, kind: 'work', dropOf: null, target: null, reps: 8, sec: null, kg: 80, rir: null, loadKind: 'total', perSide: false, restSec: 120, day: '2026-12-29', doneAt: T, fromLog: log, setsGiven: true, origin: 'plan' });
const DATA = {
  version: 2, minReader: 2, user: { id: 'u', displayName: null, email: null, ...times }, settings: { language: 'pl', placeId: null, lastExportAt: null, startedAt: null, groupLines: {} },
  sessionPlans: [{ id: 'P1', name: 'Lower', archivedAt: null, ...times }],
  planItems: [{ id: 'I1', planId: 'P1', order: 0, name: 'Squat', exerciseId: 'barbell-squat', keepUnlinked: false, targets: [1, 2, 3, 4].map((n) => target(`t${n}`)), setsGiven: true, loadKind: 'total', perSide: false, restSec: 120, group: 'g', roundRestSec: null, rule: { kind: 'linear', stepKg: 5 }, archivedAt: null, ...times }],
  blocks: [], cycles: [], setRecords: [row('L1', 1), row('L1', 2)], notes: [], ownExercises: [], exerciseEdits: [], places: [], suggestions: [], swaps: [],
  sessions: [{ id: 'S1', planId: 'P1', status: 'in-progress', plannedFor: null, startedAt: T, finishedAt: null, ...times, cycleId: 'c', placeId: 'h', restEndsAt: null, planCopy: null, ownItems: null }],
};
const V1 = {
  version: 1, user: DATA.user, plans: [{ id: 'P1', name: 'Lower', archivedAt: null, ...times }], items: [{ id: 'I1', planId: 'P1', name: 'Squat', order: 0, ...numbers, exerciseId: 'barbell-squat', archivedAt: null, ...times }],
  sessions: [{ id: 'S1', planId: 'P1', status: 'in-progress', plannedFor: null, startedAt: T, finishedAt: null, ...times }], logs: [{ id: 'L1', sessionId: 'S1', itemId: 'I1', ...numbers, sets: 2, completedAt: T, ...times }], notes: [],
};
async function change(edit) {
  const after = structuredClone(V1);
  edit(after);
  return (await import('../../../client/src/core/db/v1-change.ts')).changeFrom(structuredClone(V1), after, structuredClone(DATA));
}

test('S-CORE-026-1 after has a new log L10: sets 3, reps 5, weightKg 100: put setRecords with 3 rows, fromLog "L10", name "Squat"; remove nothing', async () => {
  const done = await change((d) => { d.logs.push({ ...d.logs[0], id: 'L10', sets: 3, reps: 5, weightKg: 100 }); });
  expect(done).toEqual({ put: { setRecords: [1, 2, 3].map((n) => ({ ...row('L10', n), reps: 5, kg: 100 })) } });
});

test('S-CORE-026-1 a changed log, a finished session, nothing', async () => {
  const less = await change((d) => { Object.assign(d.logs[0], { sets: 1, reps: 6 }); });
  expect(less).toEqual({ put: { setRecords: [{ ...row('L1', 1), reps: 6 }] }, remove: { setRecords: ['L1-2'] } });
  const end = await change((d) => { Object.assign(d.sessions[0], { status: 'finished', finishedAt: T }); });
  expect(end).toEqual({ put: { sessions: [{ ...DATA.sessions[0], status: 'finished', finishedAt: T }] } });
  expect(await change(() => {})).toEqual({});
});

test('S-CORE-026-2 item I1 "Squat" becomes "Back squat": planItems I1 with exerciseId unchanged; no setRecords row in the change', async () => {
  const wanted = { put: { planItems: [{ ...DATA.planItems[0], name: 'Back squat' }] } };
  expect(await change((d) => { d.items[0].name = 'Back squat'; })).toEqual(wanted);
  expect(await change((d) => { d.items[0].name = 'Back squat'; delete d.items[0].exerciseId; }), 'without the field the link stays').toEqual(wanted);
  const other = await change((d) => { d.items[0].exerciseId = 'front-squat'; });
  expect(other.put.planItems[0]).toEqual({ ...DATA.planItems[0], exerciseId: 'front-squat' });
});

test('S-CORE-026-2 new targets, a new plan with an exercise', async () => {
  const more = await change((d) => { Object.assign(d.items[0], { sets: 5, weightKg: 85 }); });
  const [item] = more.put.planItems;
  expect(item.targets).toEqual([1, 2, 3, 4, 5].map((n) => ({ ...target(`I1-${n}`), kg: 85, rir: null })));
  expect([item.rule, item.group, item.exerciseId]).toEqual([DATA.planItems[0].rule, 'g', 'barbell-squat']);
  const made = await change((d) => {
    d.plans.push({ id: 'P2', name: 'Upper', archivedAt: null, ...times });
    d.items.push({ id: 'I2', planId: 'P2', name: 'Press', order: 0, ...numbers, sets: null, archivedAt: null, ...times });
  });
  expect(Object.keys(made.put).sort()).toEqual(['planItems', 'sessionPlans']);
  expect(made.put.planItems[0]).toMatchObject({ id: 'I2', planId: 'P2', exerciseId: null, setsGiven: false, targets: [{ id: 'I2-1', repsMin: 8, kg: 80 }] });
});
