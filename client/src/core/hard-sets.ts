type S = { kind: string; dropOf: string | null; rir: number | null; exerciseId?: string | null; setsGiven?: boolean; skipped?: boolean };
export const isHard = (s: S): boolean => s.kind !== 'warmup' && (s.rir ?? 0) < 5 && s.setsGiven !== false && !s.skipped && !s.dropOf;
export const kilograms = (s: any): number | null => s.loadKind === 'assisted' || s.kg === null || s.reps === null ? null : s.kg * s.reps * (s.perSide ? 2 : 1);
export function hardSets(sets: any[]): { byExercise: Record<string, number>; unlinked: number } { const o = { byExercise: {} as Record<string, number>, unlinked: 0 }; for (const s of sets) if (isHard(s)) { if (s.exerciseId) o.byExercise[s.exerciseId] = (o.byExercise[s.exerciseId] ?? 0) + 1; else o.unlinked++; } return o; }
export const setsOf = (items: any[]) => items.flatMap((i) => i.targets.map((t: any) => ({ ...t, exerciseId: i.exerciseId, setsGiven: i.setsGiven })));
