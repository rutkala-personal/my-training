// The words of the app in English and Polish, and the choice of a plural form.
export type Language = 'en' | 'pl';

type Value = string | ((n: number) => string);
type Words = Record<string, Value>;
type PolishWords<E extends Words> = { [K in keyof E]: E[K] };

/** Gives the words in both languages; the Polish words must have exactly the keys of the English ones. */
export function defineWords<E extends Words>(words: { en: E; pl: PolishWords<E> }): { en: E; pl: PolishWords<E> } {
  return words;
}

/** True when a Polish number takes the "few" form: whole, ends in 2 to 4, but not in 12 to 14. */
function isPolishFew(n: number): boolean {
  if (!Number.isInteger(n)) return false;
  const last = Math.abs(n) % 10;
  const tens = Math.abs(n) % 100;
  return last >= 2 && last <= 4 && (tens < 12 || tens > 14);
}

/** The form of a word for the number n: one for 1, few for Polish few-numbers, otherwise many. */
export function plural<T>(language: Language, n: number, forms: readonly [T, T, T]): T {
  const [one, few, many] = forms;
  if (n === 1) return one;
  if (language === 'pl' && isPolishFew(n)) return few;
  return many;
}
