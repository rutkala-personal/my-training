// BODY-001: the load of muscles and groups. All names and types stand in the agreed names of the file. An exercise nobody knows adds its hard sets to unlinked.
import { expect, test } from '../../shared/check.mjs';

export const PROVES = ['client/src/body/load.ts'];
const KNOWN = {
  'barbell-squat': [['rectus-femoris', 'quadriceps', 1], ['vasti', 'quadriceps', 1], ['gluteus-maximus', 'glutes', 0.5]],
  pullups: [['latissimus-dorsi', 'lats', 1], ['biceps-brachii', 'biceps', 0.5], ['rear-deltoid', 'shoulders', 0]],
  'bent-over-barbell-row': [['latissimus-dorsi', 'lats', 1], ['biceps-brachii', 'biceps', 0.5], ['rear-deltoid', 'shoulders', 0]],
  press: [['front-deltoid', 'shoulders', 0.5], ['mid-deltoid', 'shoulders', 1]],
};
const sharesOf = (id) => KNOWN[id]?.map(([id, groupId, share]) => ({ id, groupId, share })) ?? null;
const load = async (byExercise, unlinked = 0) => (await import('../../../client/src/body/load.ts')).loadOf({ byExercise, unlinked }, sharesOf);

test('S-BODY-001-1 barbell-squat 4: rectus-femoris 1, vasti 1: quadriceps group 4', async () => {
  expect(await load({ 'barbell-squat': 4 })).toEqual({ muscles: { 'rectus-femoris': 4, vasti: 4, 'gluteus-maximus': 2 }, groups: { quadriceps: 4, glutes: 2 }, unlinked: 0 });
});

test('S-BODY-001-2 pullups 3 and bent-over-barbell-row 3: latissimus-dorsi 1 and 1, biceps-brachii 0.5 and 0.5, rear-deltoid 0 and 0: lats 6, biceps 3, shoulders 0', async () => {
  const { groups, muscles } = await load({ pullups: 3, 'bent-over-barbell-row': 3 });
  expect(groups).toEqual({ lats: 6, biceps: 3, shoulders: 0 });
  expect(muscles).toEqual({ 'latissimus-dorsi': 6, 'biceps-brachii': 3, 'rear-deltoid': 0 });
  expect((await load({ pullups: 3, press: 2 })).groups.shoulders, 'the highest share of each exercise').toBe(2);
});

test('S-BODY-001-3 exerciseId null, 3 hard sets: unlinked 3', async () => {
  expect(await load({}, 3)).toEqual({ muscles: {}, groups: {}, unlinked: 3 });
  expect((await load({ 'own-gone': 2, press: 1 }, 3)).unlinked).toBe(5);
});
