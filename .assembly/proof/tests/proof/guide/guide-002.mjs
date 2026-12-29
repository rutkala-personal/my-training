// GUIDE-002: the chapter load, the last one, "How load is counted" ("Jak liczone jest obciążenie"). It says in both languages: primary muscles count 1, secondary 0.5, light 0 ("0,5" in Polish); a group counts each set once; warm-ups and sets with
// 5 or more reps in reserve do not count; the example, word for word "4 sets of barbell squat: quadriceps 4, adductors 2." and "4 serie przysiadu ze sztangą: czworogłowe uda 4, przywodziciele 2."; that shares are
// "a judgement, not a measurement" ("ocena, a nie pomiar"); that clips may colour muscles more coarsely; and "The app gives no medical advice." ("Aplikacja nie daje porad medycznych."). Quotation marks as in GUIDE-001: only for words of the app.
import { expect, test } from '../../shared/check.mjs';

export const PROVES = ['client/src/guide/text.ts'];
const chapter = async () => (await import('../../../client/src/guide/text.ts')).CHAPTERS.find((c) => c.id === 'load');
const all = async () => { const { title, text } = await chapter(); return { title, en: text.en.join(' '), pl: text.pl.join(' ') }; };

test('S-GUIDE-002-1 4 sets of barbell squat: quadriceps 4, adductors 2', async () => {
  const { en, pl } = await all();
  expect(en).toContain('4 sets of barbell squat: quadriceps 4, adductors 2.');
  expect(pl).toContain('4 serie przysiadu ze sztangą: czworogłowe uda 4, przywodziciele 2.');
  const { hardSets } = await import('../../../client/src/core/hard-sets.ts');
  const { loadOf } = await import('../../../client/src/body/load.ts');
  const set = { exerciseId: 'barbell-squat', kind: 'work', dropOf: null, rir: null, setsGiven: true };
  const shares = [['rectus-femoris', 'quadriceps', 1], ['vasti', 'quadriceps', 1], ['adductors', 'hip', 0.5]].map(([id, groupId, share]) => ({ id, groupId, share }));
  const load = loadOf(hardSets([set, set, set, set, { ...set, kind: 'warmup' }, { ...set, rir: 5 }]), () => shares);
  expect([load.groups.quadriceps, load.muscles.adductors], 'the app counts the same').toEqual([4, 2]);
});

test('S-GUIDE-002-1 the rules', async () => {
  const { title, en, pl } = await all();
  expect(title).toEqual({ en: 'How load is counted', pl: 'Jak liczone jest obciążenie' });
  expect((await import('../../../client/src/guide/text.ts')).CHAPTERS.map((c) => c.id)).toEqual(['today', 'atlas', 'body', 'link', 'places', 'own', 'files', 'language', 'load']);
  for (const word of [/primary[^.]*\b1\b/i, /secondary[^.]*\b0\.5/i, /light[^.]*\b0\b/i, /warm-up/i, /\b5 or more reps in reserve/i, /once/i]) expect(en).toMatch(word);
  for (const word of [/główn[^.]*\b1\b/i, /0,5/, /rozgrzewk/i, /\b5 lub więcej/i, /raz/i]) expect(pl).toMatch(word);
});

test('S-GUIDE-002-2 search the text: "a judgement, not a measurement" and "no medical advice"', async () => {
  const { en, pl } = await all();
  for (const words of ['a judgement, not a measurement', 'The app gives no medical advice.']) expect(en).toContain(words);
  for (const words of ['ocena, a nie pomiar', 'Aplikacja nie daje porad medycznych.']) expect(pl).toContain(words);
  expect(en).toMatch(/clips?[^.]*coars/i);
});
