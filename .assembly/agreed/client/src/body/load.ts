// Agreed names of client/src/body/load.ts (BODY-001).
/** What core/hard-sets.ts returns. */
export interface HardSets { byExercise: Record<string, number>; unlinked: number }
export interface GroupedShare { id: string; groupId: string; share: number }
/** The muscles of an exercise with their groups; null for an exercise nobody knows. */
export type SharesOf = (exerciseId: string) => GroupedShare[] | null;
/** muscles and groups hold an entry for each one an exercise names, also when it is 0. */
export interface Load { muscles: Record<string, number>; groups: Record<string, number>; unlinked: number }
export declare function loadOf(hardSets: HardSets, sharesOf: SharesOf): Load;
