// MOD-FILES-001 — Export and import plans and history as one file.
// The file is JSON: a small wrapper (app, exportedAt) around the whole
// on-phone TrainingData document — plans, exercises, sessions, logs and
// notes travel together, so history never arrives without the plans and
// exercises it references. Import validates the entire file, field by
// field and reference by reference, before anything on the phone is
// touched; a file that fails validation changes nothing.

import {
  SCHEMA_VERSION,
  type Item,
  type Log,
  type Note,
  type NoteTargetType,
  type Plan,
  type Session,
  type SessionStatus,
  type TrainingData,
  type User,
} from "../core/model";

export const EXPORT_APP = "my-training";
/** Generous for years of logs; stops a huge unrelated file cold. */
export const MAX_IMPORT_BYTES = 10 * 1024 * 1024;

export interface ExportFile {
  app: typeof EXPORT_APP;
  kind: "training-data";
  exportedAt: string;
  data: TrainingData;
}

export function buildExport(data: TrainingData): ExportFile {
  return {
    app: EXPORT_APP,
    kind: "training-data",
    exportedAt: new Date().toISOString(),
    data,
  };
}

/** my-training-2026-12-15.json, in the phone's local day. */
export function exportFileName(now: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `my-training-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}.json`;
}

export interface DataSummary {
  activePlans: number;
  exercises: number;
  sessions: number;
  finishedSessions: number;
  logs: number;
}

export function summarize(data: TrainingData): DataSummary {
  return {
    activePlans: data.plans.filter((plan) => !plan.archivedAt).length,
    exercises: data.items.filter((item) => !item.archivedAt).length,
    sessions: data.sessions.length,
    finishedSessions: data.sessions.filter((s) => s.status === "finished").length,
    logs: data.logs.length,
  };
}

export type ImportResult =
  | { ok: true; data: TrainingData; exportedAt: string | null }
  | { ok: false; error: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim() !== "";
}

function isNullableString(value: unknown): value is string | null {
  return value === null || typeof value === "string";
}

function isIsoInstant(value: unknown): value is string {
  return typeof value === "string" && !Number.isNaN(Date.parse(value));
}

function isNullableIsoInstant(value: unknown): value is string | null {
  return value === null || isIsoInstant(value);
}

/** YYYY-MM-DD naming a real calendar day, matching Session.plannedFor. */
function isDayString(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return false;
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` === value
  );
}

/** Same rule as the forms (core/fields.ts): null, or a number above 0. */
function isNullablePositive(
  value: unknown,
  integer: boolean,
): value is number | null {
  if (value === null) return true;
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) return false;
  return !integer || Number.isInteger(value);
}

const SESSION_STATUSES: SessionStatus[] = [
  "planned",
  "in-progress",
  "finished",
  "interrupted",
  "missed",
];

const NOTE_TARGET_TYPES: NoteTargetType[] = ["plan", "item", "session", "log"];

/** The five numeric fields shared by items and logs. */
function numericFields(
  record: Record<string, unknown>,
): Pick<Item, "sets" | "reps" | "weightKg" | "timeSec" | "restSec"> | null {
  const { sets, reps, weightKg, timeSec, restSec } = record;
  if (
    !isNullablePositive(sets, true) ||
    !isNullablePositive(reps, true) ||
    !isNullablePositive(weightKg, false) ||
    !isNullablePositive(timeSec, true) ||
    !isNullablePositive(restSec, true)
  ) {
    return null;
  }
  return { sets, reps, weightKg, timeSec, restSec };
}

function parseUser(value: unknown): User | null {
  if (!isRecord(value)) return null;
  if (!isNonEmptyString(value.id)) return null;
  if (!isNullableString(value.displayName) || !isNullableString(value.email)) return null;
  if (!isIsoInstant(value.createdAt) || !isIsoInstant(value.updatedAt)) return null;
  return {
    id: value.id,
    displayName: value.displayName,
    email: value.email,
    createdAt: value.createdAt,
    updatedAt: value.updatedAt,
  };
}

function parsePlans(value: unknown): Plan[] | null {
  if (!Array.isArray(value)) return null;
  const plans: Plan[] = [];
  for (const entry of value) {
    if (!isRecord(entry)) return null;
    if (!isNonEmptyString(entry.id) || !isNonEmptyString(entry.name)) return null;
    if (!isIsoInstant(entry.createdAt) || !isIsoInstant(entry.updatedAt)) return null;
    const archivedAt = entry.archivedAt ?? null;
    if (!isNullableIsoInstant(archivedAt)) return null;
    plans.push({
      id: entry.id,
      name: entry.name,
      createdAt: entry.createdAt,
      updatedAt: entry.updatedAt,
      archivedAt,
    });
  }
  return plans;
}

function parseItems(value: unknown, planIds: Set<string>): Item[] | null {
  if (!Array.isArray(value)) return null;
  const items: Item[] = [];
  for (const entry of value) {
    if (!isRecord(entry)) return null;
    if (!isNonEmptyString(entry.id) || !isNonEmptyString(entry.name)) return null;
    if (typeof entry.planId !== "string" || !planIds.has(entry.planId)) return null;
    if (
      typeof entry.order !== "number" ||
      !Number.isInteger(entry.order) ||
      entry.order < 0
    ) {
      return null;
    }
    const numbers = numericFields(entry);
    if (!numbers) return null;
    if (!isIsoInstant(entry.createdAt) || !isIsoInstant(entry.updatedAt)) return null;
    const archivedAt = entry.archivedAt ?? null;
    if (!isNullableIsoInstant(archivedAt)) return null;
    items.push({
      id: entry.id,
      planId: entry.planId,
      name: entry.name,
      order: entry.order,
      ...numbers,
      createdAt: entry.createdAt,
      updatedAt: entry.updatedAt,
      archivedAt,
    });
  }
  return items;
}

function parseSessions(value: unknown, planIds: Set<string>): Session[] | null {
  if (!Array.isArray(value)) return null;
  const sessions: Session[] = [];
  for (const entry of value) {
    if (!isRecord(entry)) return null;
    if (!isNonEmptyString(entry.id)) return null;
    if (
      entry.planId !== null &&
      (typeof entry.planId !== "string" || !planIds.has(entry.planId))
    ) {
      return null;
    }
    if (
      typeof entry.status !== "string" ||
      !SESSION_STATUSES.includes(entry.status as SessionStatus)
    ) {
      return null;
    }
    if (entry.plannedFor !== null && !isDayString(entry.plannedFor)) return null;
    if (!isNullableIsoInstant(entry.startedAt)) return null;
    if (!isNullableIsoInstant(entry.finishedAt)) return null;
    if (!isIsoInstant(entry.createdAt) || !isIsoInstant(entry.updatedAt)) return null;
    sessions.push({
      id: entry.id,
      planId: entry.planId,
      status: entry.status as SessionStatus,
      plannedFor: entry.plannedFor,
      startedAt: entry.startedAt,
      finishedAt: entry.finishedAt,
      createdAt: entry.createdAt,
      updatedAt: entry.updatedAt,
    });
  }
  return sessions;
}

function parseLogs(
  value: unknown,
  sessionIds: Set<string>,
  itemIds: Set<string>,
): Log[] | null {
  if (!Array.isArray(value)) return null;
  const logs: Log[] = [];
  for (const entry of value) {
    if (!isRecord(entry)) return null;
    if (!isNonEmptyString(entry.id)) return null;
    if (typeof entry.sessionId !== "string" || !sessionIds.has(entry.sessionId)) {
      return null;
    }
    if (typeof entry.itemId !== "string" || !itemIds.has(entry.itemId)) return null;
    const numbers = numericFields(entry);
    if (!numbers) return null;
    if (!isNullableIsoInstant(entry.completedAt)) return null;
    if (!isIsoInstant(entry.createdAt) || !isIsoInstant(entry.updatedAt)) return null;
    logs.push({
      id: entry.id,
      sessionId: entry.sessionId,
      itemId: entry.itemId,
      ...numbers,
      completedAt: entry.completedAt,
      createdAt: entry.createdAt,
      updatedAt: entry.updatedAt,
    });
  }
  return logs;
}

function parseNotes(
  value: unknown,
  targets: Record<NoteTargetType, Set<string>>,
): Note[] | null {
  if (!Array.isArray(value)) return null;
  const notes: Note[] = [];
  for (const entry of value) {
    if (!isRecord(entry)) return null;
    if (!isNonEmptyString(entry.id) || typeof entry.text !== "string") return null;
    if (
      typeof entry.targetType !== "string" ||
      !NOTE_TARGET_TYPES.includes(entry.targetType as NoteTargetType)
    ) {
      return null;
    }
    const targetType = entry.targetType as NoteTargetType;
    if (typeof entry.targetId !== "string" || !targets[targetType].has(entry.targetId)) {
      return null;
    }
    if (!isIsoInstant(entry.createdAt) || !isIsoInstant(entry.updatedAt)) return null;
    notes.push({
      id: entry.id,
      targetType,
      targetId: entry.targetId,
      text: entry.text,
      createdAt: entry.createdAt,
      updatedAt: entry.updatedAt,
    });
  }
  return notes;
}

function hasDuplicateIds(entries: { id: string }[]): boolean {
  return new Set(entries.map((entry) => entry.id)).size !== entries.length;
}

const NOT_A_FILE =
  "This file isn't a my-training export. Choose a file exported from this app.";
const DAMAGED =
  "This export file is damaged or incomplete, so it can't be imported safely.";

/**
 * Parse and fully validate an export file's text. Accepts the wrapped
 * export format and a bare TrainingData document. On success returns a
 * clean document built field by field — unknown fields never come in.
 * On any failure returns an error and nothing is changed anywhere.
 */
export function parseImport(text: string): ImportResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, error: NOT_A_FILE };
  }
  if (!isRecord(parsed)) return { ok: false, error: NOT_A_FILE };

  let exportedAt: string | null = null;
  let document: unknown = parsed;
  if ("app" in parsed || "data" in parsed) {
    if (parsed.app !== EXPORT_APP || !isRecord(parsed.data)) {
      return { ok: false, error: NOT_A_FILE };
    }
    exportedAt = isIsoInstant(parsed.exportedAt) ? parsed.exportedAt : null;
    document = parsed.data;
  }
  if (!isRecord(document)) return { ok: false, error: NOT_A_FILE };

  if (typeof document.version !== "number") return { ok: false, error: NOT_A_FILE };
  if (document.version !== SCHEMA_VERSION) {
    return {
      ok: false,
      error:
        "This file was exported by a different version of my-training and can't be imported here.",
    };
  }

  const user = parseUser(document.user);
  const plans = parsePlans(document.plans);
  if (!user || !plans || hasDuplicateIds(plans)) return { ok: false, error: DAMAGED };
  const planIds = new Set(plans.map((plan) => plan.id));

  const items = parseItems(document.items, planIds);
  if (!items || hasDuplicateIds(items)) return { ok: false, error: DAMAGED };
  const itemIds = new Set(items.map((item) => item.id));

  const sessions = parseSessions(document.sessions, planIds);
  if (!sessions || hasDuplicateIds(sessions)) return { ok: false, error: DAMAGED };
  const sessionIds = new Set(sessions.map((session) => session.id));

  const logs = parseLogs(document.logs, sessionIds, itemIds);
  if (!logs || hasDuplicateIds(logs)) return { ok: false, error: DAMAGED };

  const notes = parseNotes(document.notes, {
    plan: planIds,
    item: itemIds,
    session: sessionIds,
    log: new Set(logs.map((log) => log.id)),
  });
  if (!notes || hasDuplicateIds(notes)) return { ok: false, error: DAMAGED };

  return {
    ok: true,
    exportedAt,
    data: { version: SCHEMA_VERSION, user, plans, items, sessions, logs, notes },
  };
}
