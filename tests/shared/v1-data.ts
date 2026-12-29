// Test data: a made-up v1 document with every kind of record, with fixed ids and dates.
import type { Item, Log, Note, Plan, Session, TrainingData } from "../../client/src/core/model.ts";

const CREATED = "2026-11-01T08:00:00.000Z";
const EDITED = "2026-12-20T18:00:00.000Z";

/** A plan with its archive time, or null while it is active. */
function plan(id: string, name: string, archivedAt: string | null): Plan {
  return { id, name, createdAt: CREATED, updatedAt: EDITED, archivedAt };
}

/** An exercise with the shared timestamps. */
function item(
  fields: Omit<Item, "createdAt" | "updatedAt" | "archivedAt">,
  archivedAt: string | null = null,
): Item {
  return { ...fields, archivedAt, createdAt: CREATED, updatedAt: EDITED };
}

/** A session with the shared timestamps. */
function session(fields: Omit<Session, "createdAt" | "updatedAt">): Session {
  return { ...fields, createdAt: CREATED, updatedAt: EDITED };
}

/** A log with the shared timestamps. */
function log(fields: Omit<Log, "createdAt" | "updatedAt">): Log {
  return { ...fields, createdAt: CREATED, updatedAt: EDITED };
}

/** A note with the shared timestamps. */
function note(fields: Omit<Note, "createdAt" | "updatedAt">): Note {
  return { ...fields, createdAt: CREATED, updatedAt: EDITED };
}

/** Three plans: Upper and Lower are active, the old circuit is deleted. */
function makePlans(): Plan[] {
  return [
    plan("plan-upper", "Upper", null),
    plan("plan-lower", "Lower", null),
    plan("plan-old", "Old circuit", "2026-11-15T10:00:00.000Z"),
  ];
}

/** The exercises of the Upper plan, including one with only seconds and one without targets. */
function makeUpperItems(): Item[] {
  return [
    item({
      id: "item-upper-squat", planId: "plan-upper", name: "Squat", order: 0,
      sets: 3, reps: 8, weightKg: 40, timeSec: null, restSec: 90,
    }),
    item({
      id: "item-upper-press", planId: "plan-upper", name: "Bench press", order: 1,
      sets: 3, reps: 8, weightKg: 30, timeSec: null, restSec: 90,
    }),
    item({
      id: "item-upper-plank", planId: "plan-upper", name: "Plank", order: 2,
      sets: null, reps: null, weightKg: null, timeSec: 45, restSec: null,
    }),
    item({
      id: "item-upper-stretch", planId: "plan-upper", name: "Stretch", order: 3,
      sets: null, reps: null, weightKg: null, timeSec: null, restSec: null,
    }),
  ];
}

/** The exercises of the Lower plan, including one removed exercise. */
function makeLowerItems(): Item[] {
  return [
    item({
      id: "item-lower-squat", planId: "plan-lower", name: "Squat", order: 0,
      sets: 3, reps: 5, weightKg: 60, timeSec: null, restSec: 120,
    }),
    item({
      id: "item-lower-deadlift", planId: "plan-lower", name: "Deadlift", order: 1,
      sets: 3, reps: 5, weightKg: 80, timeSec: null, restSec: 150,
    }),
    item(
      {
        id: "item-lower-curl", planId: "plan-lower", name: "Leg curl", order: 2,
        sets: 3, reps: 12, weightKg: 20, timeSec: null, restSec: null,
      },
      "2026-12-10T10:00:00.000Z",
    ),
  ];
}

/** The three finished sessions, with their history. */
function makeFinishedSessions(): Session[] {
  return [
    session({
      id: "sess-1", planId: "plan-upper", status: "finished", plannedFor: "2026-11-20",
      startedAt: "2026-11-20T07:00:00.000Z", finishedAt: "2026-11-20T07:50:00.000Z",
    }),
    session({
      id: "sess-2", planId: "plan-lower", status: "finished", plannedFor: "2026-11-23",
      startedAt: "2026-11-23T17:00:00.000Z", finishedAt: "2026-11-23T17:45:00.000Z",
    }),
    session({
      id: "sess-3", planId: "plan-upper", status: "finished", plannedFor: "2026-12-01",
      startedAt: "2026-12-01T07:05:00.000Z", finishedAt: "2026-12-01T07:55:00.000Z",
    }),
  ];
}

/** The sessions that are not finished: in progress, interrupted, missed and planned. */
function makeOpenSessions(): Session[] {
  return [
    session({
      id: "sess-4", planId: "plan-lower", status: "in-progress", plannedFor: "2026-12-29",
      startedAt: "2026-12-29T09:30:00.000Z", finishedAt: null,
    }),
    session({
      id: "sess-5", planId: "plan-old", status: "interrupted", plannedFor: "2026-12-08",
      startedAt: "2026-12-08T07:00:00.000Z", finishedAt: "2026-12-08T07:20:00.000Z",
    }),
    session({
      id: "sess-6", planId: "plan-lower", status: "missed", plannedFor: "2026-12-15",
      startedAt: null, finishedAt: null,
    }),
    session({
      id: "sess-7", planId: "plan-upper", status: "planned", plannedFor: "2026-12-28",
      startedAt: null, finishedAt: null,
    }),
  ];
}

/** The logs of the first finished session and the third one, all with three sets. */
function makeUpperLogs(): Log[] {
  return [
    log({
      id: "log-1", sessionId: "sess-1", itemId: "item-upper-squat",
      sets: 3, reps: 8, weightKg: 40, timeSec: null, restSec: 90,
      completedAt: "2026-11-20T07:15:00.000Z",
    }),
    log({
      id: "log-2", sessionId: "sess-1", itemId: "item-upper-press",
      sets: 3, reps: 8, weightKg: 30, timeSec: null, restSec: 90,
      completedAt: "2026-11-20T07:25:00.000Z",
    }),
    log({
      id: "log-3", sessionId: "sess-1", itemId: "item-upper-plank",
      sets: 3, reps: null, weightKg: null, timeSec: 45, restSec: null,
      completedAt: "2026-11-20T07:35:00.000Z",
    }),
    log({
      id: "log-7", sessionId: "sess-3", itemId: "item-upper-squat",
      sets: 3, reps: 8, weightKg: 40, timeSec: null, restSec: 90,
      completedAt: "2026-12-01T07:15:00.000Z",
    }),
    log({
      id: "log-8", sessionId: "sess-3", itemId: "item-upper-press",
      sets: 3, reps: 8, weightKg: 30, timeSec: null, restSec: 90,
      completedAt: "2026-12-01T07:25:00.000Z",
    }),
    log({
      id: "log-9", sessionId: "sess-3", itemId: "item-upper-stretch",
      sets: 3, reps: null, weightKg: null, timeSec: 30, restSec: null,
      completedAt: "2026-12-01T07:40:00.000Z",
    }),
  ];
}

/** The logs of the second finished session, one of them without a number of sets. */
function makeLowerLogs(): Log[] {
  return [
    log({
      id: "log-4", sessionId: "sess-2", itemId: "item-lower-squat",
      sets: 3, reps: 5, weightKg: 60, timeSec: null, restSec: 120,
      completedAt: "2026-11-23T17:15:00.000Z",
    }),
    log({
      id: "log-5", sessionId: "sess-2", itemId: "item-lower-deadlift",
      sets: 3, reps: 5, weightKg: 80, timeSec: null, restSec: 150,
      completedAt: "2026-11-23T17:30:00.000Z",
    }),
    log({
      id: "log-6", sessionId: "sess-2", itemId: "item-lower-curl",
      sets: null, reps: 12, weightKg: 20, timeSec: null, restSec: null,
      completedAt: null,
    }),
  ];
}

/** One note for each kind of target. */
function makeNotes(): Note[] {
  return [
    note({ id: "note-1", targetType: "plan", targetId: "plan-upper", text: "Warm up longer before the first set." }),
    note({ id: "note-2", targetType: "item", targetId: "item-upper-press", text: "Keep the elbows in." }),
    note({ id: "note-3", targetType: "session", targetId: "sess-1", text: "Felt strong today." }),
    note({ id: "note-4", targetType: "log", targetId: "log-2", text: "The last set was hard." }),
  ];
}

/** A complete made-up v1 document with fixed ids and dates; each call gives a new copy. */
export function makeV1(): TrainingData {
  return {
    version: 1,
    user: {
      id: "user-1",
      displayName: "Sam Example",
      email: null,
      createdAt: CREATED,
      updatedAt: EDITED,
    },
    plans: makePlans(),
    items: [...makeUpperItems(), ...makeLowerItems()],
    sessions: [...makeFinishedSessions(), ...makeOpenSessions()],
    logs: [...makeUpperLogs(), ...makeLowerLogs()],
    notes: makeNotes(),
  };
}
