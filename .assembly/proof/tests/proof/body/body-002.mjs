// BODY-002: steps and words of load. step(load, highest): 0 for no load, else load / highest in fifths, rounded up, never above 5; 0 when highest is 0.
// shareStep(share) and shareWord(share, language) take the shares 1, 0.5 and 0; language is "pl" or "en". The words are a list made with
// defineWords of client/src/i18n/words.ts.
import { readFileSync } from 'node:fs';
import { expect, test } from '../../shared/check.mjs';

export const PROVES = ['client/src/body/scale.ts'];
const load = () => import('../../../client/src/body/scale.ts');

test('S-BODY-002-1 0, 0.5, 5.5, 11 of 11: 0, 1, 3, 5', async () => {
  const { step } = await load();
  expect([0, 0.5, 5.5, 11].map((n) => step(n, 11)).join(', ')).toBe('0, 1, 3, 5');
  expect([1, 2, 3, 4, 5].map((n) => step(n, 5))).toEqual([1, 2, 3, 4, 5]);
  expect([3, 6, 9, 12, 15].map((n) => step(n / 10, 1.5)), 'also with parts of sets').toEqual([1, 2, 3, 4, 5]);
  expect([step(0, 0), step(12, 11)]).toEqual([0, 5]);
});

test('S-BODY-002-2 1, 0.5, 0: Główny, Pomocniczy, Lekki', async () => {
  const { shareStep, shareWord } = await load();
  expect([1, 0.5, 0].map((s) => shareWord(s, 'pl')).join(', ')).toBe('Główny, Pomocniczy, Lekki');
  expect([1, 0.5, 0].map((s) => shareWord(s, 'en'))).toEqual(['Primary', 'Secondary', 'Light']);
  expect([1, 0.5, 0].map(shareStep)).toEqual([5, 3, 1]);
});

test('S-BODY-002-2 no percentage and no word about recovery', async () => {
  await load();
  const text = readFileSync(new URL('../../../client/src/body/scale.ts', import.meta.url), 'utf8');
  expect(text).not.toMatch(/['"`][^'"`\n]*(%|tired|fresh|ready|recover|zmęcz|śwież|gotow|zregener)[^'"`\n]*['"`]/i);
});
