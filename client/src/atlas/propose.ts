import type { Exercise } from '../core/catalog-types';
import { fold } from './search';
const words = (s: string) => [...new Set(fold(s).split(' ').filter(Boolean))], bare = (w: string) => w.replace(/s$/, '');
const ORDER = ['barbell', 'dumbbell', 'body only', 'machine', 'cable'];
export function proposals(name: string, ex: Exercise[]): Exercise[] {
  const typed = words(name), eq = new Set(['bodyweight', ...ex.flatMap((e) => words(e.equipment).map(bare))]), isEq = (w: string) => eq.has(bare(w));
  const score = (n: string): [number, number] => { const w = words(n), s = w.filter((x) => typed.includes(x)); return s.some((x) => !isEq(x)) ? [s.length, w.filter((x) => !typed.includes(x) && !isEq(x)).length] : [0, 0]; };
  const rank = (e: string) => (ORDER.indexOf(e) + 1 || 99);
  return ex.filter((e) => !e.retired).map((e) => ({ e, s: [e.name.en, e.name.pl ?? '', ...e.aliases.en, ...e.aliases.pl].map(score).sort((a, b) => b[0] - a[0] || a[1] - b[1])[0]! })).filter((x) => x.s[0]).sort((a, b) => b.s[0] - a.s[0] || a.s[1] - b.s[1] || rank(a.e.equipment) - rank(b.e.equipment) || a.e.name.en.localeCompare(b.e.name.en, 'en')).slice(0, 3).map((x) => x.e);
}
