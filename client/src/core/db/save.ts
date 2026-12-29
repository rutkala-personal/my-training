import { sumsFor, weekOf } from '../week-sums';
import type { Database } from './open';
import type { Change } from './write';
export async function save(db: Database, change: Change): Promise<void> {
  const put: any = change.put ?? {}, remove: any = change.remove ?? {}, sets = put.setRecords?.length || remove.setRecords?.length;
  const names: any[] = [...new Set([...Object.keys(put), ...Object.keys(remove), ...(sets ? ['weekSums'] : [])])]; if (!names.length) return;
  const tx = db.transaction(names, 'readwrite', { durability: 'strict' }) as any; tx.done.catch(() => {});
  try {
    const weeks = new Set<string>();
    if (sets) { for (const id of [...(remove.setRecords ?? []), ...(put.setRecords ?? []).map((r: any) => r.id)]) { const o = await tx.objectStore('setRecords').get(id); if (o) weeks.add(weekOf(o.day)); } for (const r of put.setRecords ?? []) weeks.add(weekOf(r.day)); }
    for (const s of Object.keys(remove)) for (const k of remove[s]) await tx.objectStore(s).delete(k);
    for (const s of Object.keys(put)) for (const r of put[s]) await tx.objectStore(s).put(r);
    for (const w of weeks) { const end = new Date(Date.parse(w) + 6 * 864e5).toISOString().slice(0, 10), st = tx.objectStore('weekSums');
      for (const k of await st.index('week').getAllKeys(w)) await st.delete(k);
      for (const x of sumsFor(await tx.objectStore('setRecords').index('day').getAll(IDBKeyRange.bound(w, end)))) await st.put(x); }
  } catch (e) { try { tx.abort(); } catch { /* over */ } throw e; }
  await tx.done;
}
