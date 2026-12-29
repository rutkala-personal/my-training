export type Language = 'en' | 'pl';
type Wide<T> = { [K in keyof T]: T[K] extends (...a: infer A) => string ? (...a: A) => string : string };
export const defineWords = <T extends Record<string, string | ((...n: number[]) => string)>>(w: { en: T; pl: Wide<NoInfer<T>> }): { en: Wide<T>; pl: Wide<T> } => w as never;
export function plural(l: Language, n: number, [one, few, many]: [string, string, string]) { if (n === 1) return one; if (l === 'en' || !Number.isInteger(n)) return many; const a = n % 10, b = n % 100; return a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many; }
