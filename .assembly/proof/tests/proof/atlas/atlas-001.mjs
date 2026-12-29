// ATLAS-001: search. makeIndex(exercises) takes anything with id, name { en, pl? } and aliases { en, pl }; find(index, text) returns those same objects.
// One single name must hold every typed word; a word may be the beginning or a part of a word of the name. All signs count as a space.
// "By name" is the English name. The places of the order count for names of both languages. An empty text gives all, by name.
import { expect, test } from '../../shared/check.mjs';

export const PROVES = ['client/src/atlas/search.ts'];
const one = (id, en, pl, aliases = {}) => ({ id, name: pl ? { en, pl } : { en }, aliases: { en: [], pl: [], ...aliases } });
const LIST = [
  one('push-press', 'Push Press'), one('front-squat', 'Front Squat', 'Przysiad przedni'), one('military-press', 'Standing Military Press', 'Wyciskanie żołnierskie', { en: ['Overhead Press'] }),
  one('squat-jump', 'Squat Jump'), one('leg-press', 'Leg Press', undefined, { en: ['Machine squat'] }), one('chin-up', 'Chin-Up', 'Podciąganie podchwytem'), one('back-squat', 'Barbell Squat', 'Przysiad ze sztangą', { en: ['Back squat'] }),
];
const search = async (text, list = LIST) => {
  const { find, makeIndex } = await import('../../../client/src/atlas/search.ts');
  return find(makeIndex(list), text);
};
const ids = async (text) => (await search(text)).map((e) => e.id);

test('S-ATLAS-001-1 "wyciskanie zolnierskie": the exercise named "Wyciskanie żołnierskie"', async () => {
  const found = await search('wyciskanie zolnierskie');
  expect(found.map((e) => e.name.pl)).toEqual(['Wyciskanie żołnierskie']);
  expect(found[0]).toBe(LIST[2]);
  expect(await ids('  ŻOŁNIERSKIE Wycisk ')).toEqual(['military-press']);
  expect([await ids('chin up'), await ids('chin-up'), await ids('podciaganie')]).toEqual([['chin-up'], ['chin-up'], ['chin-up']]);
});

test('S-ATLAS-001-1 the order: name starts with it, name holds it, another name holds it, then by name', async () => {
  expect(await ids('squat')).toEqual(['squat-jump', 'back-squat', 'front-squat', 'leg-press']);
  expect(await ids('press')).toEqual(['leg-press', 'push-press', 'military-press']);
  expect(await ids('przysiad')).toEqual(['back-squat', 'front-squat']);
});

test('S-ATLAS-001-1 every word, in one name; nothing found; no text', async () => {
  expect(await ids('press leg')).toEqual(['leg-press']);
  expect(await ids('overhead military'), 'two different names').toEqual([]);
  expect(await ids('qwerty')).toEqual([]);
  expect(await ids(' - ')).toEqual(['back-squat', 'chin-up', 'front-squat', 'leg-press', 'push-press', 'squat-jump', 'military-press']);
});

test('S-ATLAS-001-2 "squat", processor 4 times slower: less than 200 ms', async () => {
  const { find, makeIndex } = await import('../../../client/src/atlas/search.ts');
  const many = Array.from({ length: 1170 }, (_, i) => one(`e${i}`, `${i % 9 ? 'Cable' : 'Squat'} Movement Number ${i}`, `Ćwiczenie z obciążeniem ${i}`, { en: [`Other name ${i}`, `Machine ${i % 5 ? 'row' : 'squat'} ${i}`] }));
  const index = makeIndex(many);
  find(index, 'warm');
  const times = Array.from({ length: 5 }, () => {
    const start = performance.now();
    find(index, 'squat');
    return performance.now() - start;
  });
  expect(Math.min(...times) * 4).toBeLessThan(200);
});
