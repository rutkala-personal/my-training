// MOD-HISTORY-001 — Totals, streaks and per-item history, derived from
// the on-phone document. Nothing here is stored: every number is
// recomputed from sessions and logs, so editing a plan (MOD-PLANS-002)
// or resuming a session (MOD-SESSION-002) can never leave stale totals.
//
// What counts:
// - Totals and streaks count finished sessions only. An interrupted
//   session is not done yet; its logs still show in per-item history
//   and in its own past-session card, and they join the totals when
//   the session is resumed and finished.
// - A streak is consecutive local calendar days with at least one
//   finished session. The current streak stays alive through today:
//   finishing yesterday keeps it until the end of today.

import type { Item, Log, Session, TrainingData } from "../core/model";

export interface HistoryTotals {
  finishedSessions: number;
  /** Sum of finished-session durations (startedAt → finishedAt), seconds. */
  trainingSec: number;
  exercisesLogged: number;
  setsDone: number;
  /** Sets × reps where both are recorded; reps alone otherwise. */
  repsDone: number;
  /** Sets × reps × weight, only where all three are recorded. */
  volumeKg: number;
  /** Finished sessions in the current local week (Monday start). */
  sessionsThisWeek: number;
  currentStreakDays: number;
  longestStreakDays: number;
}

export interface ItemHistoryEntry {
  log: Log;
  session: Session;
  planName: string;
  /** When the work happened: log completion, else session end/start. */
  at: string;
}

export interface ItemHistory {
  item: Item;
  planName: string;
  entries: ItemHistoryEntry[];
  lastDoneAt: string;
  setsDone: number;
  repsDone: number;
  volumeKg: number;
  bestWeightKg: number | null;
}

/** Local YYYY-MM-DD for an instant, matching Session.plannedFor. */
export function localDayOf(iso: string): string {
  const date = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function dayNumber(day: string): number {
  const [y = 1970, m = 1, d = 1] = day.split("-").map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / 86_400_000);
}

/** The day a session counts for: when it finished, else when it started. */
export function sessionDay(session: Session): string | null {
  const at = session.finishedAt ?? session.startedAt;
  return at ? localDayOf(at) : session.plannedFor;
}

export function sessionDurationSec(session: Session): number | null {
  if (!session.startedAt || !session.finishedAt) return null;
  const sec =
    (new Date(session.finishedAt).getTime() -
      new Date(session.startedAt).getTime()) /
    1000;
  return sec > 0 ? sec : null;
}

function logSets(log: Log): number {
  return log.sets ?? 0;
}

function logReps(log: Log): number {
  if (log.reps === null) return 0;
  return log.sets !== null ? log.sets * log.reps : log.reps;
}

function logVolumeKg(log: Log): number {
  if (log.sets === null || log.reps === null || log.weightKg === null) return 0;
  return log.sets * log.reps * log.weightKg;
}

/** Past sessions, newest first: finished, interrupted and missed. */
export function pastSessions(data: TrainingData): Session[] {
  return data.sessions
    .filter(
      (s) =>
        s.status === "finished" || s.status === "interrupted" || s.status === "missed",
    )
    .sort((a, b) =>
      (b.finishedAt ?? b.startedAt ?? b.plannedFor ?? b.createdAt).localeCompare(
        a.finishedAt ?? a.startedAt ?? a.plannedFor ?? a.createdAt,
      ),
    );
}

export function historyTotals(data: TrainingData, now = new Date()): HistoryTotals {
  const finished = data.sessions.filter((s) => s.status === "finished");
  const finishedIds = new Set(finished.map((s) => s.id));
  const finishedLogs = data.logs.filter((log) => finishedIds.has(log.sessionId));

  const trainingSec = finished.reduce(
    (sum, s) => sum + (sessionDurationSec(s) ?? 0),
    0,
  );

  // Streaks over distinct finished days.
  const days = [
    ...new Set(
      finished
        .map(sessionDay)
        .filter((day): day is string => day !== null)
        .map(dayNumber),
    ),
  ].sort((a, b) => a - b);

  let longestStreakDays = 0;
  let run = 0;
  let previous: number | null = null;
  for (const day of days) {
    run = previous !== null && day === previous + 1 ? run + 1 : 1;
    longestStreakDays = Math.max(longestStreakDays, run);
    previous = day;
  }

  const today = dayNumber(localDayOf(now.toISOString()));
  let currentStreakDays = 0;
  const lastDay = days[days.length - 1];
  if (lastDay !== undefined && lastDay >= today - 1) {
    currentStreakDays = 1;
    for (let i = days.length - 1; i > 0; i--) {
      const day = days[i];
      const before = days[i - 1];
      if (day !== undefined && before !== undefined && day === before + 1) {
        currentStreakDays++;
      } else {
        break;
      }
    }
  }

  // Current week, Monday start, in local days.
  const mondayOffset = (now.getDay() + 6) % 7;
  const weekStart = today - mondayOffset;
  const sessionsThisWeek = finished.filter((s) => {
    const day = sessionDay(s);
    return day !== null && dayNumber(day) >= weekStart && dayNumber(day) <= today;
  }).length;

  return {
    finishedSessions: finished.length,
    trainingSec,
    exercisesLogged: finishedLogs.length,
    setsDone: finishedLogs.reduce((sum, log) => sum + logSets(log), 0),
    repsDone: finishedLogs.reduce((sum, log) => sum + logReps(log), 0),
    volumeKg: finishedLogs.reduce((sum, log) => sum + logVolumeKg(log), 0),
    sessionsThisWeek,
    currentStreakDays,
    longestStreakDays,
  };
}

/**
 * Per-item history: every exercise ever logged in a finished or
 * interrupted session, most recently done first. Archived exercises
 * (removed from their plan) keep their history under their old name.
 */
export function itemHistories(data: TrainingData): ItemHistory[] {
  const sessionById = new Map(data.sessions.map((s) => [s.id, s]));
  const itemById = new Map(data.items.map((item) => [item.id, item]));
  const planName = (planId: string | null) =>
    data.plans.find((p) => p.id === planId)?.name ?? "Session";

  const byItem = new Map<string, ItemHistoryEntry[]>();
  for (const log of data.logs) {
    const session = sessionById.get(log.sessionId);
    if (!session || (session.status !== "finished" && session.status !== "interrupted")) {
      continue;
    }
    if (!itemById.has(log.itemId)) continue;
    const entry: ItemHistoryEntry = {
      log,
      session,
      planName: planName(session.planId),
      at: log.completedAt ?? session.finishedAt ?? session.startedAt ?? log.createdAt,
    };
    const entries = byItem.get(log.itemId);
    if (entries) entries.push(entry);
    else byItem.set(log.itemId, [entry]);
  }

  const histories: ItemHistory[] = [];
  for (const [itemId, entries] of byItem) {
    const item = itemById.get(itemId);
    if (!item) continue;
    entries.sort((a, b) => b.at.localeCompare(a.at));
    const weights = entries
      .map((e) => e.log.weightKg)
      .filter((w): w is number => w !== null);
    histories.push({
      item,
      planName: planName(item.planId),
      entries,
      lastDoneAt: entries[0]?.at ?? item.createdAt,
      setsDone: entries.reduce((sum, e) => sum + logSets(e.log), 0),
      repsDone: entries.reduce((sum, e) => sum + logReps(e.log), 0),
      volumeKg: entries.reduce((sum, e) => sum + logVolumeKg(e.log), 0),
      bestWeightKg: weights.length > 0 ? Math.max(...weights) : null,
    });
  }
  return histories.sort((a, b) => b.lastDoneAt.localeCompare(a.lastDoneAt));
}

/** "45 min", "1 h 20 min", "under a minute" — for durations. */
export function durationLabel(totalSec: number): string {
  if (totalSec < 60) return "under a minute";
  const minutes = Math.round(totalSec / 60);
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`;
}

/** Whole numbers stay whole; volume/weight keep one decimal when needed. */
export function numberLabel(value: number): string {
  return new Intl.NumberFormat("en-GB", { maximumFractionDigits: 1 }).format(value);
}
