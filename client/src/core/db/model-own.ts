/** Types of the user's own content: places, own exercises, edits, suggestions and swaps. */

/** A share of a muscle: primary 1, secondary 0.5, light 0. */
export type Share = 1 | 0.5 | 0;

/** The prefix that marks an exercise the user made. */
const OWN_PREFIX = 'own-';

/** A place where the user trains and the equipment it has. */
export type Place = {
  id: string;
  name: string;
  equipment: string[];
};

/** A muscle an own exercise works, with its share. */
export type OwnMuscle = {
  id: string;
  share: Share;
};

/** An exercise the user made. */
export type OwnExercise = {
  id: string;
  name: string;
  muscles: OwnMuscle[];
  equipment: string[];
  laterality: string;
  measure: string;
  archivedAt: string | null;
};

/** A change the user made to an exercise of the catalogue. */
export type ExerciseEdit = {
  exerciseId: string;
  muscles: OwnMuscle[] | null;
  checkedAt: string | null;
};

/** A proposal to the user: raise or lower a load, or swap an exercise. */
export type Suggestion = {
  id: string;
  kind: 'load' | 'deload' | 'swap';
  itemId: string;
  sessionId: string | null;
  rule: string;
  numbers: Record<string, number>;
  cycleId: string | null;
  newId: string | null;
  answer: 'yes' | 'no' | null;
  at: string;
};

/** A change of exercise in a plan, for once or always. */
export type Swap = {
  id: string;
  at: string;
  itemId: string;
  fromId: string;
  toId: string;
  scope: 'once' | 'always';
  sessionId: string | null;
  bySuggestion: string | null;
};

/** Tells whether an id belongs to an own exercise rather than the catalogue. */
export function isOwn(id: string): boolean {
  return id.startsWith(OWN_PREFIX);
}
