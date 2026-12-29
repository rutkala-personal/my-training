// Agreed names of client/src/core/db/open.ts (CORE-012).
import type { DBSchema, IDBPDatabase } from 'idb';
import type { Block, Cycle, PlanItem, Session, SessionPlan, SetRecord, Settings } from './model';
import type { ExerciseEdit, OwnExercise, Place, Suggestion, Swap } from './model-own';
import type { Note, User } from '../model';

/** The rows of the store meta. The value of before-upgrade is the untouched text of v1. */
export type MetaRow = { key: 'version'; value: { version: number; minReader: number } } | { key: 'user'; value: User } | { key: 'settings'; value: Settings } | { key: 'before-upgrade'; value: string };
/** Hard sets and kilograms of one exercise in one week; week is its Monday, exerciseId null stands for all sets without a link. */
export interface WeekSum { key: string; week: string; exerciseId: string | null; hardSets: number; kg: number }
export interface Stores extends DBSchema {
  meta: { key: string; value: MetaRow };
  sessionPlans: { key: string; value: SessionPlan };
  planItems: { key: string; value: PlanItem };
  blocks: { key: string; value: Block };
  cycles: { key: string; value: Cycle };
  sessions: { key: string; value: Session };
  setRecords: { key: string; value: SetRecord; indexes: { day: string; exerciseId: string } };
  weekSums: { key: string; value: WeekSum; indexes: { week: string } };
  notes: { key: string; value: Note };
  ownExercises: { key: string; value: OwnExercise };
  exerciseEdits: { key: string; value: ExerciseEdit };
  places: { key: string; value: Place };
  suggestions: { key: string; value: Suggestion };
  swaps: { key: string; value: Swap };
}
export type Database = IDBPDatabase<Stores>;
import { openDB } from 'idb';
export const META = { version: 'version', user: 'user', settings: 'settings', beforeUpgrade: 'before-upgrade' } as const;
export async function openDatabase(): Promise<Database> {
  try {
    return await openDB<Stores>('my-training', 1, { upgrade(db) {
      for (const s of ['sessionPlans', 'planItems', 'blocks', 'cycles', 'sessions', 'notes', 'ownExercises', 'places', 'suggestions', 'swaps'] as const) db.createObjectStore(s, { keyPath: 'id' });
      db.createObjectStore('meta', { keyPath: 'key' }); db.createObjectStore('exerciseEdits', { keyPath: 'exerciseId' });
      db.createObjectStore('weekSums', { keyPath: 'key' }).createIndex('week', 'week');
      const r = db.createObjectStore('setRecords', { keyPath: 'id' }); r.createIndex('day', 'day'); r.createIndex('exerciseId', 'exerciseId');
    } });
  } catch (cause) { throw new Error('no-database', { cause }); }
}
