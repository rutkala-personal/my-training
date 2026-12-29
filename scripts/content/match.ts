import { readFileSync } from 'node:fs';
interface N { id: string; name: string; aliases?: string[] }
export const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim().split(' ').sort().join(' ');
export function match<T extends N>(x: N, l: T[], pairs: (string | null)[][] = JSON.parse(readFileSync(new URL('../../content/matches.json', import.meta.url), 'utf8'))): T | null {
  const p = pairs.find((q) => q[0] === x.id); if (p?.[1] === null) return null; if (p) { const f = l.find((e) => e.id === p[1]); if (!f) throw new Error(`${p[0]}: ${p[1]} is not in the list`); return f; }
  const all = (e: N) => [e.name, ...(e.aliases ?? [])].map(fold), mine = all(x);
  for (const t of [(e: N) => e.id === x.id, (e: N) => fold(e.name) === fold(x.name), (e: N) => all(e).some((n) => mine.includes(n))]) { const f = l.filter(t); if (f.length) return f.length === 1 ? f[0]! : null; }
  return null;
}
