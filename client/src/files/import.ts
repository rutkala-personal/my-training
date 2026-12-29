import { emptyAppData } from '../core/db/model';
import { checkAppData } from '../core/db/check';
import { prepare } from '../core/upgrade/run';
export function readFile(text: string): any {
  const no = (where: string) => ({ ok: false, where });
  if (text.length > 60 * 1024 * 1024) return no('too-big');
  let f: any; try { f = JSON.parse(text); } catch { return no('file'); }
  if (f?.app === 'my-training' && typeof f.version === 'number') {
    if (f.minReader > 2) return no('newer');
    const r = checkAppData(f.data); if (!r.ok) return r; const d = r.data;
    return { ok: true, from: 'v2', exportedAt: f.exportedAt ?? null, data: d, beforeUpgrade: f.beforeUpgrade ?? null, counts: { plans: d.sessionPlans.length, exercises: d.planItems.length, sessions: d.sessions.length, logs: new Set(d.setRecords.map((x: any) => x.fromLog ?? `${x.sessionId}|${x.itemId}`)).size, sets: d.setRecords.filter((x: any) => x.setsGiven).length, notes: d.notes.length } };
  }
  const p = prepare(text); if (!p.ok) return no(p.reason === 'not-v1' ? 'file' : p.reason);
  return { ok: true, from: 'v1', exportedAt: f?.exportedAt ?? null, beforeUpgrade: text, counts: p.counts, data: { ...emptyAppData('2026-01-01T00:00:00.000Z'), user: p.user, ...p.data } };
}
