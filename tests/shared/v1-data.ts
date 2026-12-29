const at = '2026-12-01T10:00:00.000Z', t = { createdAt: at, updatedAt: at }, n = { sets: 3, reps: 8, weightKg: 80, timeSec: null, restSec: null };
const a = (k: number, f: (i: number) => object): any[] => Array.from({ length: k }, (_, i) => f(i));
const N = ['plan', 'item', 'session', 'log'];
export const makeV1 = (): any => ({ version: 1, user: { id: 'u', displayName: null, email: null, ...t }, plans: a(3, (i) => ({ id: `p${i}`, name: ['Upper', 'Lower', 'Old'][i], ...t, archivedAt: i === 2 ? at : null })),
 items: a(7, (i) => ({ id: `i${i}`, planId: i > 4 ? 'p1' : 'p0', name: i === 0 || i === 5 ? 'Squat' : `Row ${i}`, order: i, ...n, ...(i === 2 || i === 3 ? { sets: null, reps: null, weightKg: null } : {}), ...(i === 2 ? { timeSec: 60 } : {}), ...t, archivedAt: i === 4 ? at : null })),
 sessions: a(7, (i) => ({ id: `s${i}`, planId: i === 3 ? 'p1' : 'p0', status: ['finished', 'finished', 'finished', 'in-progress', 'planned', 'interrupted', 'missed'][i], plannedFor: null, startedAt: i === 3 ? '2026-12-29T09:30:00.000Z' : i === 4 || i === 6 ? null : at, finishedAt: [3, 4, 6].includes(i) ? null : at, ...t })),
 logs: a(9, (i) => ({ id: `l${i}`, sessionId: `s${i % 3}`, itemId: `i${i % 7}`, ...n, sets: i === 8 ? null : 3, completedAt: at, ...t })), notes: N.map((k, i) => ({ id: `n${i}`, targetType: k, targetId: `${k[0]}1`, text: 'x', ...t })) });
