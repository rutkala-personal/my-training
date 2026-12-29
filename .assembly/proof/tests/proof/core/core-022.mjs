// CORE-022: which sets count as hard. The sets are SetTarget and SetRecord of the agreed names of client/src/core/db/model.ts;
// a field that one of them does not have counts as not set. setsOf(items) gives each target with exerciseId and setsGiven of its exercise,
// in order. kilograms(set) takes the result of a record (kg, reps, loadKind, perSide): null as well when reps or kg are null.
// It does not look at isHard: a warm-up has kilograms too.
import { expect, test } from '../../shared/check.mjs';

export const PROVES = ['client/src/core/hard-sets.ts'];
const load = () => import('../../../client/src/core/hard-sets.ts');
const target = (more = {}) => ({ id: 't', dropOf: null, kind: 'work', repsMin: 8, repsMax: 8, sec: null, kg: 80, rir: null, tempo: null, skipped: false, ...more });
const record = (more = {}) => ({ id: 'r', sessionId: 's', itemId: 'i', exerciseId: 'barbell-curl', name: 'Curl', order: 0, setNo: 1, kind: 'work', dropOf: null, target: null, reps: 8, sec: null, kg: 20, rir: null, loadKind: 'total', perSide: false, restSec: null, day: '2026-12-29', doneAt: null, fromLog: null, setsGiven: true, origin: 'plan', ...more });

test('S-CORE-022-1 warmup; work rir 5; work rir 4; work rir null; drop with dropOf: false, false, true, true, false', async () => {
  const { isHard } = await load();
  const sets = [{ kind: 'warmup' }, { rir: 5 }, { rir: 4 }, {}, { kind: 'drop', dropOf: 'd1' }];
  expect(sets.map((s) => isHard(target(s))).join(', ')).toBe('false, false, true, true, false');
  expect(sets.map((s) => isHard(record(s))).join(', ')).toBe('false, false, true, true, false');
  expect([{ rir: 7 }, { rir: 0 }, { skipped: true }, { kind: 'backoff' }, { kind: 'amrap' }, { kind: 'drop' }].map((s) => isHard(target(s)))).toEqual([false, true, false, true, true, true]);
  expect(isHard(record({ setsGiven: false }))).toBe(false);
});

test('S-CORE-022-2 drop set d1, rows with dropOf d1 twice: byExercise {"barbell-curl": 1}, unlinked 0', async () => {
  const { hardSets } = await load();
  const drops = [record({ id: 'd1', kind: 'drop' }), record({ id: 'd2', kind: 'drop', dropOf: 'd1' }), record({ id: 'd3', kind: 'drop', dropOf: 'd1' })];
  expect(hardSets(drops)).toEqual({ byExercise: { 'barbell-curl': 1 }, unlinked: 0 });
  expect(hardSets([...drops, record(), record({ exerciseId: 'barbell-squat' }), record({ exerciseId: null }), record({ exerciseId: null, kind: 'warmup' })]))
    .toEqual({ byExercise: { 'barbell-curl': 2, 'barbell-squat': 1 }, unlinked: 1 });
  expect(hardSets([])).toEqual({ byExercise: {}, unlinked: 0 });
  expect(hardSets([record({ kind: 'warmup' })]), 'an exercise without a hard set is left out').toEqual({ byExercise: {}, unlinked: 0 });
});

test('S-CORE-022-2 the sets of plan exercises know their exercise', async () => {
  const { hardSets, setsOf } = await load();
  const item = (exerciseId, setsGiven, ...targets) => ({ id: 'i', planId: 'p', order: 0, name: 'N', exerciseId, keepUnlinked: false, targets, setsGiven, loadKind: 'total', perSide: false, restSec: null, group: null, roundRestSec: null, rule: null, archivedAt: null, createdAt: '', updatedAt: '' });
  const items = [item('barbell-squat', true, target({ kind: 'warmup' }), target(), target()), item('leg-press', false, target()), item(null, true, target())];
  expect(setsOf(items).map((s) => [s.exerciseId, s.setsGiven, s.kind])).toEqual([['barbell-squat', true, 'warmup'], ['barbell-squat', true, 'work'], ['barbell-squat', true, 'work'], ['leg-press', false, 'work'], [null, true, 'work']]);
  expect(hardSets(setsOf(items))).toEqual({ byExercise: { 'barbell-squat': 2 }, unlinked: 1 });
});

test('S-CORE-022-1 kilograms: load × reps, twice per side, null for assisted and without load', async () => {
  const { kilograms } = await load();
  const sets = [{}, { perSide: true }, { loadKind: 'added', kg: 10, reps: 5 }, { loadKind: 'assisted' }, { kg: null }, { reps: null }, { kind: 'warmup' }];
  expect(sets.map((s) => kilograms(record(s)))).toEqual([160, 320, 50, null, null, null, 160]);
});
