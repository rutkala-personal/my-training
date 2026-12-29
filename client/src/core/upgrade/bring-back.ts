import { emptyAppData } from '../db/model';
import type { Database } from '../db/open';
import { write } from '../db/write';
import { prepare } from './run';
export async function saveCopy(db: Database): Promise<any> { const r = await db.get('meta', 'before-upgrade'); return r ? { ok: true, text: r.value } : { ok: false, reason: 'no-copy' }; }
export async function bringBack(db: Database): Promise<any> {
  const c = await saveCopy(db); if (!c.ok) return c;
  const p = prepare(c.text); if (!p.ok) return p;
  const s: any = await db.get('meta', 'settings'), remove: any = {};
  for (const n of db.objectStoreNames) if (n !== 'meta') remove[n] = await db.getAllKeys(n);
  try { await write(db, { remove, put: { ...p.data, meta: [{ key: 'user', value: p.user }, { key: 'settings', value: { ...emptyAppData('').settings, language: s?.value.language ?? null } }] } }); } catch { return { ok: false, reason: 'not-saved' }; }
  return { ok: true, counts: p.counts };
}
