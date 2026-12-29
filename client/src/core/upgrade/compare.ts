import type { TrainingData } from '../model';
export function compareUpgrade(v: TrainingData, d: any): string[] {
  const out: string[] = [], logs = new Map<string, number[]>();
  for (const r of d.setRecords) if (r.fromLog !== null) { const s = logs.get(r.fromLog) ?? [0, 0, 0]; logs.set(r.fromLog, [s[0]! + 1, s[1]! + (r.reps ?? 0), s[2]! + (r.kg ?? 0)]); }
  const diff = (k: string, a: string[], b: string[]) => { const x = new Set(a), y = new Set(b); for (const i of a) if (!y.has(i)) out.push(`${k} ${i} is missing`); for (const i of y) if (!x.has(i)) out.push(`${k} ${i} is too many`); };
  const ids = (l: { id: string }[]) => l.map((x) => x.id);
  diff('plan', ids(v.plans), ids(d.sessionPlans)); diff('exercise', ids(v.items), ids(d.planItems)); diff('session', ids(v.sessions), ids(d.sessions)); diff('note', ids(v.notes), ids(d.notes)); diff('log', ids(v.logs), [...logs.keys()]);
  for (const l of v.logs) { const s = logs.get(l.id), n = l.sets ?? 1; if (s && [n, n * (l.reps ?? 0), n * (l.weightKg ?? 0)].some((x, i) => Math.abs(x - s[i]!) > 1e-6)) out.push(`log ${l.id} differs`); }
  return out;
}
