import { emptyAppData } from '../db/model';
import type { Database } from '../db/open';
import { readAll } from '../db/read';
import { write } from '../db/write';
import { compareUpgrade } from './compare';
import { upgradeLogs } from './logs';
import { upgradePlans } from './plans';
import { readV1 } from './read-v1';
export function prepare(text: string): any {
  const r = readV1(text); if (!r.ok) return r;
  const v = r.data, { user, ...lists } = upgradePlans(v), data = { ...lists, setRecords: upgradeLogs(v) };
  const bad = compareUpgrade(v, data)[0]; if (bad) return { ok: false, reason: bad };
  return { ok: true, v, user, data, counts: { plans: v.plans.length, exercises: v.items.length, sessions: v.sessions.length, logs: v.logs.length, sets: v.logs.reduce((s: number, l: any) => s + (l.sets ?? 0), 0), notes: v.notes.length } };
}
export async function upgradeFromText(db: Database, text: string): Promise<any> {
  const p = prepare(text); if (!p.ok) return p;
  const old = await db.get('meta', 'settings');
  const put: any = { ...p.data, meta: [{ key: 'version', value: { version: 2, minReader: 2 } }, { key: 'user', value: p.user }, old ?? { key: 'settings', value: emptyAppData('').settings }, { key: 'before-upgrade', value: text }] };
  try { await write(db, { put }); } catch { return { ok: false, reason: 'not-saved' }; }
  const bad = compareUpgrade(p.v, await readAll(db))[0];
  if (bad) { const remove: any = Object.fromEntries(Object.entries(put).map(([s, l]: any) => [s, l.map((x: any) => (s === 'meta' ? x.key : x.id))])); if (old) remove.meta = remove.meta.filter((k: string) => k !== 'settings'); await write(db, { remove }); return { ok: false, reason: bad }; }
  return { ok: true, counts: p.counts };
}
