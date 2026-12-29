// CONT-004: sharesOf(entry, muscles). `muscles` is the content of content/muscles.json; of it `muscles` (id, shapes) and `words` count. entry is { grades, primary, secondary }: `grades` is the text of the fine grading, or null.
// In it names stand apart by a space; "adductors:0.6" has grade 0.6, a name alone has grade 1. `primary` and `secondary` are lists of names of Open Exercise DB and count only without a grading.
// A name is the id of a muscle or one of its shapes, else a word for several muscles. Where one muscle gets several grades, its own ones beat those of a word, and the highest of them counts.
// The answer is { muscles: [{ id, share }], fine }, in the order of the list of muscles; muscles without a grade stay out. A name nobody knows, or another grade than 1, 0.6 and 0.3, throws an error that names it.
import { expect, test } from '../../shared/check.mjs';
import { ours } from '../../shared/content.mjs';

export const PROVES = ['scripts/content/shares.ts'];
const shares = async (entry) => (await import('../../../scripts/content/shares.ts')).sharesOf({ grades: null, primary: [], secondary: [], ...entry }, ours('content/muscles.json'));
const flat = async (entry) => {
  const { muscles, fine } = await shares(entry);
  return [muscles.map((m) => `${m.id} ${m.share}`).join(', '), fine];
};

test('S-CONT-004-1 quadriceps, gluteus-maximus, adductors:0.6, hamstrings:0.3, erector-spinae:0.3: rectus-femoris 1, vasti 1, gluteus-maximus 1, adductors 0.5, biceps-femoris 0, inner-hamstrings 0, erector-spinae 0', async () => {
  const squat = { grades: 'quadriceps gluteus-maximus adductors:0.6 hamstrings:0.3 erector-spinae:0.3', primary: ['calves'] };
  expect(await flat(squat)).toEqual(['erector-spinae 0, gluteus-maximus 1, rectus-femoris 1, vasti 1, biceps-femoris 0, inner-hamstrings 0, adductors 0.5', true]);
  expect((await shares(squat)).muscles[0]).toEqual({ id: 'erector-spinae', share: 0 });
});

test('S-CONT-004-1 a grade for one muscle beats that of its group, and the highest of its parts counts', async () => {
  expect(await flat({ grades: 'front-deltoid:0.3 deltoids' })).toEqual(['front-deltoid 0, side-deltoid 1, rear-deltoid 1', true]);
  expect(await flat({ grades: 'biceps brachialis:0.6' })).toEqual(['biceps-brachii 1, brachialis 0.5', true]);
  expect(await flat({ grades: 'biceps-long-head:0.3 biceps-short-head:0.6' })).toEqual(['biceps-brachii 0.5', true]);
  expect(await flat({ grades: 'trapezius:0.3 upper-back:0.6' })).toEqual(['middle-trapezius 0.5, lower-trapezius 0.5, rhomboids 0.5, rear-rotator-cuff 0.5, upper-trapezius 0', true]);
});

test('S-CONT-004-2 primary lats, secondary biceps: latissimus-dorsi 1, biceps-brachii 0.5, brachialis 0.5, fine false', async () => {
  expect(await flat({ primary: ['lats'], secondary: ['biceps'] })).toEqual(['latissimus-dorsi 1, biceps-brachii 0.5, brachialis 0.5', false]);
  expect(await flat({ primary: ['traps'], secondary: ['middle back'] })).toEqual(['middle-trapezius 1, lower-trapezius 1, rhomboids 0.5, rear-rotator-cuff 0.5, upper-trapezius 1', false]);
  expect(await flat({})).toEqual(['', false]);
});

test('S-CONT-004-2 every name of the sources is known, and any other is refused', async () => {
  for (const e of ours('content/base/exercises.json')) await shares({ primary: e.primaryMuscles, secondary: e.secondaryMuscles });
  for (const row of ours('content/base/grading.json')) expect((await shares({ grades: row[4] })).muscles.length > 0, row[0]).toBe(true);
  await expect(shares({ grades: 'wing:0.6' })).rejects.toThrow(/wing/);
  await expect(shares({ primary: ['wing'] })).rejects.toThrow(/wing/);
  await expect(shares({ grades: 'biceps:0.5' })).rejects.toThrow(/biceps:0\.5/);
});
