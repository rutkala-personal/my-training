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
export declare function resolve(id: string, catalog: { byId: ReadonlyMap<string, Exercise> }, data: Pick<AppData, 'ownExercises' | 'exerciseEdits'>): ResolvedExercise | null;
export declare function shares(exercise: Pick<ResolvedExercise, 'muscles'>): Record<string, number>;
export declare function fitsPlace(exercise: Pick<ResolvedExercise, 'equipment'>, place: Place | null): boolean;
