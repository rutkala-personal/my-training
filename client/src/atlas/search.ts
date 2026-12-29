export const fold = (s: string) => s.toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
type E = { id: string; name: { en: string; pl?: string }; aliases: { en: string[]; pl: string[] } };
export const makeIndex = <T extends E>(l: T[]) => l.map((e) => ({ e, n: [e.name.en, e.name.pl ?? ''].map(fold), a: [...e.aliases.en, ...e.aliases.pl].map(fold) })).sort((x, y) => x.e.name.en.localeCompare(y.e.name.en, 'en'));
export function find<T extends E>(ix: { e: T; n: string[]; a: string[] }[], text: string): T[] {
  const t = fold(text), w = t.split(' '), has = (s: string) => w.every((x) => s.includes(x));
  const r = (i: { n: string[]; a: string[] }) => (i.n.some((s) => s.startsWith(t)) ? 0 : i.n.some(has) ? 1 : i.a.some(has) ? 2 : 3);
  return ix.map((i) => ({ i, k: r(i) })).filter((x) => x.k < 3).sort((a, b) => a.k - b.k).map((x) => x.i.e);
}
