// ATLAS-012: proposals for a name typed in v1. proposals(name, exercises) returns at most three of the given exercises (Exercise of the agreed names of
// client/src/core/catalog-types.ts). Words are compared whole, without capital letters, signs and Polish letters, ł as l. For each exercise its best single name counts:
// most words shared with the typed name, then fewest other words. "Other words" leaves out the words of all values of `equipment`, "bodyweight" and "s" endings of these.
// Without a shared word that is no equipment there is no proposal. Retired exercises are left out. The last order is the English name.
import { expect, test } from '../../shared/check.mjs';

export const PROVES = ['client/src/atlas/propose.ts'];
const one = (id, en, equipment, more = {}) => ({ id, name: { en, ...(more.pl && { pl: more.pl }) }, aliases: { en: more.other ?? [], pl: [] }, equipment, ...(more.retired && { retired: true }) });
const LIST = [
  one('bodyweight-squat', 'Bodyweight Squat', 'body only'), one('barbell-squat-to-a-bench', 'Barbell Squat To A Bench', 'barbell'), one('smith-machine-squat', 'Machine Squat', 'machine'), one('dumbbell-squat', 'Dumbbell Squat', 'dumbbell'),
  one('barbell-squat', 'Barbell Squat', 'barbell', { pl: 'Przysiad ze sztangą' }), one('old-squat', 'Squat', 'barbell', { retired: true }), one('band-squat', 'Squat with Bands', 'bands'),
  one('barbell-curl', 'Barbell Curl', 'barbell'), one('dumbbell-curl', 'Dumbbell Curl', 'dumbbell'), one('cable-curl', 'Cable Curl', 'cable'), one('hammer-curls', 'Hammer Curls', 'dumbbell'),
  one('military-press', 'Standing Military Press', 'barbell', { pl: 'Wyciskanie żołnierskie', other: ['Overhead Press'] }), one('leg-press', 'Leg Press', 'machine'),
];
const ids = async (name, list = LIST) => (await import('../../../client/src/atlas/propose.ts')).proposals(name, list).map((e) => e.id);

test('S-ATLAS-012-1 "Squat": barbell-squat first, 3 in all', async () => {
  expect(await ids('Squat')).toEqual(['barbell-squat', 'dumbbell-squat', 'bodyweight-squat']);
  expect(await ids('Squat', [...LIST].reverse()), 'the order of the list does not count').toEqual(['barbell-squat', 'dumbbell-squat', 'bodyweight-squat']);
});

test('S-ATLAS-012-1 more shared words come first, then fewer other words, then equipment', async () => {
  expect(await ids('dumbbell curl')).toEqual(['dumbbell-curl', 'barbell-curl', 'cable-curl']);
  expect(await ids('OVERHEAD press')).toEqual(['military-press', 'leg-press']);
  expect(await ids('wyciskanie zolnierskie')).toEqual(['military-press']);
  expect((await ids('Przysiad'))).toEqual(['barbell-squat']);
});

test('S-ATLAS-012-2 "Qwerty": []', async () => {
  expect(await ids('Qwerty')).toEqual([]);
  expect(await ids('')).toEqual([]);
  expect(await ids('barbell'), 'equipment alone is not alike').toEqual([]);
  expect(await ids('Squat', [])).toEqual([]);
});
