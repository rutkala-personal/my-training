import type { AppData } from './model';
export function toV1(d: AppData): any {
  const by = new Map<string, any[]>(), idOf = new Map<string, string>();
  for (const r of [...d.setRecords].sort((a, b) => a.setNo - b.setNo)) { const k = r.fromLog ?? `${r.sessionId}|${r.itemId}`; by.set(k, [...(by.get(k) ?? []), r]); }
  const logs = [...by.values()].map((rows) => {
    const id = rows[0].fromLog ?? rows[0].id, w = rows.filter((r) => r.kind !== 'warmup' && !r.dropOf), f = w[0] ?? rows[0], s = d.sessions.find((x) => x.id === f.sessionId);
    rows.forEach((r) => idOf.set(r.id, id));
    return { id, sessionId: f.sessionId, itemId: f.itemId, sets: f.setsGiven ? w.length || null : null, reps: f.reps, weightKg: f.kg, timeSec: f.sec, restSec: f.restSec, completedAt: f.doneAt, createdAt: f.doneAt ?? s?.createdAt, updatedAt: f.doneAt ?? s?.updatedAt };
  });
  return { version: 1, user: d.user, plans: d.sessionPlans, items: d.planItems.map((i) => { const w = i.targets.filter((t) => t.kind !== 'warmup' && !t.dropOf), f = w[0]; return { id: i.id, planId: i.planId, name: i.name, order: i.order, sets: i.setsGiven ? w.length : null, reps: f?.repsMin ?? null, weightKg: f?.kg ?? null, timeSec: f?.sec ?? null, restSec: i.restSec, exerciseId: i.exerciseId, archivedAt: i.archivedAt, createdAt: i.createdAt, updatedAt: i.updatedAt }; }),
    sessions: d.sessions.map(({ cycleId, placeId, restEndsAt, planCopy, ownItems, ...s }) => s), logs, notes: d.notes.map((n) => (n.targetType === 'log' ? { ...n, targetId: idOf.get(n.targetId) ?? n.targetId } : n)) };
}
