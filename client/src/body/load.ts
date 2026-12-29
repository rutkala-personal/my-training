// Agreed names of client/src/body/load.ts (BODY-001).
/** What core/hard-sets.ts returns. */
export interface HardSets { byExercise: Record<string, number>; unlinked: number }
export interface GroupedShare { id: string; groupId: string; share: number }
/** The muscles of an exercise with their groups; null for an exercise nobody knows. */
export type SharesOf = (exerciseId: string) => GroupedShare[] | null;
/** muscles and groups hold an entry for each one an exercise names, also when it is 0. */
export interface Load { muscles: Record<string, number>; groups: Record<string, number>; unlinked: number }
export function loadOf(h: HardSets, sharesOf: SharesOf): Load {
  const l: Load = { muscles: {}, groups: {}, unlinked: h.unlinked };
  for (const [id, n] of Object.entries(h.byExercise)) { const s = sharesOf(id); if (!s) { l.unlinked += n; continue; }
    const top: Record<string, number> = {};
    for (const m of s) { l.muscles[m.id] = (l.muscles[m.id] ?? 0) + n * m.share; top[m.groupId] = Math.max(top[m.groupId] ?? 0, m.share); }
    for (const [g, x] of Object.entries(top)) l.groups[g] = (l.groups[g] ?? 0) + n * x; }
  return l;
}
