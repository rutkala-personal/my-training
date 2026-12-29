// CORE-043: isOwn(id) is true only when the id starts with "own-". The types of the issue are exported under the names it gives them:
// Place, OwnExercise, ExerciseEdit, Suggestion, Swap. Shares are the numbers 1, 0.5 and 0; times (at, archivedAt, checkedAt) are ISO texts,
// archivedAt is null while the exercise is in use. equipment is a list of texts, laterality and measure are texts of the catalogue,
// numbers is a Record<string, number>; sessionId, cycleId, newId and bySuggestion may be null.
import { spawnSync } from 'node:child_process';
import { rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, test } from '../../shared/check.mjs';

export const PROVES = ['client/src/core/db/model-own.ts'];
const REPO = fileURLToPath(new URL('../../../', import.meta.url));
const load = () => import('../../../client/src/core/db/model-own.ts');

test('S-CORE-043-1 "own-7f3", "barbell-squat": true, false', async () => {
  const { isOwn } = await load();
  expect([isOwn('own-7f3'), isOwn('barbell-squat')]).toEqual([true, false]);
  expect([isOwn('grown-own-1'), isOwn('own'), isOwn(''), isOwn('Own-7f3')]).toEqual([false, false, false, false]);
});

test('S-CORE-043-1 the types take these records and refuse a wrong one', () => {
  const probe = `${REPO}client/src/core/db/probe-043.ts`;
  writeFileSync(probe, `import type { ExerciseEdit, OwnExercise, Place, Suggestion, Swap } from './model-own';
const at = '2026-12-29T10:00:00.000Z';
export const place: Place = { id: 'p1', name: 'Room', equipment: ['dumbbell'] };
export const own: OwnExercise = { id: 'own-7f3', name: 'Press', muscles: [{ id: 'mid-chest', share: 0.5 }], equipment: ['dumbbell'], laterality: 'bilateral', measure: 'weight_reps', archivedAt: null };
export const edit: ExerciseEdit = { exerciseId: 'e1', muscles: null, checkedAt: at };
export const suggestion: Suggestion = { id: 's1', kind: 'deload', itemId: 'i1', sessionId: null, rule: 'r', numbers: { weightKg: 60 }, cycleId: null, newId: null, answer: null, at };
export const swap: Swap = { id: 'w1', at, itemId: 'i1', fromId: 'a', toId: 'b', scope: 'once', sessionId: null, bySuggestion: null };
// @ts-expect-error a scope that does not exist
export const wrong: Swap = { ...swap, scope: 'twice' };
// @ts-expect-error an answer that does not exist
export const maybe: Suggestion = { ...suggestion, answer: 'maybe' };
`);
  try {
    const done = spawnSync('npx', ['--no-install', 'tsc', '--noEmit'], { cwd: REPO, encoding: 'utf8' });
    expect(done.stdout).toBe('');
  } finally {
    rmSync(probe);
  }
});
