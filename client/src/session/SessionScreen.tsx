// MOD-SESSION-001 — Follow a session step by step, with timer, and log
// done + sets, reps, weight, time, rest time per item.
// One exercise at a time, in plan order, with previous/next and a tappable
// overview. The log form starts from the plan targets (or the saved log)
// and every save writes straight into the on-phone document, so leaving
// and coming back loses nothing.
// MOD-SESSION-002 — Finish or interrupt from here, each behind an inline
// confirmation so a stray tap at the gym ends nothing. Finishing lands
// the session in History; interrupting keeps every log and the session
// can be resumed from Today, Plans or History. Marking a planned
// session missed lives on Today (App.tsx).

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Flag,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Timer,
} from "lucide-react";
import type { Item, Log, Session, TrainingData } from "../core/model";
import { NUMERIC_FIELDS, parseNumeric, type NumericField } from "../core/fields";
import { itemSummary, planItems } from "../plans/format";

export interface LogValues {
  sets: number | null;
  reps: number | null;
  weightKg: number | null;
  timeSec: number | null;
  restSec: number | null;
}

type Draft = Record<NumericField, string>;

/** A save answer: true or false now, or a promise of one of them later. */
type SaveOutcome = boolean | Promise<boolean>;

/** Settles a save answer to true or false; a rejected promise counts as false. */
async function settle(outcome: SaveOutcome): Promise<boolean> {
  try {
    return await outcome;
  } catch {
    return false;
  }
}

function draftFrom(values: LogValues): Draft {
  const text = (value: number | null) => (value === null ? "" : String(value));
  return {
    sets: text(values.sets),
    reps: text(values.reps),
    weightKg: text(values.weightKg),
    timeSec: text(values.timeSec),
    restSec: text(values.restSec),
  };
}

function formatClock(totalSec: number): string {
  const sec = Math.max(0, Math.floor(totalSec));
  const hours = Math.floor(sec / 3600);
  const minutes = Math.floor((sec % 3600) / 60);
  const seconds = sec % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return hours > 0
    ? `${hours}:${pad(minutes)}:${pad(seconds)}`
    : `${pad(minutes)}:${pad(seconds)}`;
}

const inputClass =
  "mt-1 min-h-12 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] px-4 text-base text-[var(--text)]";

/**
 * Countdown for rest between sets or a timed exercise. Remaining time is
 * derived from an end timestamp, so it stays right even if the phone
 * throttles timers while the screen is off. It keeps running while the
 * user logs an exercise and moves to the next one.
 */
function CountdownTimer({ item }: { item: Item }) {
  const [presetSec, setPresetSec] = useState(item.restSec ?? item.timeSec ?? 60);
  const [remainingMs, setRemainingMs] = useState(presetSec * 1000);
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const running = endsAt !== null;
  const shownMs = running ? Math.max(0, endsAt - nowMs) : remainingMs;

  useEffect(() => {
    if (!running) return;
    const tick = window.setInterval(() => setNowMs(Date.now()), 200);
    return () => window.clearInterval(tick);
  }, [running]);

  useEffect(() => {
    if (running && shownMs <= 0) {
      setEndsAt(null);
      setRemainingMs(0);
      setDone(true);
      if ("vibrate" in navigator) navigator.vibrate([200, 100, 200]);
    }
  }, [running, shownMs]);

  const loadPreset = (sec: number) => {
    setPresetSec(sec);
    setRemainingMs(sec * 1000);
    setEndsAt(null);
    setDone(false);
  };

  const toggle = () => {
    if (running) {
      setRemainingMs(shownMs);
      setEndsAt(null);
      return;
    }
    const fromMs = shownMs > 0 ? shownMs : presetSec * 1000;
    setDone(false);
    setNowMs(Date.now());
    setEndsAt(Date.now() + fromMs);
  };

  const adjust = (deltaSec: number) => {
    const next = Math.max(5, presetSec + deltaSec);
    setPresetSec(next);
    if (!running) {
      setRemainingMs(next * 1000);
      setDone(false);
    }
  };

  return (
    <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-5 py-5">
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-[var(--accent)]">
          <Timer size={18} aria-hidden />
          Timer
        </p>
        <p
          role="timer"
          aria-label={done ? "Timer done" : `Timer ${formatClock(Math.ceil(shownMs / 1000))} left`}
          className={`text-5xl font-extrabold tabular-nums leading-none ${
            done ? "text-[var(--accent)]" : "text-[var(--text)]"
          }`}
        >
          {done ? "Done" : formatClock(Math.ceil(shownMs / 1000))}
        </p>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {item.timeSec !== null && (
          <button
            type="button"
            aria-label={`Set timer to exercise time, ${item.timeSec} seconds`}
            onClick={() => loadPreset(item.timeSec ?? 60)}
            className="min-h-11 rounded-full border border-[var(--border)] px-4 text-sm font-bold text-[var(--text)]"
          >
            Exercise {item.timeSec} sec
          </button>
        )}
        {item.restSec !== null && (
          <button
            type="button"
            aria-label={`Set timer to rest time, ${item.restSec} seconds`}
            onClick={() => loadPreset(item.restSec ?? 60)}
            className="min-h-11 rounded-full border border-[var(--border)] px-4 text-sm font-bold text-[var(--text)]"
          >
            Rest {item.restSec} sec
          </button>
        )}
        <button
          type="button"
          aria-label="Timer minus 15 seconds"
          onClick={() => adjust(-15)}
          className="flex min-h-11 items-center gap-1 rounded-full border border-[var(--border)] px-4 text-sm font-bold text-[var(--text)]"
        >
          <Minus size={16} aria-hidden />
          15 sec
        </button>
        <button
          type="button"
          aria-label="Timer plus 15 seconds"
          onClick={() => adjust(15)}
          className="flex min-h-11 items-center gap-1 rounded-full border border-[var(--border)] px-4 text-sm font-bold text-[var(--text)]"
        >
          <Plus size={16} aria-hidden />
          15 sec
        </button>
      </div>

      <div className="mt-4 flex gap-3">
        <button
          type="button"
          aria-label={running ? "Pause timer" : "Start timer"}
          onClick={toggle}
          className="flex min-h-14 flex-1 items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-5 text-base font-bold text-[var(--on-accent)]"
        >
          {running ? <Pause size={20} aria-hidden /> : <Play size={20} aria-hidden />}
          {running ? "Pause" : shownMs > 0 && shownMs < presetSec * 1000 ? "Resume" : "Start"}
        </button>
        <button
          type="button"
          aria-label="Reset timer"
          onClick={() => loadPreset(presetSec)}
          className="flex min-h-14 items-center gap-2 rounded-full border border-[var(--border)] px-5 text-base font-bold text-[var(--text)]"
        >
          <RotateCcw size={18} aria-hidden />
          Reset
        </button>
      </div>
    </div>
  );
}

/**
 * MOD-SESSION-002: finish or interrupt, each confirmed inline first.
 * Finishing with exercises still unlogged says so plainly; interrupting
 * promises the logs stay and the session can be resumed. A failed
 * on-phone save keeps the confirmation open for a retry.
 */
function EndSessionControls({
  loggedCount,
  totalCount,
  onFinish,
  onInterrupt,
}: {
  loggedCount: number;
  totalCount: number;
  /** Answers false when the on-phone save failed; nothing has ended. */
  onFinish: () => SaveOutcome;
  onInterrupt: () => SaveOutcome;
}) {
  const [confirming, setConfirming] = useState<"finish" | "interrupt" | null>(null);
  const [endFailed, setEndFailed] = useState(false);
  const [pending, setPending] = useState(false);
  const unlogged = totalCount - loggedCount;

  if (confirming === null) {
    return (
      <div className="flex gap-3">
        <button
          type="button"
          aria-label="Finish session"
          onClick={() => {
            setEndFailed(false);
            setConfirming("finish");
          }}
          className="flex min-h-14 flex-1 items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-5 text-base font-bold text-[var(--on-accent)]"
        >
          <Flag size={20} aria-hidden />
          Finish session
        </button>
        <button
          type="button"
          aria-label="Interrupt session"
          onClick={() => {
            setEndFailed(false);
            setConfirming("interrupt");
          }}
          className="flex min-h-14 items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 text-base font-bold text-[var(--text)]"
        >
          <Pause size={20} aria-hidden />
          Interrupt
        </button>
      </div>
    );
  }

  const finishing = confirming === "finish";

  /** Runs the confirmed end once; the button stays off until the answer comes. */
  const confirmEnd = async () => {
    if (pending) return;
    setPending(true);
    const ended = await settle(finishing ? onFinish() : onInterrupt());
    setPending(false);
    setEndFailed(!ended);
  };
  return (
    <div
      role="alertdialog"
      aria-label={finishing ? "Finish this session?" : "Interrupt this session?"}
      className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-5 py-5"
    >
      <p className="text-base font-semibold text-[var(--text)]">
        {finishing
          ? unlogged > 0
            ? `Finish with ${unlogged} ${unlogged === 1 ? "exercise" : "exercises"} not logged? The ${loggedCount} logged ${loggedCount === 1 ? "one stays" : "ones stay"} saved in your history.`
            : "Finish this session? It moves to your history with everything logged."
          : "Interrupt this session? Everything logged stays saved, and you can resume later from Today."}
      </p>
      {endFailed && (
        <p role="alert" className="mt-2 text-base font-semibold text-[var(--danger)]">
          That could not be saved on this phone. The session is still in
          progress — try again.
        </p>
      )}
      <div className="mt-4 flex gap-3">
        <button
          type="button"
          aria-label={finishing ? "Yes, finish session" : "Yes, interrupt session"}
          onClick={confirmEnd}
          disabled={pending}
          className="min-h-12 flex-1 rounded-full bg-[var(--accent)] px-5 text-base font-bold text-[var(--on-accent)] disabled:opacity-50"
        >
          {finishing ? "Yes, finish session" : "Yes, interrupt session"}
        </button>
        <button
          type="button"
          aria-label="Keep going"
          onClick={() => {
            setConfirming(null);
            setEndFailed(false);
          }}
          className="min-h-12 rounded-full border border-[var(--border)] px-5 text-base font-bold text-[var(--text)]"
        >
          Keep going
        </button>
      </div>
    </div>
  );
}

export function SessionScreen({
  data,
  session,
  onSaveLog,
  onFinish,
  onInterrupt,
  onBack,
}: {
  data: TrainingData;
  session: Session;
  /** Answers false when the on-phone save failed; the draft stays put. */
  onSaveLog: (itemId: string, values: LogValues) => SaveOutcome;
  /** MOD-SESSION-002: end as finished / interrupted. False = save failed. */
  onFinish: () => SaveOutcome;
  onInterrupt: () => SaveOutcome;
  onBack: () => void;
}) {
  const items = useMemo(() => planItems(data, session.planId), [data, session.planId]);
  const planName =
    data.plans.find((plan) => plan.id === session.planId)?.name ?? "Session";
  const logByItem = useMemo(() => {
    const map = new Map<string, Log>();
    for (const log of data.logs) {
      if (log.sessionId === session.id) map.set(log.itemId, log);
    }
    return map;
  }, [data.logs, session.id]);

  const firstUnlogged = items.findIndex((item) => !logByItem.has(item.id));
  const [index, setIndex] = useState(firstUnlogged === -1 ? 0 : firstUnlogged);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saveFailed, setSaveFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  // Elapsed session time, derived from the saved start so it survives
  // leaving the screen or reloading the app.
  useEffect(() => {
    const tick = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(tick);
  }, []);
  const startedMs = session.startedAt ? new Date(session.startedAt).getTime() : nowMs;
  const elapsedSec = Math.max(0, (nowMs - startedMs) / 1000);

  const item = items[Math.min(index, Math.max(0, items.length - 1))];
  const loggedCount = items.filter((entry) => logByItem.has(entry.id)).length;
  const allLogged = items.length > 0 && loggedCount === items.length;

  if (!item) {
    return (
      <section aria-label="Session">
        <button
          type="button"
          aria-label="Back"
          onClick={onBack}
          className="flex min-h-11 items-center gap-1 rounded-full px-2 text-base font-bold text-[var(--text)]"
        >
          <ChevronLeft size={20} aria-hidden />
          Back
        </button>
        <h1 className="mt-4 text-4xl font-extrabold leading-none text-[var(--text)]">
          {planName}
        </h1>
        <p className="mt-3 text-base text-[var(--dim)]">
          This plan has no exercises to follow. Add exercises to the plan first.
        </p>
        <div className="mt-6">
          <EndSessionControls
            loggedCount={0}
            totalCount={0}
            onFinish={onFinish}
            onInterrupt={onInterrupt}
          />
        </div>
      </section>
    );
  }

  const savedLog = logByItem.get(item.id);
  const draft = drafts[item.id] ?? draftFrom(savedLog ?? item);

  const updateDraft = (patch: Partial<Draft>) => {
    setDrafts((current) => ({
      ...current,
      [item.id]: { ...(current[item.id] ?? draft), ...patch },
    }));
  };

  const goTo = (next: number) => {
    setIndex(Math.min(Math.max(0, next), items.length - 1));
    setErrors({});
    setSaveFailed(false);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (saving) return;
    const nextErrors: Record<string, string> = {};
    const values = {} as LogValues;
    for (const { field, integer } of NUMERIC_FIELDS) {
      const { value, error } = parseNumeric(draft[field], integer);
      values[field] = value;
      if (error) nextErrors[field] = error;
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setSaveFailed(false);
      return;
    }
    setSaving(true);
    const saved = await settle(onSaveLog(item.id, values));
    setSaving(false);
    if (!saved) {
      setSaveFailed(true);
      return;
    }
    setSaveFailed(false);
    setNotice(`“${item.name}” logged.`);
    // Advance to the next exercise not yet logged, if there is one.
    const nextUnlogged = items.findIndex(
      (entry, entryIndex) => entryIndex > index && !logByItem.has(entry.id),
    );
    const firstRemaining = items.findIndex(
      (entry) => entry.id !== item.id && !logByItem.has(entry.id),
    );
    const target = nextUnlogged !== -1 ? nextUnlogged : firstRemaining;
    if (target !== -1) setIndex(target);
  };

  return (
    <section aria-label={`Session ${planName}`}>
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          aria-label="Back"
          onClick={onBack}
          className="flex min-h-11 items-center gap-1 rounded-full px-2 text-base font-bold text-[var(--text)]"
        >
          <ChevronLeft size={20} aria-hidden />
          Back
        </button>
        <p
          role="timer"
          aria-label={`Session time ${formatClock(elapsedSec)}`}
          className="text-lg font-extrabold tabular-nums text-[var(--text)]"
        >
          {formatClock(elapsedSec)}
        </p>
      </div>

      <p className="mt-4 text-sm font-semibold uppercase tracking-widest text-[var(--accent)]">
        {planName} · Exercise {index + 1} of {items.length}
      </p>
      <h1 className="mt-1 text-5xl font-extrabold leading-none text-[var(--text)]">
        {item.name}
      </h1>
      <p className="mt-2 text-base text-[var(--dim)]">Target: {itemSummary(item)}</p>

      <div
        role="progressbar"
        aria-label={`${loggedCount} of ${items.length} exercises logged`}
        aria-valuemin={0}
        aria-valuemax={items.length}
        aria-valuenow={loggedCount}
        className="mt-5 h-2 overflow-hidden rounded-full bg-[var(--border)]"
      >
        <div
          className="h-full rounded-full bg-[var(--accent)]"
          style={{ width: `${items.length === 0 ? 0 : (loggedCount / items.length) * 100}%` }}
        />
      </div>
      <p className="mt-2 text-sm font-semibold text-[var(--dim)]">
        {loggedCount} of {items.length} logged
      </p>

      {notice !== null && (
        <p role="status" className="mt-3 text-base font-semibold text-[var(--accent)]">
          {notice}
        </p>
      )}
      {allLogged && (
        <p className="mt-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-5 py-4 text-base font-semibold text-[var(--text)]">
          All exercises logged. Tap Finish session to wrap up, or tap any
          exercise below to change its log first.
        </p>
      )}

      <div className="mt-5">
        <EndSessionControls
          loggedCount={loggedCount}
          totalCount={items.length}
          onFinish={onFinish}
          onInterrupt={onInterrupt}
        />
      </div>

      <div className="mt-6">
        <CountdownTimer item={item} />
      </div>

      <form onSubmit={submit} noValidate aria-label={`Log ${item.name}`} className="mt-6">
        <h2 className="text-xl font-extrabold text-[var(--text)]">
          {savedLog ? "Logged — change anything" : "Log what you did"}
        </h2>
        <p className="mt-1 text-sm text-[var(--dim)]">
          Starts from the plan target. Blank means not recorded.
        </p>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {NUMERIC_FIELDS.map(({ field, label, inputMode }) => (
            <div key={field}>
              <label htmlFor={`log-${field}`} className="text-sm font-bold text-[var(--text)]">
                {label}
              </label>
              <input
                id={`log-${field}`}
                aria-label={`${label} done`}
                value={draft[field]}
                onChange={(event) => updateDraft({ [field]: event.target.value })}
                inputMode={inputMode}
                autoComplete="off"
                aria-invalid={errors[field] ? true : undefined}
                aria-describedby={errors[field] ? `log-${field}-error` : undefined}
                className={inputClass}
              />
              {errors[field] && (
                <p
                  id={`log-${field}-error`}
                  role="alert"
                  className="mt-1 text-sm font-semibold text-[var(--danger)]"
                >
                  {errors[field]}
                </p>
              )}
            </div>
          ))}
        </div>

        {saveFailed && (
          <p role="alert" className="mt-4 text-base font-semibold text-[var(--danger)]">
            The log could not be saved on this phone. What you typed is still
            here — try again.
          </p>
        )}

        <button
          type="submit"
          aria-label={savedLog ? `Save log for ${item.name}` : `Done, log ${item.name}`}
          disabled={saving}
          className="mt-5 flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-5 text-base font-bold text-[var(--on-accent)] disabled:opacity-50"
        >
          <Check size={20} aria-hidden />
          {savedLog ? "Save log" : "Done — log exercise"}
        </button>
      </form>

      <div className="mt-4 flex gap-3">
        <button
          type="button"
          aria-label="Previous exercise"
          disabled={index === 0}
          onClick={() => goTo(index - 1)}
          className="flex min-h-12 flex-1 items-center justify-center gap-1 rounded-full border border-[var(--border)] px-5 text-base font-bold text-[var(--text)] disabled:opacity-30"
        >
          <ChevronLeft size={18} aria-hidden />
          Previous
        </button>
        <button
          type="button"
          aria-label="Next exercise"
          disabled={index === items.length - 1}
          onClick={() => goTo(index + 1)}
          className="flex min-h-12 flex-1 items-center justify-center gap-1 rounded-full border border-[var(--border)] px-5 text-base font-bold text-[var(--text)] disabled:opacity-30"
        >
          Next
          <ChevronRight size={18} aria-hidden />
        </button>
      </div>

      <h2 className="mt-8 text-xl font-extrabold text-[var(--text)]">Exercises</h2>
      <ol className="mt-3 divide-y divide-[var(--border)] rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-5">
        {items.map((entry, entryIndex) => {
          const entryLog = logByItem.get(entry.id);
          const current = entryIndex === index;
          return (
            <li key={entry.id}>
              <button
                type="button"
                aria-label={`Go to exercise ${entryIndex + 1}, ${entry.name}${entryLog ? ", logged" : ""}`}
                aria-current={current ? "step" : undefined}
                onClick={() => goTo(entryIndex)}
                className="flex min-h-14 w-full items-center gap-3 py-3 text-left"
              >
                <span
                  aria-hidden
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                    entryLog
                      ? "bg-[var(--accent)] text-[var(--on-accent)]"
                      : "bg-[var(--bg)] text-[var(--accent)]"
                  }`}
                >
                  {entryLog ? <Check size={16} aria-hidden /> : entryIndex + 1}
                </span>
                <span className="min-w-0">
                  <span
                    className={`block text-base font-bold text-[var(--text)] ${
                      current ? "underline decoration-[var(--accent)] decoration-2 underline-offset-4" : ""
                    }`}
                  >
                    {entry.name}
                  </span>
                  <span className="block text-sm text-[var(--dim)]">
                    {entryLog ? itemSummary(entryLog) : itemSummary(entry)}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
