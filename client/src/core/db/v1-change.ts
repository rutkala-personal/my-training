import { upgradeLogs } from '../upgrade/logs';
import { upgradePlans } from '../upgrade/plans';
import type { AppData } from './model';
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
export function changeFrom(b: any, a: any, d: AppData): any {
  const put: any = {}, remove: any = {}, up = upgradePlans(a), add = (o: any, s: string, x: any) => (o[s] ??= []).push(x);
  const old = (l: string, id: string) => b[l].find((x: any) => x.id === id);
  const each = (l: string, s: string, merge: (v: any, n: any, o: any, c: any) => any) => {
    a[l].forEach((v: any, i: number) => { const o = old(l, v.id); if (!same(o, v)) add(put, s, merge(v, up[s][i], o, (d as any)[s].find((x: any) => x.id === v.id))); });
    b[l].forEach((v: any) => a[l].some((x: any) => x.id === v.id) || add(remove, s, v.id));
  };
  each('plans', 'sessionPlans', (_v, n, _o, c) => ({ ...c, ...n }));
  each('items', 'planItems', (v, n, o, c) => { const e = v.exerciseId === undefined ? (c?.exerciseId ?? null) : v.exerciseId; if (!c) return { ...n, exerciseId: e };
    const t = ['sets', 'reps', 'weightKg', 'timeSec'].some((k) => o[k] !== v[k]); return { ...c, planId: v.planId, name: v.name, order: v.order, restSec: v.restSec, archivedAt: v.archivedAt ?? null, createdAt: v.createdAt, updatedAt: v.updatedAt, exerciseId: e, ...(t && { targets: n.targets, setsGiven: n.setsGiven }) }; });
  each('sessions', 'sessions', (v, n, _o, c) => ({ ...n, ...c, ...v }));
  each('notes', 'notes', (_v, n) => n);
  const rows = upgradeLogs(a).map((r) => { const i = d.planItems.find((x) => x.id === r.itemId); return { ...r, exerciseId: a.items.find((x: any) => x.id === r.itemId)?.exerciseId ?? i?.exerciseId ?? null }; });
  for (const l of a.logs) if (!same(old('logs', l.id), l)) { const mine = rows.filter((r) => r.fromLog === l.id); mine.forEach((r) => add(put, 'setRecords', r)); d.setRecords.filter((r) => r.fromLog === l.id && !mine.some((m) => m.id === r.id)).forEach((r) => add(remove, 'setRecords', r.id)); }
  for (const l of b.logs) if (!a.logs.some((x: any) => x.id === l.id)) d.setRecords.filter((r) => r.fromLog === l.id).forEach((r) => add(remove, 'setRecords', r.id));
  return { ...(Object.keys(put).length && { put }), ...(Object.keys(remove).length && { remove }) };
}
