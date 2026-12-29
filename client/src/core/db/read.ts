import { emptyAppData, type AppData } from './model';
import type { Database } from './open';
const back = (d: string, n: number) => new Date(Date.parse(d) - n * 864e5).toISOString().slice(0, 10);
async function lists(db: Database): Promise<AppData> {
  const e: any = emptyAppData('2026-01-01T00:00:00.000Z');
  for (const k of Object.keys(e)) if (Array.isArray(e[k]) && k !== 'setRecords') e[k] = await db.getAll(k as any);
  for (const m of await db.getAll('meta')) { if (m.key === 'user' || m.key === 'settings') e[m.key] = m.value; if (m.key === 'version') Object.assign(e, m.value); }
  return e;
}
export const readSets = (db: Database, a: string, b: string) => db.getAllFromIndex('setRecords', 'day', IDBKeyRange.bound(a, b));
export const readSetsOf = async (db: Database, id: string) => (await db.getAllFromIndex('setRecords', 'exerciseId', id)).sort((x, y) => (x.day + x.id < y.day + y.id ? -1 : 1));
export const readBase = async (db: Database, t: string) => ({ data: { ...(await lists(db)), setRecords: await db.getAllFromIndex('setRecords', 'day', IDBKeyRange.lowerBound(back(t, 56))) }, weekSums: await db.getAll('weekSums') });
export const readOlder = async (db: Database, t: string, y: number) => { const b = [back(t, 57), `${y}-12-31`].sort()[0]!; return b < `${y}-01-01` ? [] : readSets(db, `${y}-01-01`, b); };
export const readAll = async (db: Database) => ({ ...(await lists(db)), setRecords: await db.getAllFromIndex('setRecords', 'day') });
