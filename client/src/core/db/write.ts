// Agreed names of client/src/core/db/write.ts (CORE-013).
import type { StoreNames, StoreValue } from 'idb';
import type { Database, Stores } from './open';

export interface Change {
  put?: { [S in StoreNames<Stores>]?: StoreValue<Stores, S>[] };
  /** The keys of the rows to remove; they go before anything is put, so a row can be removed and put anew. */
  remove?: { [S in StoreNames<Stores>]?: string[] };
}
export async function write(db: Database, change: Change): Promise<void> {
  const put: any = change.put ?? {}, remove: any = change.remove ?? {};
  const names = [...new Set([...Object.keys(put), ...Object.keys(remove)])].filter((s) => put[s]?.length || remove[s]?.length) as any[];
  if (!names.length) return;
  const tx = db.transaction(names, 'readwrite', { durability: 'strict' }); const done = tx.done; done.catch(() => {});
  try {
    const all: Promise<unknown>[] = [];
    try { for (const s of names) for (const k of remove[s] ?? []) all.push(tx.objectStore(s).delete(k));
      for (const s of names) for (const r of put[s] ?? []) all.push(tx.objectStore(s).put(r)); }
    finally { all.forEach((p) => p.catch(() => {})); }
    await Promise.all(all);
  } catch (e) { try { tx.abort(); } catch { /* over */ } await done.catch(() => {}); throw e; }
  await done;
}
