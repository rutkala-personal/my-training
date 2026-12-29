// Agreed names of client/src/atlas/ExerciseScreen.tsx and of its parts (ATLAS-008 to ATLAS-011, ATLAS-018); each part is a file of its own in client/src/atlas.
// ExerciseScreen (route exercise) takes nothing. From top to bottom: name, Checked, Clip, figure, list of muscles, EditMuscles, About, OwnHistory. Each part comes with its own issue.
import type { ReactNode } from 'react';
import type { MuscleShare } from '../core/catalog-types';
import type { ResolvedExercise } from '../core/exercise';

export declare function ExerciseScreen(): ReactNode;
/** Checked.tsx */
export declare function Checked(props: { exercise: ResolvedExercise }): ReactNode;
/** About.tsx */
export declare function About(props: { exercise: ResolvedExercise }): ReactNode;
/** OwnHistory.tsx */
export declare function OwnHistory(props: { exerciseId: string }): ReactNode;
/** EditMuscles.tsx: the button that opens it, the picker, and what stands there after a change. */
export declare function EditMuscles(props: { exercise: ResolvedExercise }): ReactNode;
/** MusclePicker.tsx: it keeps nothing itself; onChange gives the whole new list. */
export declare function MusclePicker(props: { muscles: MuscleShare[]; onChange: (muscles: MuscleShare[]) => void }): ReactNode;
