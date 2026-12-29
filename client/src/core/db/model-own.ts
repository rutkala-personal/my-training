type M = { id: string; share: 1 | 0.5 | 0 }[];
export interface Place { id: string; name: string; equipment: string[] }
export interface OwnExercise { id: string; name: string; muscles: M; equipment: string[]; laterality: string; measure: string; archivedAt: string | null }
export interface ExerciseEdit { exerciseId: string; muscles: M | null; checkedAt: string | null }
export interface Suggestion { id: string; kind: string; itemId: string; sessionId: string | null; rule: string; numbers: Record<string, number>; cycleId: string | null; newId: string | null; answer: 'accepted' | 'declined' | null; at: string }
export interface Swap { id: string; at: string; itemId: string; fromId: string; toId: string; scope: 'once' | 'always'; sessionId: string | null; bySuggestion: string | null }
export const isOwn = (id: string) => id.startsWith('own-');
