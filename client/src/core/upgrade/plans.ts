import type { TrainingData } from '../model';
export const upgradePlans = (v: TrainingData): any => ({
  sessionPlans: v.plans.map((p) => ({ ...p, archivedAt: p.archivedAt ?? null })),
  planItems: v.items.map((i) => ({ id: i.id, planId: i.planId, order: i.order, name: i.name, exerciseId: null, keepUnlinked: false,
    targets: Array.from({ length: i.sets ?? 1 }, (_, n) => ({ id: `${i.id}-${n + 1}`, dropOf: null, kind: 'work', repsMin: i.reps, repsMax: i.reps, sec: i.timeSec, kg: i.weightKg, rir: null, tempo: null, skipped: false })),
    setsGiven: i.sets !== null, loadKind: 'total', perSide: false, restSec: i.restSec, group: null, roundRestSec: null, rule: null, archivedAt: i.archivedAt ?? null, createdAt: i.createdAt, updatedAt: i.updatedAt })),
  sessions: v.sessions.map((s) => ({ ...s, cycleId: null, placeId: null, restEndsAt: null, planCopy: null, ownItems: null })),
  notes: v.notes.map((n) => (n.targetType === 'log' ? { ...n, targetId: `${n.targetId}-1` } : { ...n })), user: { ...v.user } });
