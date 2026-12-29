// CONT-005: match(exercise, list, pairs) looks for the entry of another source. An exercise and an entry are { id, name, aliases: [texts] },
// names in English; aliases may be missing. pairs is a list of [exercise id, entry id]; left out, it is the content of content/matches.json.
// Order: a pair, then the same id, then the same folded name, then any name of the one equal to any name of the other. The first of these
// steps that finds something decides: one entry is the answer, two or more give null. A pair whose entry is not in the list throws an error
// that names both ids. A pair [exercise id, null] means that no entry fits, whatever the names say: null. Folded: small letters, accents and signs away (a sign parts words), words sorted, plural stays.
import { expect, test } from '../../shared/check.mjs';

export const PROVES = ['scripts/content/match.ts', 'content/matches.json'];
const load = async () => (await import('../../../scripts/content/match.ts')).match;
const e = (id, name, ...aliases) => ({ id, name, aliases });

test('S-CONT-005-1 "Pull-Up" and "Pull up": the same entry', async () => {
  const match = await load();
  const list = [e('a', 'Chin-Up'), e('b', 'Pull up'), e('c', 'Up')];
  expect(match(e('x', 'Pull-Up'), list, [])).toBe(list[1]);
  expect(match(e('x', 'Up, pull'), list, [])).toBe(list[1]);
  expect(match(e('x', 'PÚLL (up)'), list, [])).toBe(list[1]);
  expect(match(e('x', 'Pull-Ups'), list, [])).toBe(null);
  expect(match({ id: 'x', name: 'Pull-Up' }, [{ id: 'b', name: 'pull up' }], [])?.id).toBe('b');
});

test('S-CONT-005-1 the same id, other names and pairs set by hand', async () => {
  const match = await load();
  const list = [e('row', 'Seated Row'), e('b', 'Bent Row', 'Barbell Row'), e('c', 'Pendlay Row')];
  expect(match(e('row', 'Pendlay Row'), list, [])).toBe(list[0]);
  expect(match(e('x', 'Row with a barbell', 'Barbell-Row'), list, [])).toBe(list[1]);
  expect(match(e('row', 'Seated Row'), list, [['row', 'c']])).toBe(list[2]);
  expect(match(e('x', 'Pendlay Row', 'Barbell Row'), list, []), 'the main name decides before other names').toBe(list[2]);
  expect(() => match(e('row', 'Seated Row'), list, [['row', 'gone']])).toThrow(/row.*gone/);
  expect(match(e('row', 'Seated Row'), list, [['row', null]])).toBe(null);
});

test('S-CONT-005-2 "Row" fits two entries: null', async () => {
  const match = await load();
  expect(match(e('x', 'Row'), [e('a', 'Row'), e('b', 'row')], [])).toBe(null);
  expect(match(e('x', 'Row'), [e('a', 'A', 'Row'), e('b', 'B', 'Row')], [])).toBe(null);
  expect(match(e('x', 'Row'), [], [])).toBe(null);
  expect(match(e('x', 'Row'), [e('a', 'Row')])).toMatchObject({ id: 'a' });
});
