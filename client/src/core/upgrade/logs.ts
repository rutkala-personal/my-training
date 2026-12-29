import type { TrainingData } from '../model';
const day = (t: string) => { const d = new Date(t); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-'); };
export const upgradeLogs = (v: TrainingData): any[] => v.logs.flatMap((l) => {
  const s = v.sessions.find((x) => x.id === l.sessionId), i = v.items.find((x) => x.id === l.itemId), t = l.completedAt ?? s?.finishedAt ?? s?.startedAt;
  return Array.from({ length: l.sets ?? 1 }, (_, n) => ({ id: `${l.id}-${n + 1}`, sessionId: l.sessionId, itemId: l.itemId, exerciseId: null, name: i?.name ?? '', order: i?.order ?? 0, setNo: n + 1, kind: 'work', dropOf: null, target: null, reps: l.reps, sec: l.timeSec, kg: l.weightKg, rir: null, loadKind: 'total', perSide: false, restSec: l.restSec, day: t ? day(t) : (s?.plannedFor ?? day(l.createdAt)), doneAt: l.completedAt, fromLog: l.id, setsGiven: l.sets !== null, origin: 'plan' }));
});
