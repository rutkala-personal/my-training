// Agreed names of client/src/core/db/model.ts (CORE-010). User, SessionStatus and Note are the types of client/src/core/model.ts;
// Place, OwnExercise, ExerciseEdit, Suggestion and Swap those of ./model-own. Days are YYYY-MM-DD, times ISO texts. null means: not set.
import type { Note, SessionStatus, User } from '../model';
import type { ExerciseEdit, OwnExercise, Place, Suggestion, Swap } from './model-own';

export type LoadKind = 'total' | 'added' | 'assisted';
export type SetKind = 'warmup' | 'work' | 'backoff' | 'drop' | 'amrap';
export interface SetTarget {
  id: string;
  /** The id of the drop set this row goes on with; null for a set of its own. */
  dropOf: string | null;
  kind: SetKind;
  repsMin: number | null; repsMax: number | null; sec: number | null; kg: number | null; rir: number | null;
  /** Four parts, such as "3-1-1-0". */
  tempo: string | null;
  skipped: boolean;
}
/** How the load grows; stepKg is added when the rule is met. */
export interface LoadRule { kind: 'linear' | 'double'; stepKg: number }
export interface PlanItem {
  id: string; planId: string; order: number; name: string; exerciseId: string | null; keepUnlinked: boolean;
  targets: SetTarget[];
  /** false when nobody gave a number of sets. */
  setsGiven: boolean;
  loadKind: LoadKind; perSide: boolean; restSec: number | null;
  /** Exercises of one plan with the same group are done in turn. */
  group: string | null; roundRestSec: number | null; rule: LoadRule | null;
  /** Only in a slot, planCopy and ownItems: the exercise of the plan it came from. */
  fromItemId?: string | null;
  archivedAt: string | null; createdAt: string; updatedAt: string;
}
export interface SessionPlan { id: string; name: string; archivedAt: string | null; createdAt: string; updatedAt: string }
export interface Block { id: string; name: string; aim: 'growth' | 'strength' | 'other'; startDay: string; archivedAt: string | null }
/** day counts from 1 to the days of the cycle. */
export interface Slot { day: number; planId: string; items: PlanItem[] | null }
export interface Cycle { id: string; blockId: string; order: number; days: number; deload: boolean; slots: Slot[] }
export interface Session {
  id: string; planId: string | null; status: SessionStatus; plannedFor: string | null; startedAt: string | null; finishedAt: string | null; createdAt: string; updatedAt: string;
  cycleId: string | null; placeId: string | null; restEndsAt: string | null; planCopy: PlanItem[] | null; ownItems: PlanItem[] | null;
}
export interface SetRecord {
  id: string; sessionId: string; itemId: string; exerciseId: string | null; name: string; order: number; setNo: number; kind: SetKind; dropOf: string | null;
  target: SetTarget | null; reps: number | null; sec: number | null; kg: number | null; rir: number | null; loadKind: LoadKind; perSide: boolean; restSec: number | null;
  day: string; doneAt: string | null; fromLog: string | null; setsGiven: boolean; origin: 'plan' | 'added' | 'swap';
}
/** groupLines: the hard sets a week the user set for a muscle group, by the id of the group. */
export interface Settings { language: 'pl' | 'en' | null; placeId: string | null; lastExportAt: string | null; startedAt: string | null; groupLines: Record<string, number> }
export interface AppData {
  version: 2; minReader: 2; user: User; settings: Settings;
  sessionPlans: SessionPlan[]; planItems: PlanItem[]; blocks: Block[]; cycles: Cycle[]; sessions: Session[]; setRecords: SetRecord[]; notes: Note[];
  ownExercises: OwnExercise[]; exerciseEdits: ExerciseEdit[]; places: Place[]; suggestions: Suggestion[]; swaps: Swap[];
}
/** `now` is the time of user.createdAt and user.updatedAt; user.id is new, name and email are null, groupLines is {}. */

export const emptyAppData = (now: string): AppData => ({ version: 2, minReader: 2, user: { id: 'u', displayName: null, email: null, createdAt: now, updatedAt: now },
 settings: { language: null, placeId: null, lastExportAt: null, startedAt: null, groupLines: {} },
 sessionPlans: [], planItems: [], blocks: [], cycles: [], sessions: [], setRecords: [], notes: [], ownExercises: [], exerciseEdits: [], places: [], suggestions: [], swaps: [] });
