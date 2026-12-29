import type { SetRecord } from './db/model';
import type { Database, WeekSum } from './db/open';
import { readAll } from './db/read';
import { write } from './db/write';
import { isHard, kilograms } from './hard-sets';
export function weekOf(d: string) { const t = new Date(d); t.setUTCDate(t.getUTCDate() - ((t.getUTCDay() + 6) % 7)); return t.toISOString().slice(0, 10); }
export function sumsFor(rs: SetRecord[]): WeekSum[] {
  const m = new Map<string, WeekSum>();
  for (const r of rs) { const week = weekOf(r.day), key = `${week}/${r.exerciseId ?? ''}`; const s = m.get(key) ?? { key, week, exerciseId: r.exerciseId, hardSets: 0, kg: 0 }; s.hardSets += isHard(r) ? 1 : 0; s.kg += kilograms(r) ?? 0; m.set(key, s); }
  return [...m.values()].sort((a, b) => (a.key < b.key ? -1 : 1));
}
export const rebuildWeekSums = async (db: Database) => write(db, { remove: { weekSums: await db.getAllKeys('weekSums') }, put: { weekSums: sumsFor((await readAll(db)).setRecords) } });
