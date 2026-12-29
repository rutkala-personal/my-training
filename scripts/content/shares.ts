export function sharesOf(e: { grades: string | null; primary: string[]; secondary: string[] }, l: any) {
  const own = new Map<string, number>(), word = new Map<string, number>(), up = (m: Map<string, number>, k: string, v: number) => m.set(k, Math.max(m.get(k) ?? 0, v));
  const add = (n: string, v: number) => { const m = l.muscles.find((x: any) => x.id === n || x.shapes.includes(n)); if (m) return up(own, m.id, v); if (!l.words[n]) throw new Error(`${n} is unknown`); for (const i of l.words[n]) up(word, i, v); };
  const G: Record<string, number> = { 1: 1, 0.6: 0.5, 0.3: 0 };
  if (e.grades !== null) for (const w of e.grades.split(' ')) { const [n, g = '1'] = w.split(':'); if (!(g in G)) throw new Error(`${w} has another grade`); add(n!, G[g]!); } else { e.primary.forEach((n) => add(n, 1)); e.secondary.forEach((n) => add(n, 0.5)); }
  return { muscles: l.muscles.filter((m: any) => own.has(m.id) || word.has(m.id)).map((m: any) => ({ id: m.id, share: own.get(m.id) ?? word.get(m.id) })), fine: e.grades !== null };
}
