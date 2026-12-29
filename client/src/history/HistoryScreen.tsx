// MOD-HISTORY-001 — History: past sessions, per-item history, totals
// and streaks. Everything is derived on the phone from sessions and
// logs (history/stats.ts); nothing new is stored. Interrupted sessions
// can still be resumed and missed ones un-marked here (MOD-SESSION-002).

import { useState } from "react";
import { ChevronDown, Flame, History, Play } from "lucide-react";
import type { Session, SessionStatus, TrainingData } from "../core/model";
import { EmptyState } from "../core/states";
import { itemSummary } from "../plans/format";
import {
  durationLabel,
  historyTotals,
  itemHistories,
  numberLabel,
  pastSessions,
  sessionDurationSec,
  type ItemHistory,
} from "./stats";

const STATUS_LABEL: Record<SessionStatus, string> = {
  planned: "Planned",
  "in-progress": "In progress",
  finished: "Finished",
  interrupted: "Interrupted",
  missed: "Missed",
};

function dayLabel(day: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(new Date(`${day}T00:00:00`));
}

function instantLabel(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

function planName(data: TrainingData, session: Session): string {
  return data.plans.find((p) => p.id === session.planId)?.name ?? "Session";
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-[var(--radius)] bg-[var(--bg)] px-4 py-4">
      <p className="text-3xl font-extrabold leading-none tabular-nums text-[var(--text)]">
        {value}
      </p>
      <p className="mt-1 text-sm font-semibold text-[var(--dim)]">{label}</p>
    </div>
  );
}

function TotalsCard({ data }: { data: TrainingData }) {
  const totals = historyTotals(data);
  const streak = totals.currentStreakDays;
  return (
    <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-5 py-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-[var(--text)]">Totals</h2>
          <p className="mt-1 text-sm text-[var(--dim)]">
            All time, finished sessions
            {totals.sessionsThisWeek > 0
              ? ` · ${totals.sessionsThisWeek} this week`
              : ""}
          </p>
        </div>
        <div className="text-right">
          <p className="flex items-center justify-end gap-1 text-3xl font-extrabold leading-none tabular-nums text-[var(--accent)]">
            <Flame size={26} aria-hidden />
            {streak}
          </p>
          <p className="mt-1 text-sm font-semibold text-[var(--dim)]">
            {streak === 1 ? "day streak" : "day streak"}
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <Stat
          value={String(totals.finishedSessions)}
          label={totals.finishedSessions === 1 ? "session finished" : "sessions finished"}
        />
        <Stat
          value={totals.trainingSec > 0 ? durationLabel(totals.trainingSec) : "0 min"}
          label="time trained"
        />
        <Stat value={String(totals.exercisesLogged)} label="exercises logged" />
        <Stat value={String(totals.setsDone)} label="sets done" />
      </div>

      <p className="mt-4 text-sm leading-relaxed text-[var(--dim)]">
        {totals.repsDone > 0 && <>{numberLabel(totals.repsDone)} reps in total. </>}
        {totals.volumeKg > 0 && (
          <>{numberLabel(totals.volumeKg)} kg lifted (sets × reps × weight). </>
        )}
        {totals.longestStreakDays > 0 &&
          (streak >= totals.longestStreakDays
            ? "This is your longest streak."
            : `Longest streak: ${totals.longestStreakDays} ${totals.longestStreakDays === 1 ? "day" : "days"}.`)}
      </p>
    </div>
  );
}

function SessionCard({
  data,
  session,
  resumeBlocked,
  onResumeSession,
  onUndoMissed,
}: {
  data: TrainingData;
  session: Session;
  resumeBlocked: boolean;
  onResumeSession: (sessionId: string) => void;
  onUndoMissed: (sessionId: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const name = planName(data, session);
  const when =
    session.status === "missed" ? null : (session.finishedAt ?? session.startedAt);
  const durationSec = sessionDurationSec(session);
  const logs = data.logs
    .filter((log) => log.sessionId === session.id)
    .sort((a, b) =>
      (a.completedAt ?? a.createdAt).localeCompare(b.completedAt ?? b.createdAt),
    );
  const itemName = (itemId: string) =>
    data.items.find((item) => item.id === itemId)?.name ?? "Exercise";

  return (
    <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-5 py-5">
      <h3 className="text-xl font-extrabold text-[var(--text)]">{name}</h3>
      <p className="mt-1 text-sm text-[var(--dim)]">
        {STATUS_LABEL[session.status]}
        {when
          ? ` · ${instantLabel(when)}`
          : session.plannedFor
            ? ` · ${dayLabel(session.plannedFor)}`
            : ""}
        {durationSec !== null && session.status === "finished"
          ? ` · ${durationLabel(durationSec)}`
          : ""}
        {logs.length > 0
          ? ` · ${logs.length} ${logs.length === 1 ? "exercise" : "exercises"} logged`
          : ""}
      </p>

      {logs.length > 0 && (
        <>
          <button
            type="button"
            aria-label={`${open ? "Hide" : "Show"} exercises for ${name}`}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
            className="mt-3 flex min-h-11 items-center gap-1 rounded-full px-2 text-base font-bold text-[var(--accent)]"
          >
            {open ? "Hide exercises" : "Show exercises"}
            <ChevronDown
              size={18}
              aria-hidden
              className={open ? "rotate-180" : undefined}
            />
          </button>
          {open && (
            <ul className="mt-1 divide-y divide-[var(--border)]">
              {logs.map((log) => (
                <li key={log.id} className="py-3">
                  <p className="text-base font-bold text-[var(--text)]">
                    {itemName(log.itemId)}
                  </p>
                  <p className="text-sm text-[var(--dim)]">{itemSummary(log)}</p>
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      {session.status === "interrupted" && (
        <>
          <button
            type="button"
            aria-label={`Resume session ${name}`}
            disabled={resumeBlocked}
            onClick={() => onResumeSession(session.id)}
            className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-5 text-base font-bold text-[var(--on-accent)] disabled:opacity-30"
          >
            <Play size={18} aria-hidden />
            Resume session
          </button>
          {resumeBlocked && (
            <p className="mt-2 text-sm text-[var(--dim)]">
              Finish or interrupt the session in progress first.
            </p>
          )}
        </>
      )}
      {session.status === "missed" && (
        <button
          type="button"
          aria-label={`Undo missed, plan ${name} again`}
          onClick={() => onUndoMissed(session.id)}
          className="mt-4 flex min-h-12 w-full items-center justify-center rounded-full border border-[var(--border)] px-5 text-base font-bold text-[var(--text)]"
        >
          Not missed — plan again
        </button>
      )}
    </div>
  );
}

function ItemHistoryCard({ history }: { history: ItemHistory }) {
  const [open, setOpen] = useState(false);
  const { item, entries } = history;
  const summaryParts: string[] = [
    `${entries.length} ${entries.length === 1 ? "time" : "times"}`,
    `last ${instantLabel(history.lastDoneAt)}`,
  ];
  if (history.bestWeightKg !== null) {
    summaryParts.push(`best ${numberLabel(history.bestWeightKg)} kg`);
  }
  if (history.setsDone > 0) summaryParts.push(`${history.setsDone} sets in total`);

  return (
    <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-5 py-5">
      <button
        type="button"
        aria-label={`${open ? "Hide" : "Show"} history for ${item.name}`}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex min-h-11 w-full items-start justify-between gap-3 text-left"
      >
        <span className="min-w-0">
          <span className="block text-lg font-extrabold text-[var(--text)]">
            {item.name}
          </span>
          <span className="mt-0.5 block text-sm text-[var(--dim)]">
            {history.planName}
            {item.archivedAt ? " · removed from plan" : ""}
          </span>
          <span className="mt-1 block text-sm text-[var(--dim)]">
            {summaryParts.join(" · ")}
          </span>
        </span>
        <ChevronDown
          size={20}
          aria-hidden
          className={`mt-1 shrink-0 text-[var(--dim)] ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <ul className="mt-2 divide-y divide-[var(--border)]">
          {entries.map((entry) => (
            <li key={entry.log.id} className="py-3">
              <p className="text-base font-bold text-[var(--text)]">
                {itemSummary(entry.log)}
              </p>
              <p className="text-sm text-[var(--dim)]">
                {instantLabel(entry.at)} · {entry.planName}
                {entry.session.status === "interrupted" ? " · interrupted" : ""}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function HistoryScreen({
  data,
  onResumeSession,
  onUndoMissed,
}: {
  data: TrainingData;
  /** MOD-SESSION-002: back into an interrupted session. */
  onResumeSession: (sessionId: string) => void;
  /** MOD-SESSION-002: a missed session goes back to planned. */
  onUndoMissed: (sessionId: string) => void;
}) {
  const resumeBlocked = data.sessions.some((s) => s.status === "in-progress");
  const past = pastSessions(data);
  const histories = itemHistories(data);

  return (
    <section aria-label="History">
      <h1 className="text-5xl font-extrabold leading-none text-[var(--text)]">History</h1>
      {past.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            Icon={History}
            title="Nothing logged yet"
            body="Finished sessions will show here, with your totals, streaks and the history of every exercise."
          />
        </div>
      ) : (
        <>
          <div className="mt-8">
            <TotalsCard data={data} />
          </div>

          <h2 className="mt-10 text-2xl font-extrabold text-[var(--text)]">
            Past sessions
          </h2>
          <div className="mt-4 space-y-4">
            {past.map((session) => (
              <SessionCard
                key={session.id}
                data={data}
                session={session}
                resumeBlocked={resumeBlocked}
                onResumeSession={onResumeSession}
                onUndoMissed={onUndoMissed}
              />
            ))}
          </div>

          {histories.length > 0 && (
            <>
              <h2 className="mt-10 text-2xl font-extrabold text-[var(--text)]">
                Exercise history
              </h2>
              <p className="mt-1 text-sm text-[var(--dim)]">
                Every exercise you have logged, most recent first. Tap one to
                see each time you did it.
              </p>
              <div className="mt-4 space-y-4">
                {histories.map((history) => (
                  <ItemHistoryCard key={history.item.id} history={history} />
                ))}
              </div>
            </>
          )}
        </>
      )}
    </section>
  );
}
