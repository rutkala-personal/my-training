// CORE-034: the form of the catalogue. All names, types and the answer of checkCatalog stand in the agreed names of the file.
// Also refused: an empty id or name, two entries of one list with the same id, a muscle of an exercise or of the figure that is not in
// `muscles`, a groupId that is not in `groups`. The path of these faults ends at the value: "exercises 0 muscles 0 id".
import { expect, test } from '../../shared/check.mjs';

export const PROVES = ['client/src/core/catalog-types.ts'];
const check = async (value) => (await import('../../../client/src/core/catalog-types.ts')).checkCatalog(value);
const two = (text) => ({ en: text, pl: text });
const view = (d) => ({ width: 100, height: 200, outline: 'M0 0', regions: [{ id: 'biceps', d }] });
const exercise = (more = {}) => ({
  id: 'curl', name: { en: 'Curl' }, aliases: { en: [], pl: [] }, family: null, modality: 'strength', force: 'pull', mechanic: null, equipment: 'dumbbell',
  laterality: 'unilateral', measure: 'weight_reps', sources: ['open-exercise-db'], muscles: [{ id: 'biceps', share: 1 }], fine: true, instructions: { en: ['Lift.'] }, clip: false, checked: false, ...more,
});
const catalog = (more = {}) => ({ exercises: [exercise()], muscles: [{ id: 'biceps', name: two('Biceps'), groupId: 'arms', hidden: false }], groups: [{ id: 'arms', name: two('Arms') }], figure: { front: view('M1 1'), back: view('M2 2') }, ...more });
const fault = async (more) => {
  const answer = await check(catalog({ exercises: [exercise(more)] }));
  return answer.ok ? 'accepted' : answer.fault;
};

test('S-CORE-034-1 muscles [{id: "biceps", share: 0.7}]: fault at "exercises 0 muscles 0 share"', async () => {
  expect(await fault({ muscles: [{ id: 'biceps', share: 0.7 }] })).toBe('exercises 0 muscles 0 share');
  expect(await fault({ muscles: [{ id: 'biceps', share: '1' }] })).toBe('exercises 0 muscles 0 share');
  for (const share of [1, 0.5, 0]) expect(await fault({ muscles: [{ id: 'biceps', share }] })).toBe('accepted');
});

test('S-CORE-034-1 other faults are named by their place', async () => {
  expect(await fault({ muscles: [{ id: 'wing', share: 1 }] })).toBe('exercises 0 muscles 0 id');
  expect(await fault({ name: { en: '' } })).toBe('exercises 0 name en');
  expect(await fault({ force: 'throw' })).toBe('exercises 0 force');
  expect(await fault({ why: { en: 'Because.' } })).toBe('exercises 0 why pl');
  expect(await fault({ mainLift: { phases: [], effects: [{ change: two('Grip'), text: two('More.'), sources: [{ title: 'Study' }] }], sources: [] } })).toBe('exercises 0 mainLift effects 0 sources 0 url');
  expect(await check(catalog({ exercises: [exercise(), exercise()] }))).toEqual({ ok: false, fault: 'exercises 1 id' });
  expect(await check(catalog({ groups: [] }))).toEqual({ ok: false, fault: 'muscles 0 groupId' });
  expect((await check(null)).ok).toBe(false);
});

test('S-CORE-034-2 front.regions with new d values: accepted, no change of plans or logs', async () => {
  const other = catalog({ figure: { front: { ...view('M9 9 L3 3'), width: 300 }, back: view('M8 8') } });
  expect(await check(other)).toEqual({ ok: true, catalog: other });
  const whole = catalog({ exercises: [exercise({ name: two('Curl'), family: 'curl', instructions: { en: ['Lift.'], pl: ['Unieś.'] }, why: two('It bends the arm.'), retired: true, mainLift: { phases: [{ name: two('Up'), muscles: ['biceps'], text: two('Text') }], effects: [], sources: [{ title: 'Book', url: 'https://example.com' }] } })] });
  expect(await check(whole)).toEqual({ ok: true, catalog: whole });
  expect(await check(catalog({ figure: { front: view('M1 1'), back: { ...view('M2 2'), regions: [{ id: 'wing', d: 'M1 1' }] } } }))).toEqual({ ok: false, fault: 'figure back regions 0 id' });
});
