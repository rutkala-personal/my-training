// CORE-002 — On-phone storage.
// The whole TrainingData document lives in localStorage under one versioned
// key, so it works offline and file export (FILES-001) can take it as-is.
// No server calls: nothing here may block offline use.

import {
  SCHEMA_VERSION,
  emptyData,
  type TrainingData,
} from "./model";

export const STORAGE_KEY = "my-training:data:v1";
const BACKUP_KEY = "my-training:data:corrupt-backup";

export type StorageStatus =
  /** Loaded existing data, or created and saved a fresh document. */
  | "ready"
  /** Stored data was unreadable; the raw copy was kept under a backup key
   *  and a fresh document started, so nothing is silently destroyed. */
  | "recovered"
  /** localStorage is unavailable (blocked/full); data will not persist. */
  | "unavailable";

export interface LoadResult {
  data: TrainingData;
  status: StorageStatus;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Shape check only — field-level validation belongs to the module tickets. */
function isTrainingData(value: unknown): value is TrainingData {
  if (!isRecord(value)) return false;
  if (value.version !== SCHEMA_VERSION) return false;
  if (!isRecord(value.user) || typeof value.user.id !== "string") return false;
  return (
    Array.isArray(value.plans) &&
    Array.isArray(value.items) &&
    Array.isArray(value.sessions) &&
    Array.isArray(value.logs) &&
    Array.isArray(value.notes)
  );
}

export function saveData(data: TrainingData): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function loadData(): LoadResult {
  let raw: string | null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {
    return { data: emptyData(), status: "unavailable" };
  }

  if (raw === null) {
    const data = emptyData();
    return { data, status: saveData(data) ? "ready" : "unavailable" };
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (isTrainingData(parsed)) {
      return { data: parsed, status: "ready" };
    }
    throw new Error("Stored data does not match the current schema");
  } catch {
    try {
      localStorage.setItem(BACKUP_KEY, raw);
    } catch {
      // Backup is best-effort; starting fresh must not be blocked by it.
    }
    const data = emptyData();
    saveData(data);
    return { data, status: "recovered" };
  }
}
