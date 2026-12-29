// MOD-TODAY-001 — Today screen: the next session first, and when
// nothing is planned, the last finished session to repeat.
// Which of those Today leads with is decided in today/nextSession.ts.
// Repeating starts a brand-new session from the same plan as it stands
// now — the finished session and its logs stay untouched in History,
// and what was logged last time is shown next to each exercise so the
// repeat starts from real numbers, not memory. With no finished
// session yet, Today points at Plans instead of sitting empty.

import { CalendarDays, ClipboardList, Play, Repeat } from "lucide-react";
import type { Log, Session, SessionStatus, TrainingData } from "../core/model";
import type { StorageStatus } from "../core/storage";
import type { GoogleProfile } from "../core/auth";
import { AccountCard } from "../core/AccountCard";
import { EmptyState } from "../core/states";
import { FilesCard } from "../files/FilesCard";
import { itemSummary, planItems } from "../plans/format";
import { localDay, todayView, type TodayView } from "./nextSession";

function todayLabel(): string {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());
}

function dayLabel(day: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(new Date(`${day}T00:00:00`));
}

/** "today", "yesterday", or the day itself — for the last session. */
function finishedLabel(session: Session, today: string): string {
  const at = session.finishedAt ?? session.startedAt ?? session.createdAt;
  const day = localDay(new Date(at));
  if (day === today) return "finished today";
  const yesterday = new Date(`${today}T00:00:00`);
  yesterday.setDate(yesterday.getDate() - 1);
  if (day === localDay(yesterday)) return "finished yesterday";
  return `finished ${dayLabel(day)}`;
}

const STATUS_LABEL: Record<SessionStatus, string> = {
  planned: "Planned",
  "in-progress": "In progress",
  finished: "Finished",
  interrupted: "Interrupted",
  missed: "Missed",
};

function planName(data: TrainingData, session: Session): string {
  return data.plans.find((p) => p.id === session.planId)?.name ?? "Session";
}

interface CardAction {
  label: string;
  ariaLabel: string;
  icon: "play" | "repeat" | "plans" | "none";
  onClick: () => void;
}

interface CardRow {
  key: string;
  name: string;
  detail: string;
  /** Repeat card only: what was actually logged last time. */
  lastTime?: string;
}

function SessionCard({
  kicker,
  title,
  meta,
  note,
  rows,
  primaryAction,
  secondaryAction,
}: {
  kicker: string;
  title: string;
  meta: string;
  note?: string;
  rows: CardRow[];
  primaryAction?: CardAction;
  secondaryAction?: CardAction;
}) {
  const renderAction = (action: CardAction, primary: boolean) => (
    <button
      type="button"
      aria-label={action.ariaLabel}
      onClick={action.onClick}
      className={
        primary
          ? "flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-5 text-base font-bold text-[var(--on-accent)]"
          : "flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-[var(--border)] px-5 text-base font-bold text-[var(--text)]"
      }
    >
      {action.icon === "play" && <Play size={20} aria-hidden />}
      {action.icon === "repeat" && <Repeat size={20} aria-hidden />}
      {action.icon === "plans" && <ClipboardList size={20} aria-hidden />}
      {action.label}
    </button>
  );

  return (
    <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-5 py-5">
      <p className="text-sm font-semibold uppercase tracking-widest text-[var(--accent)]">
        {kicker}
      </p>
      <h2 className="mt-1 text-2xl font-extrabold text-[var(--text)]">{title}</h2>
      <p className="mt-1 text-sm text-[var(--dim)]">{meta}</p>
      {note && <p className="mt-3 text-base text-[var(--dim)]">{note}</p>}
      {rows.length > 0 && (
        <ul className="mt-4 divide-y divide-[var(--border)]">
          {rows.map((row) => (
            <li key={row.key} className="py-3 first:pt-0 last:pb-0">
              <p className="text-base font-bold text-[var(--text)]">{row.name}</p>
              <p className="text-sm text-[var(--dim)]">{row.detail}</p>
              {row.lastTime && (
                <p className="text-sm font-semibold text-[var(--accent)]">
                  {row.lastTime}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
      {(primaryAction || secondaryAction) && (
        <div className="mt-5 flex flex-col gap-3">
          {primaryAction && renderAction(primaryAction, true)}
          {secondaryAction && renderAction(secondaryAction, false)}
        </div>
      )}
    </div>
  );
}

function planRows(data: TrainingData, session: Session): CardRow[] {
  return planItems(data, session.planId).map((item) => ({
    key: item.id,
    name: item.name,
    detail: itemSummary(item),
  }));
}

function sessionMeta(data: TrainingData, session: Session): string {
  const items = planItems(data, session.planId);
  return [
    STATUS_LABEL[session.status],
    session.plannedFor ? dayLabel(session.plannedFor) : null,
    items.length > 0
      ? `${items.length} ${items.length === 1 ? "exercise" : "exercises"}`
      : null,
  ]
    .filter((part) => part !== null)
    .join(" · ");
}

/** What was logged for one exercise last time, in plain words. */
function lastTimeLabel(log: Log): string {
  const summary = itemSummary(log);
  return summary === "No targets set"
    ? "Logged last time, no values recorded"
    : `Last time: ${summary}`;
}

export function TodayScreen({
  data,
  storageStatus,
  onSignedIn,
  onSignedOut,
  onContinueSession,
  onResumeSession,
  onStartPlannedSession,
  onMarkMissed,
  onRepeatSession,
  onGoPlans,
  onImportData,
}: {
  data: TrainingData;
  storageStatus: StorageStatus;
  onSignedIn: (profile: GoogleProfile) => void;
  onSignedOut: () => void;
  /** MOD-FILES-001: replace the document with an imported file's data. */
  onImportData: (data: TrainingData) => boolean;
  onContinueSession: () => void;
  /** MOD-SESSION-002: back into an interrupted session. */
  onResumeSession: (sessionId: string) => void;
  /** MOD-SESSION-002: start a planned session now (late is fine). */
  onStartPlannedSession: (sessionId: string) => void;
  /** MOD-SESSION-002: a planned session that did not happen. */
  onMarkMissed: (sessionId: string) => void;
  /** MOD-TODAY-001: start a new session from the last session's plan. */
  onRepeatSession: (planId: string) => void;
  /** MOD-TODAY-001: the way forward when Today has nothing to start. */
  onGoPlans: () => void;
}) {
  const today = localDay(new Date());
  const view: TodayView = todayView(data, today);

  const goPlansAction: CardAction = {
    label: "Go to Plans",
    ariaLabel: "Go to Plans",
    icon: "plans",
    onClick: onGoPlans,
  };

  const renderView = () => {
    switch (view.kind) {
      case "in-progress":
        return (
          <SessionCard
            kicker="In progress"
            title={planName(data, view.session)}
            meta={sessionMeta(data, view.session)}
            rows={planRows(data, view.session)}
            primaryAction={{
              label: "Continue session",
              ariaLabel: "Continue session",
              icon: "play",
              onClick: onContinueSession,
            }}
          />
        );
      case "interrupted":
        return (
          <SessionCard
            kicker="Interrupted — resume when ready"
            title={planName(data, view.session)}
            meta={sessionMeta(data, view.session)}
            rows={planRows(data, view.session)}
            primaryAction={{
              label: "Resume session",
              ariaLabel: "Resume session",
              icon: "play",
              onClick: () => onResumeSession(view.session.id),
            }}
          />
        );
      case "overdue-planned":
      case "planned-today": {
        const overdue = view.kind === "overdue-planned";
        return (
          <SessionCard
            kicker={overdue ? "Planned — did it happen?" : "Planned for today"}
            title={planName(data, view.session)}
            meta={sessionMeta(data, view.session)}
            rows={planRows(data, view.session)}
            primaryAction={{
              label: overdue ? "Start now" : "Start session",
              ariaLabel: overdue ? "Start session now" : "Start session",
              icon: "play",
              onClick: () => onStartPlannedSession(view.session.id),
            }}
            secondaryAction={{
              label: "Mark as missed",
              ariaLabel: "Mark session as missed",
              icon: "none",
              onClick: () => onMarkMissed(view.session.id),
            }}
          />
        );
      }
      case "next-planned":
        return (
          <SessionCard
            kicker={
              view.inDays === 1
                ? "Next planned — tomorrow"
                : `Next planned — in ${view.inDays} days`
            }
            title={planName(data, view.session)}
            meta={sessionMeta(data, view.session)}
            rows={planRows(data, view.session)}
          />
        );
      case "repeat-last": {
        const { session, plan, repeatable } = view;
        const logs = data.logs.filter((log) => log.sessionId === session.id);
        const logByItem = new Map(logs.map((log) => [log.itemId, log]));
        const rows: CardRow[] = repeatable
          ? planItems(data, session.planId).map((item) => {
              const log = logByItem.get(item.id);
              return {
                key: item.id,
                name: item.name,
                detail: itemSummary(item),
                lastTime: log ? lastTimeLabel(log) : undefined,
              };
            })
          : [];
        return (
          <SessionCard
            kicker="Nothing planned — repeat your last session?"
            title={plan?.name ?? planName(data, session)}
            meta={`${finishedLabel(session, today)} · ${logs.length} ${logs.length === 1 ? "exercise" : "exercises"} logged`}
            note={
              repeatable
                ? undefined
                : plan === null || plan.archivedAt
                  ? "That plan was deleted, so it cannot be repeated. Its history stays in History — pick another plan to train today."
                  : "That plan has no exercises now, so it cannot be repeated. Add exercises to it in Plans, or pick another plan."
            }
            rows={rows}
            primaryAction={
              repeatable && plan
                ? {
                    label: "Repeat session",
                    ariaLabel: `Repeat last session ${plan.name}`,
                    icon: "repeat",
                    onClick: () => onRepeatSession(plan.id),
                  }
                : goPlansAction
            }
            secondaryAction={
              repeatable
                ? {
                    label: "Choose another plan",
                    ariaLabel: "Choose another plan",
                    icon: "plans",
                    onClick: onGoPlans,
                  }
                : undefined
            }
          />
        );
      }
      case "choose-plan":
        return (
          <>
            <EmptyState
              Icon={CalendarDays}
              title="No session planned"
              body="Nothing is planned and there is no finished session to repeat yet. Start one of your plans and it will show here next time."
            />
            <button
              type="button"
              aria-label="Go to Plans"
              onClick={onGoPlans}
              className="mt-4 flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-5 text-base font-bold text-[var(--on-accent)]"
            >
              <ClipboardList size={20} aria-hidden />
              Go to Plans
            </button>
          </>
        );
      case "no-plans":
        return (
          <>
            <EmptyState
              Icon={CalendarDays}
              title="No plans yet"
              body="Create your first plan — a named session with its exercises in order — and your next session will show here."
            />
            <button
              type="button"
              aria-label="Go to Plans"
              onClick={onGoPlans}
              className="mt-4 flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-5 text-base font-bold text-[var(--on-accent)]"
            >
              <ClipboardList size={20} aria-hidden />
              Go to Plans
            </button>
          </>
        );
    }
  };

  return (
    <section aria-label="Today">
      <p className="text-sm font-semibold uppercase tracking-widest text-[var(--accent)]">
        {todayLabel()}
      </p>
      <h1 className="mt-2 text-5xl font-extrabold leading-none text-[var(--text)]">
        Today
      </h1>
      <div className="mt-8">{renderView()}</div>
      <AccountCard user={data.user} onSignedIn={onSignedIn} onSignedOut={onSignedOut} />
      <FilesCard data={data} onImport={onImportData} />
      {storageStatus === "ready" && (
        <p className="mt-4 text-sm text-[var(--dim)]">Saved on this phone. Works offline.</p>
      )}
    </section>
  );
}
