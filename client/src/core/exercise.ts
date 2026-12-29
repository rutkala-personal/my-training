// Agreed names of client/src/core/exercise.ts (CORE-036).
import type { AppData } from './db/model';
import type { Place } from './db/model-own';
import type { Exercise, MuscleShare } from './catalog-types';

export interface ResolvedExercise {
  id: string;
  /** An own exercise has the same name in both languages. */
  name: { en: string; pl?: string };
  /** The user's own muscles when they changed them, else those of the catalogue. */
  muscles: MuscleShare[];
  equipment: string[];
  laterality: string;
  measure: string;
  own: boolean;
  changed: boolean;
  /** Retired in the catalogue, or an own exercise that was removed. */
  retired: boolean;
  /** Checked by the project (Exercise.checked) or by the user (ExerciseEdit.checkedAt). */
  checked: boolean;
  /** The entry of the catalogue; null for an own exercise. */
  entry: Exercise | null;
}
export function resolve(id: string, catalog: { byId: ReadonlyMap<string, Exercise> }, data: Pick<AppData, 'ownExercises' | 'exerciseEdits'>): ResolvedExercise | null {
  const o = data.ownExercises.find((x) => x.id === id);
  if (o) return { id, name: { en: o.name, pl: o.name }, muscles: o.muscles, equipment: o.equipment, laterality: o.laterality, measure: o.measure, own: true, changed: false, retired: o.archivedAt !== null, checked: false, entry: null };
  const e = catalog.byId.get(id); if (!e) return null;
  const d = data.exerciseEdits.find((x) => x.exerciseId === id);
  return { id, name: e.name, muscles: d?.muscles ?? e.muscles, equipment: [e.equipment], laterality: e.laterality, measure: e.measure, own: false, changed: !!d?.muscles, retired: e.retired ?? false, checked: e.checked || !!d?.checkedAt, entry: e };
}
export const shares = (e: Pick<ResolvedExercise, 'muscles'>): Record<string, number> => Object.fromEntries(e.muscles.map((m) => [m.id, m.share]));
export const fitsPlace = (e: Pick<ResolvedExercise, 'equipment'>, p: Place | null): boolean => !p || e.equipment.every((q) => q === 'none' || q === 'body only' || p.equipment.includes(q));
