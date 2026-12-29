// MOD-TODAY-001 — What Today shows, decided in one place.
// The next session wins, in this order: one already in progress, one
// interrupted and waiting to resume, a planned session whose day has
// passed (it asks what happened), one planned for today, then the next
// planned day. When nothing is planned, Today is not empty if the user
// has trained before: the last finished session is offered to repeat.
// Only with no finished session at all does Today fall back to pointing
// at Plans — to create the first plan, or to start one that exists.
// Pure and derived from the on-phone document; nothing new is stored.

import type { Plan, Session, TrainingData } from "../core/model";
import { planItems } from "../plans/format";

export type TodayView =
  | { kind: "in-progress"; session: Session }
  | { kind: "interrupted"; session: Session }
  | { kind: "overdue-planned"; session: Session }
  | { kind: "planned-today"; session: Session }
  | { kind: "next-planned"; session: Session; inDays: number }
  | {
      kind: "repeat-last";
      session: Session;
      plan: Plan | null;
      /** False when the plan was deleted or now has no exercises. */
      repeatable: boolean;
    }
  | { kind: "choose-plan" }
  | { kind: "no-plans" };

/** Local YYYY-MM-DD, matching Session.plannedFor. */
export function localDay(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function dayNumber(day: string): number {
  const [y = 1970, m = 1, d = 1] = day.split("-").map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / 86_400_000);
}

function byCreatedAt(a: Session, b: Session): number {
  return a.createdAt.localeCompare(b.createdAt);
}

/** When a session ended, for ordering finished and interrupted ones. */
function endedAt(session: Session): string {
  return session.finishedAt ?? session.startedAt ?? session.createdAt;
}

/**
 * The one thing Today leads with. `today` is the local YYYY-MM-DD, so
 * the choice can be checked for any day without touching the clock.
 */
export function todayView(data: TrainingData, today: string): TodayView {
  const inProgress = data.sessions
    .filter((s) => s.status === "in-progress")
    .sort(byCreatedAt)[0];
  if (inProgress) return { kind: "in-progress", session: inProgress };

  // An interrupted session waits to be resumed before anything new is
  // suggested; the most recent one first.
  const interrupted = data.sessions
    .filter((s) => s.status === "interrupted")
    .sort((a, b) => endedAt(b).localeCompare(endedAt(a)))[0];
  if (interrupted) return { kind: "interrupted", session: interrupted };

  const planned = data.sessions.filter(
    (s) => s.status === "planned" && s.plannedFor !== null,
  );
  // A planned session whose day has passed asks what happened, oldest
  // first, before today's or a future plan is shown.
  const overdue = planned
    .filter((s) => (s.plannedFor ?? "") < today)
    .sort((a, b) => (a.plannedFor ?? "").localeCompare(b.plannedFor ?? "") || byCreatedAt(a, b))[0];
  if (overdue) return { kind: "overdue-planned", session: overdue };

  const plannedToday = planned
    .filter((s) => s.plannedFor === today)
    .sort(byCreatedAt)[0];
  if (plannedToday) return { kind: "planned-today", session: plannedToday };

  const nextPlanned = planned
    .filter((s) => (s.plannedFor ?? "") > today)
    .sort((a, b) => (a.plannedFor ?? "").localeCompare(b.plannedFor ?? "") || byCreatedAt(a, b))[0];
  if (nextPlanned && nextPlanned.plannedFor) {
    return {
      kind: "next-planned",
      session: nextPlanned,
      inDays: dayNumber(nextPlanned.plannedFor) - dayNumber(today),
    };
  }

  // Nothing planned: offer the last finished session to repeat. It is
  // only repeatable while its plan still exists with exercises in it;
  // a deleted plan keeps its history but cannot be trained again.
  const lastFinished = data.sessions
    .filter((s) => s.status === "finished")
    .sort((a, b) => endedAt(b).localeCompare(endedAt(a)) || byCreatedAt(b, a))[0];
  if (lastFinished) {
    const plan = data.plans.find((p) => p.id === lastFinished.planId) ?? null;
    const repeatable =
      plan !== null && !plan.archivedAt && planItems(data, plan.id).length > 0;
    return { kind: "repeat-last", session: lastFinished, plan, repeatable };
  }

  const hasActivePlan = data.plans.some((plan) => !plan.archivedAt);
  return hasActivePlan ? { kind: "choose-plan" } : { kind: "no-plans" };
}
