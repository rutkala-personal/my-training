// CORE-002 — Data model.
// One person, on-phone only. Entities: User, Plan, Item, Session, Log, Note.
// Item fields (approved PLAN): sets, reps, weight, time, rest time.
// Sign-in (CORE-003) fills User.email later; nothing here requires it.

export const SCHEMA_VERSION = 1;

export interface User {
  id: string;
  displayName: string | null;
  /** Set by Google sign-in in CORE-003; null while using offline. */
  email: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Plan {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  /**
   * MOD-PLANS-002: set when the plan is deleted. The plan is archived,
   * not erased, so sessions and logs that reference it keep their
   * history. Absent/null = active.
   */
  archivedAt?: string | null;
}

/** One exercise inside a plan, in `order` sequence. Null = not set. */
export interface Item {
  id: string;
  planId: string;
  name: string;
  order: number;
  sets: number | null;
  reps: number | null;
  /** Kilograms. */
  weightKg: number | null;
  /** Work time, seconds. */
  timeSec: number | null;
  /** Rest time between sets, seconds. */
  restSec: number | null;
  createdAt: string;
  updatedAt: string;
  /**
   * MOD-PLANS-002: set when the exercise is removed from its plan.
   * Archived, not erased, so logs recorded against it keep their
   * history. Absent/null = active.
   */
  archivedAt?: string | null;
}

export type SessionStatus =
  | "planned"
  | "in-progress"
  | "finished"
  | "interrupted"
  | "missed";

export interface Session {
  id: string;
  /** Null for an ad-hoc session not started from a plan. */
  planId: string | null;
  status: SessionStatus;
  /** Planned day, YYYY-MM-DD in the phone's local time. */
  plannedFor: string | null;
  startedAt: string | null;
  /**
   * MOD-SESSION-002: when the session ended — set on finish and on
   * interrupt, cleared again on resume. Null while planned, in
   * progress, or missed (a missed session never started).
   */
  finishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

/** What was actually done for one item in one session. Null = not recorded. */
export interface Log {
  id: string;
  sessionId: string;
  itemId: string;
  sets: number | null;
  reps: number | null;
  weightKg: number | null;
  timeSec: number | null;
  restSec: number | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export type NoteTargetType = "plan" | "item" | "session" | "log";

export interface Note {
  id: string;
  targetType: NoteTargetType;
  targetId: string;
  text: string;
  createdAt: string;
  updatedAt: string;
}

/** The whole on-phone database, stored as one versioned document. */
export interface TrainingData {
  version: typeof SCHEMA_VERSION;
  user: User;
  plans: Plan[];
  items: Item[];
  sessions: Session[];
  logs: Log[];
  notes: Note[];
}

export function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function emptyData(): TrainingData {
  const now = nowIso();
  return {
    version: SCHEMA_VERSION,
    user: {
      id: newId(),
      displayName: null,
      email: null,
      createdAt: now,
      updatedAt: now,
    },
    plans: [],
    items: [],
    sessions: [],
    logs: [],
    notes: [],
  };
}
