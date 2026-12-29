// CORE-029: words in English and Polish. defineWords returns the same object { en, pl } it was given. The exported type Language is "en" or "pl".
// A value is a text or a function whose parameters are numbers and whose result is a text; the functions of one key take the same parameters.
// plural(language, n, [one, few, many]) returns one of the three texts. Polish: 1 is one; numbers that end in 2, 3, 4 but not in 12, 13, 14
// are few; all others many, also 0 and 21. A number that is not whole is many.
// English: 1 is one, every other number many.
import { spawnSync } from 'node:child_process';
import { rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, test } from '../../shared/check.mjs';

export const PROVES = ['client/src/i18n/words.ts'];
const REPO = fileURLToPath(new URL('../../../', import.meta.url));
const load = () => import('../../../client/src/i18n/words.ts');

/** What the type check says about this text beside the file. */
function types(text) {
  const probe = `${REPO}client/src/i18n/probe-029.ts`;
  writeFileSync(probe, `import { defineWords } from './words';\n${text}\n`);
  try {
    return spawnSync('npx', ['--no-install', 'tsc', '--noEmit', '--pretty', 'false'], { cwd: REPO, encoding: 'utf8' }).stdout;
  } finally {
    rmSync(probe);
  }
}

test(`S-CORE-029-1 defineWords({en: {a: "A", b: "B"}, pl: {a: "A"}}): error at pl: "Property 'b' is missing"`, async () => {
  await load();
  expect(types('export const w = defineWords({ en: { a: "A", b: "B" }, pl: { a: "A" } });')).toContain("Property 'b' is missing");
});

test('S-CORE-029-1 a word too many fails, whole lists pass', async () => {
  const { defineWords } = await load();
  expect(types('export const w = defineWords({ en: { a: "A" }, pl: { a: "A", c: "C" } });')).toMatch(/probe-029\.ts.*error.*'c'/);
  expect(types('export const w = defineWords({ en: { a: "A", n: (n: number) => `${n} sets` }, pl: { a: "Ą", n: (n: number) => `${n} serii` } });\nexport const t: string = w.pl.n(2) + w.en.a;')).toBe('');
  const words = { en: { a: 'A' }, pl: { a: 'Ą' } };
  expect(defineWords(words)).toEqual(words);
});

test('S-CORE-029-2 plural("pl", 1, 2, 5, 22 with seria, serie, serii): seria, serie, serii, serie', async () => {
  const { plural } = await load();
  const pl = (n) => plural('pl', n, ['seria', 'serie', 'serii']);
  expect([1, 2, 5, 22].map(pl).join(', ')).toBe('seria, serie, serii, serie');
  expect([0, 4, 11, 12, 13, 14, 21, 24, 101, 102, 112, 1.5].map(pl)).toEqual(['serii', 'serie', 'serii', 'serii', 'serii', 'serii', 'serii', 'serie', 'serii', 'serie', 'serii', 'serii']);
  expect([0, 1, 2, 21].map((n) => plural('en', n, ['set', 'sets', 'sets']))).toEqual(['sets', 'set', 'sets', 'sets']);
});
