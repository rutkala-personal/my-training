// CORE-011: checkAppData(value) returns { ok: true, data: AppData } or { ok: false, where }. `where` is the path of the first fault with spaces:
// list, position, field. Numbers above 0: kg, reps, repsMin, repsMax, sec, restSec, roundRestSec, also inside targets; rir may be 0.
// Double ids: the later one is named; exerciseEdits by exerciseId. Links that must be there: planId (planItems, sessions, slots of cycles),
// blockId, sessionId and itemId of setRecords, targetId of notes (a plan, an exercise, a session or, for "log", a set record).
// planId of a session may be null. placeId, cycleId, exerciseId, dropOf and the links of suggestions and swaps are not looked up.
// Newer data (version above 2, minReader 2) keeps unknown fields; a minReader above 2 is the fault "minReader", a version below 2 "version".
import { expect, test } from '../../shared/check.mjs';

export const PROVES = ['client/src/core/db/check.ts'];
const NOW = '2026-12-29T08:00:00.000Z';
const check = async (value) => (await import('../../../client/src/core/db/check.ts')).checkAppData(value);
const empty = async () => (await import('../../../client/src/core/db/model.ts')).emptyAppData(NOW);
const times = { createdAt: NOW, updatedAt: NOW };
const target = (id) => ({ id, dropOf: null, kind: 'work', repsMin: 8, repsMax: 12, sec: null, kg: 80, rir: 0, tempo: null, skipped: false });
const item = (id, more = {}) => ({ id, planId: 'p1', order: 0, name: 'Squat', exerciseId: null, keepUnlinked: false, targets: [target('t1')], setsGiven: true, loadKind: 'total', perSide: false, restSec: 120, group: null, roundRestSec: null, rule: { kind: 'linear', stepKg: 2.5 }, archivedAt: null, ...times, ...more });
const record = (id, itemId) => ({ id, sessionId: 's1', itemId, exerciseId: null, name: 'Squat', order: 0, setNo: 1, kind: 'work', dropOf: null, target: target('t1'), reps: 8, sec: null, kg: 80, rir: null, loadKind: 'total', perSide: false, restSec: null, day: '2026-12-29', doneAt: NOW, fromLog: null, setsGiven: true, origin: 'plan' });
/** Data with something in every list, after one change. */
async function full(change = () => {}) {
  const data = {
    ...(await empty()),
    sessionPlans: [{ id: 'p1', name: 'A', archivedAt: null, ...times }],
    planItems: [item('i1')],
    blocks: [{ id: 'b1', name: 'Block', aim: 'growth', startDay: '2027-01-04', archivedAt: null }],
    cycles: [{ id: 'c1', blockId: 'b1', order: 0, days: 7, deload: false, slots: [{ day: 1, planId: 'p1', items: [item('i9', { fromItemId: 'i1' })] }] }],
    sessions: [{ id: 's1', planId: 'p1', status: 'finished', plannedFor: '2026-12-29', startedAt: NOW, finishedAt: NOW, ...times, cycleId: 'c1', placeId: 'gone', restEndsAt: null, planCopy: [item('i2')], ownItems: [item('i3')] }],
    setRecords: [record('r1', 'i1'), record('r2', 'i2'), record('r3', 'i3'), record('r4', 'i1')],
    notes: [{ id: 'n1', targetType: 'log', targetId: 'r1', text: 'Good', ...times }],
    ownExercises: [{ id: 'own-1', name: 'Press', muscles: [{ id: 'mid-chest', share: 0.5 }], equipment: ['dumbbell'], laterality: 'bilateral', measure: 'weight_reps', archivedAt: null }],
    exerciseEdits: [{ exerciseId: 'e1', muscles: [{ id: 'mid-chest', share: 1 }], checkedAt: null }],
    places: [{ id: 'h1', name: 'Room', equipment: ['dumbbell'] }],
    suggestions: [{ id: 'g1', kind: 'load', itemId: 'i1', sessionId: null, rule: 'linear', numbers: { kg: 82.5 }, cycleId: null, newId: null, answer: null, at: NOW }],
    swaps: [{ id: 'w1', at: NOW, itemId: 'i1', fromId: 'a', toId: 'b', scope: 'once', sessionId: 's1', bySuggestion: null }],
  };
  change(data);
  return data;
}
const where = async (change) => {
  const answer = await check(await full(change));
  return answer.ok ? 'accepted' : answer.where;
};

test('S-CORE-011-1 setRecords[3].kg = "80": {ok: false, where: "setRecords 3 kg"}', async () => {
  expect(await check(await full((d) => { d.setRecords[3].kg = '80'; }))).toEqual({ ok: false, where: 'setRecords 3 kg' });
  expect(await where((d) => { d.setRecords[1].reps = 0; })).toBe('setRecords 1 reps');
  expect(await where((d) => { d.planItems[0].targets[0].kg = -5; })).toBe('planItems 0 targets 0 kg');
  expect(await where((d) => { d.planItems[0].restSec = 0; })).toBe('planItems 0 restSec');
  expect(await where((d) => { d.blocks[0].aim = 'speed'; })).toBe('blocks 0 aim');
  expect(await where((d) => { delete d.sessions[0].status; })).toBe('sessions 0 status');
  expect(await where((d) => { delete d.swaps; })).toBe('swaps');
  expect((await check(null)).ok).toBe(false);
});

test('S-CORE-011-2 planItems[0].planId = "x": {ok: false, where: "planItems 0 planId"}', async () => {
  expect(await check(await full((d) => { d.planItems[0].planId = 'x'; }))).toEqual({ ok: false, where: 'planItems 0 planId' });
  expect(await where((d) => { d.sessions[0].planId = 'x'; })).toBe('sessions 0 planId');
  expect(await where((d) => { d.sessions[0].planId = null; })).toBe('accepted');
  expect(await where((d) => { d.cycles[0].blockId = 'x'; })).toBe('cycles 0 blockId');
  expect(await where((d) => { d.cycles[0].slots[0].planId = 'x'; })).toBe('cycles 0 slots 0 planId');
  expect(await where((d) => { d.setRecords[0].sessionId = 'x'; })).toBe('setRecords 0 sessionId');
  expect(await where((d) => { d.setRecords[2].itemId = 'x'; })).toBe('setRecords 2 itemId');
  expect(await where((d) => { d.notes[0].targetId = 'i1'; })).toBe('notes 0 targetId');
  expect(await where((d) => { d.setRecords[1].id = 'r1'; })).toBe('setRecords 1 id');
});

test('S-CORE-011-3 emptyAppData(now): ok true, data deep equal', async () => {
  const nothing = await empty();
  expect(await check(nothing)).toEqual({ ok: true, data: nothing });
  const data = await full();
  expect(await check(data)).toEqual({ ok: true, data });
});

test('S-CORE-011-3 unknown fields: refused in data of version 2, kept in newer data', async () => {
  const more = (d) => { d.places[0].colour = 'red'; };
  expect((await check(await full(more))).ok).toBe(false);
  const newer = { ...(await full(more)), version: 3, moods: [] };
  expect(await check(newer)).toEqual({ ok: true, data: newer });
  expect(await where((d) => { d.version = 3; d.minReader = 3; })).toBe('minReader');
  expect(await where((d) => { d.version = 1; })).toBe('version');
});
