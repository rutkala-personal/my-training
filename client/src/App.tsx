// CORE-001 — App shell with bottom tabs Today, Plans, History, offline first.
// CORE-002 — On-phone storage: the data document loads (or is created) on
// open; no server calls, no sign-in prompt.
// CORE-003 — Google sign-in, deferred: offered on Today, never blocks
// offline use.
// CORE-004 — Every main screen has loading, empty, error and populated
// states (core/states.tsx).
// MOD-PLANS-001 — Create a plan (plans/PlansScreen.tsx): named session,
// exercises in order, saved into the on-phone document.
// MOD-PLANS-002 — Edit, add, remove and reorder a plan anytime, and
// delete it, without losing history: ids are kept and removed
// exercises / deleted plans are archived, never erased.
// MOD-SESSION-001 — Follow a session step by step (session/): start from
// a plan, one exercise at a time, elapsed + countdown timer, log done
// with actual sets/reps/weight/time/rest per item. The session and its
// logs save on the phone as you go.
// MOD-SESSION-002 — Finish, interrupt, miss and resume a session.
// Finish/interrupt live on the follow screen behind a confirmation;
// finishing lands in History, interrupting keeps every log and offers
// Resume on Today, Plans and History (the elapsed clock excludes the
// interrupted gap). A planned session on Today can be started or marked
// missed — an overdue one asks first — and a missed session can be
// un-marked from History.
// MOD-HISTORY-001 — History (history/): totals and streaks from finished
// sessions, past sessions with their logged exercises, and per-item
// history for every exercise ever logged. All derived on the phone from
// sessions and logs; nothing new is stored.
// MOD-TODAY-001 — Today (today/): the next session first — in progress,
// interrupted, overdue or planned today, then the next planned day —
// and when nothing is planned, the last finished session to repeat,
// with what was logged last time. Repeating starts a new session from
// the same plan; with no history yet, Today points at Plans.
// MOD-FILES-001 — Import and export plans and history as one file
// (files/): export downloads the whole on-phone document as JSON;
// import validates the file whole and previews it before replacing the
// document in one save-or-nothing write, so a failed import keeps the
// current data and offers a retry.
// MOD-GUIDE-001 — Short written guide (guide/): the Guide button in the
// bottom bar opens it from every tab and mid-session, as an overlay, so
// closing it returns to exactly where you were.

import { useCallback, useEffect, useState } from "react";
import { BookOpen, CalendarDays, ClipboardList, History, X } from "lucide-react";
import { SafeAreaTopScrim } from "@hatch/space-sdk/client";
import {
  loadData,
  saveData,
  type LoadResult,
  type StorageStatus,
} from "./core/storage";
import {
  newId,
  nowIso,
  type Item,
  type Log,
  type Plan,
  type Session,
  type TrainingData,
} from "./core/model";
import { PlansScreen } from "./plans/PlansScreen";
import { SessionScreen, type LogValues } from "./session/SessionScreen";
import { HistoryScreen } from "./history/HistoryScreen";
import { TodayScreen } from "./today/TodayScreen";
import { localDay } from "./today/nextSession";
import { planItems } from "./plans/format";
import { ErrorState, LoadingState, ScreenErrorBoundary } from "./core/states";
import { GuideOverlay } from "./guide/GuideOverlay";
import type { GoogleProfile } from "./core/auth";

type TabId = "today" | "plans" | "history";

const TABS: { id: TabId; label: string; Icon: typeof CalendarDays }[] = [
  { id: "today", label: "Today", Icon: CalendarDays },
  { id: "plans", label: "Plans", Icon: ClipboardList },
  { id: "history", label: "History", Icon: History },
];

function planName(data: TrainingData, session: Session): string {
  return data.plans.find((p) => p.id === session.planId)?.name ?? "Session";
}

/**
 * Storage trouble, shown above whichever screen is open. The data already
 * loaded stays usable underneath; nothing here blocks training.
 */
function StorageError({
  status,
  onRetrySave,
  onDismiss,
}: {
  status: Exclude<StorageStatus, "ready">;
  onRetrySave: () => void;
  onDismiss: () => void;
}) {
  if (status === "recovered") {
    return (
      <ErrorState
        title="Saved data couldn't be read"
        body="A fresh start was made, and the old copy was kept on this phone so nothing was silently deleted."
        actionLabel="Continue"
        onAction={onDismiss}
      />
    );
  }
  return (
    <ErrorState
      title="Can't save on this phone"
      body="This browser is blocking on-phone storage, so changes won't be kept after you close the app. You can keep training now."
      actionLabel="Try saving again"
      onAction={onRetrySave}
      dismissLabel="Keep training"
      onDismiss={onDismiss}
    />
  );
}

const LOADING_LABEL: Record<TabId, string> = {
  today: "Loading today…",
  plans: "Loading your plans…",
  history: "Loading your history…",
};

export function App() {
  // Always opens on Today (CORE-001 acceptance), never behind sign-in.
  const [tab, setTab] = useState<TabId>("today");
  // CORE-004 loading state: null until the on-phone document is read, so
  // the first paint is a skeleton, never a flash of the empty state.
  const [storage, setStorage] = useState<LoadResult | null>(null);
  const [errorDismissed, setErrorDismissed] = useState(false);
  // MOD-SESSION-001: the session being followed right now, if any. The
  // session itself lives in the on-phone document; this is only which
  // screen is open, so leaving or reloading loses nothing.
  const [followingSessionId, setFollowingSessionId] = useState<string | null>(null);
  // MOD-SESSION-002: one-line confirmation after finish / interrupt /
  // miss / un-miss, shown above whichever tab the action lands on.
  const [notice, setNotice] = useState<string | null>(null);
  // MOD-GUIDE-001: the guide overlays whichever screen is open; the
  // screen underneath stays mounted, so nothing is lost by reading it.
  const [guideOpen, setGuideOpen] = useState(false);

  // CORE-002: load (or create) the on-phone data document on open.
  useEffect(() => {
    setStorage(loadData());
  }, []);

  // CORE-003: sign-in only labels the on-phone User; sign-out clears the
  // label. Plans, sessions and logs are untouched either way.
  const updateUser = useCallback(
    (patch: { email: string | null; displayName: string | null }) => {
      if (!storage) return;
      const data: TrainingData = {
        ...storage.data,
        user: { ...storage.data.user, ...patch, updatedAt: nowIso() },
      };
      const saved = saveData(data);
      if (!saved) setErrorDismissed(false);
      setStorage({ data, status: saved ? storage.status : "unavailable" });
    },
    [storage],
  );
  const onSignedIn = useCallback(
    (profile: GoogleProfile) =>
      updateUser({ email: profile.email, displayName: profile.displayName }),
    [updateUser],
  );
  const onSignedOut = useCallback(
    () => updateUser({ email: null, displayName: null }),
    [updateUser],
  );

  // MOD-PLANS-001: plan + its exercises enter the on-phone document in
  // one save. If the save fails nothing is added — the form keeps the
  // typed draft, so retrying cannot create a duplicate plan.
  const createPlan = useCallback(
    (plan: Plan, items: Item[]): boolean => {
      if (!storage) return false;
      const data: TrainingData = {
        ...storage.data,
        plans: [...storage.data.plans, plan],
        items: [...storage.data.items, ...items],
      };
      if (!saveData(data)) {
        setErrorDismissed(false);
        setStorage({ data: storage.data, status: "unavailable" });
        return false;
      }
      setStorage({ data, status: storage.status === "recovered" ? "recovered" : "ready" });
      return true;
    },
    [storage],
  );

  // MOD-PLANS-002: an edit replaces the plan and its exercises in one
  // save. Kept exercises keep their ids, removed ones arrive archived,
  // and sessions, logs and notes are never touched — history survives
  // any edit. A failed save changes nothing, so the form's draft can
  // simply be retried.
  const updatePlan = useCallback(
    (plan: Plan, items: Item[], removedItems: Item[]): boolean => {
      if (!storage) return false;
      const replacements = new Map(
        [...items, ...removedItems].map((item) => [item.id, item]),
      );
      const knownIds = new Set(storage.data.items.map((item) => item.id));
      const data: TrainingData = {
        ...storage.data,
        plans: storage.data.plans.map((p) => (p.id === plan.id ? plan : p)),
        items: [
          ...storage.data.items.map((item) => replacements.get(item.id) ?? item),
          ...items.filter((item) => !knownIds.has(item.id)),
        ],
      };
      if (!saveData(data)) {
        setErrorDismissed(false);
        setStorage({ data: storage.data, status: "unavailable" });
        return false;
      }
      setStorage({ data, status: storage.status === "recovered" ? "recovered" : "ready" });
      return true;
    },
    [storage],
  );

  // MOD-PLANS-002: deleting archives the plan. Its exercises, sessions
  // and logs stay in the document, so History keeps showing them.
  const deletePlan = useCallback(
    (planId: string): boolean => {
      if (!storage) return false;
      const now = nowIso();
      const data: TrainingData = {
        ...storage.data,
        plans: storage.data.plans.map((plan) =>
          plan.id === planId ? { ...plan, archivedAt: now, updatedAt: now } : plan,
        ),
      };
      if (!saveData(data)) {
        setErrorDismissed(false);
        setStorage({ data: storage.data, status: "unavailable" });
        return false;
      }
      setStorage({ data, status: storage.status === "recovered" ? "recovered" : "ready" });
      return true;
    },
    [storage],
  );

  // MOD-SESSION-001: save-or-nothing, same contract as plan edits. A
  // failed save changes nothing in memory either, so the screen keeps
  // its draft and a retry cannot duplicate a session or a log.
  const commit = useCallback(
    (data: TrainingData): boolean => {
      if (!storage) return false;
      if (!saveData(data)) {
        setErrorDismissed(false);
        setStorage({ data: storage.data, status: "unavailable" });
        return false;
      }
      setStorage({ data, status: storage.status === "recovered" ? "recovered" : "ready" });
      return true;
    },
    [storage],
  );

  // MOD-FILES-001: importing replaces the whole document in the same
  // save-or-nothing write as everything else. The file was validated
  // whole before this point; if the save fails, the current plans and
  // history stay in place and the import can simply be retried.
  const importData = useCallback(
    (data: TrainingData): boolean => commit(data),
    [commit],
  );

  // MOD-SESSION-001: starting creates the in-progress session on the
  // phone first, then opens the follow screen. One session at a time:
  // while one is in progress, Start is disabled and Continue leads back.
  const startSession = useCallback(
    (planId: string) => {
      if (!storage) return;
      if (storage.data.sessions.some((s) => s.status === "in-progress")) return;
      const now = nowIso();
      const session: Session = {
        id: newId(),
        planId,
        status: "in-progress",
        plannedFor: localDay(new Date()),
        startedAt: now,
        finishedAt: null,
        createdAt: now,
        updatedAt: now,
      };
      if (commit({ ...storage.data, sessions: [...storage.data.sessions, session] })) {
        setFollowingSessionId(session.id);
      }
    },
    [storage, commit],
  );

  const continueSession = useCallback(() => {
    const inProgress = storage?.data.sessions.find((s) => s.status === "in-progress");
    if (inProgress) setFollowingSessionId(inProgress.id);
  }, [storage]);

  // MOD-SESSION-002: every lifecycle change is one save-or-nothing
  // session update; logs are never touched, so history survives all of
  // finish, interrupt, miss and resume. A failed save changes nothing
  // and the storage banner explains why.
  const updateSession = useCallback(
    (sessionId: string, patch: Partial<Session>): boolean => {
      if (!storage) return false;
      return commit({
        ...storage.data,
        sessions: storage.data.sessions.map((session) =>
          session.id === sessionId
            ? { ...session, ...patch, updatedAt: nowIso() }
            : session,
        ),
      });
    },
    [storage, commit],
  );

  const finishSession = useCallback((): boolean => {
    if (!storage || !followingSessionId) return false;
    const session = storage.data.sessions.find((s) => s.id === followingSessionId);
    if (!session) return false;
    if (!updateSession(session.id, { status: "finished", finishedAt: nowIso() })) {
      return false;
    }
    const logged = storage.data.logs.filter((log) => log.sessionId === session.id).length;
    const total = planItems(storage.data, session.planId).length;
    setNotice(
      `“${planName(storage.data, session)}” finished — ${logged} of ${total} ${total === 1 ? "exercise" : "exercises"} logged.`,
    );
    setFollowingSessionId(null);
    setTab("history");
    return true;
  }, [storage, followingSessionId, updateSession]);

  const interruptSession = useCallback((): boolean => {
    if (!storage || !followingSessionId) return false;
    const session = storage.data.sessions.find((s) => s.id === followingSessionId);
    if (!session) return false;
    if (!updateSession(session.id, { status: "interrupted", finishedAt: nowIso() })) {
      return false;
    }
    setNotice(
      `“${planName(storage.data, session)}” interrupted. Everything logged is saved — resume anytime.`,
    );
    setFollowingSessionId(null);
    setTab("today");
    return true;
  }, [storage, followingSessionId, updateSession]);

  // Resuming reopens the follow screen at the first unlogged exercise
  // (SessionScreen picks it). The start time shifts forward by the
  // interrupted gap, so the elapsed clock counts training time only.
  // One session at a time: never resume over an in-progress session.
  const resumeSession = useCallback(
    (sessionId: string) => {
      if (!storage) return;
      if (storage.data.sessions.some((s) => s.status === "in-progress")) return;
      const session = storage.data.sessions.find((s) => s.id === sessionId);
      if (!session || session.status !== "interrupted") return;
      const now = nowIso();
      let startedAt = session.startedAt ?? now;
      if (session.startedAt && session.finishedAt) {
        const activeMs =
          new Date(session.finishedAt).getTime() - new Date(session.startedAt).getTime();
        if (activeMs > 0) {
          startedAt = new Date(Date.now() - activeMs).toISOString();
        }
      }
      if (
        updateSession(session.id, {
          status: "in-progress",
          startedAt,
          finishedAt: null,
        })
      ) {
        setNotice(null);
        setFollowingSessionId(session.id);
      }
    },
    [storage, updateSession],
  );

  // A planned session starts late just as happily: plannedFor keeps the
  // original day, startedAt records when it really began.
  const startPlannedSession = useCallback(
    (sessionId: string) => {
      if (!storage) return;
      if (storage.data.sessions.some((s) => s.status === "in-progress")) return;
      const session = storage.data.sessions.find((s) => s.id === sessionId);
      if (!session || session.status !== "planned") return;
      if (
        updateSession(session.id, {
          status: "in-progress",
          startedAt: nowIso(),
          finishedAt: null,
        })
      ) {
        setNotice(null);
        setFollowingSessionId(session.id);
      }
    },
    [storage, updateSession],
  );

  const markMissed = useCallback(
    (sessionId: string) => {
      if (!storage) return;
      const session = storage.data.sessions.find((s) => s.id === sessionId);
      if (!session || session.status !== "planned") return;
      if (updateSession(session.id, { status: "missed", finishedAt: null })) {
        setNotice(
          `“${planName(storage.data, session)}” marked as missed. Undo it anytime in History.`,
        );
      }
    },
    [storage, updateSession],
  );

  const undoMissed = useCallback(
    (sessionId: string) => {
      if (!storage) return;
      const session = storage.data.sessions.find((s) => s.id === sessionId);
      if (!session || session.status !== "missed") return;
      if (updateSession(session.id, { status: "planned" })) {
        setNotice(`“${planName(storage.data, session)}” is planned again — see Today.`);
      }
    },
    [storage, updateSession],
  );

  // MOD-SESSION-001: log what was done for one exercise. Re-logging the
  // same exercise updates its log in place, keeping the first done time.
  const saveLog = useCallback(
    (itemId: string, values: LogValues): boolean => {
      if (!storage || !followingSessionId) return false;
      const now = nowIso();
      const existing = storage.data.logs.find(
        (log) => log.sessionId === followingSessionId && log.itemId === itemId,
      );
      const log: Log = existing
        ? { ...existing, ...values, completedAt: existing.completedAt ?? now, updatedAt: now }
        : {
            id: newId(),
            sessionId: followingSessionId,
            itemId,
            ...values,
            completedAt: now,
            createdAt: now,
            updatedAt: now,
          };
      return commit({
        ...storage.data,
        logs: existing
          ? storage.data.logs.map((entry) => (entry.id === log.id ? log : entry))
          : [...storage.data.logs, log],
        sessions: storage.data.sessions.map((session) =>
          session.id === followingSessionId ? { ...session, updatedAt: now } : session,
        ),
      });
    },
    [storage, followingSessionId, commit],
  );

  // CORE-004 error retry: try saving the data already in hand again —
  // reloading would throw away anything not yet saved.
  const retrySave = useCallback(() => {
    if (storage && saveData(storage.data)) {
      setStorage({ ...storage, status: "ready" });
    }
  }, [storage]);

  const showStorageError =
    storage !== null && storage.status !== "ready" && !errorDismissed;
  const followingSession =
    storage?.data.sessions.find((s) => s.id === followingSessionId) ?? null;

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <SafeAreaTopScrim backgroundColor="var(--bg)" />

      <main className="mx-auto w-full max-w-xl px-5 pb-32 pt-8">
        <ScreenErrorBoundary>
          {storage === null ? (
            <section aria-label={TABS.find((t) => t.id === tab)?.label}>
              <h1 className="text-5xl font-extrabold leading-none text-[var(--text)]">
                {TABS.find((t) => t.id === tab)?.label}
              </h1>
              <div className="mt-8">
                <LoadingState label={LOADING_LABEL[tab]} />
              </div>
            </section>
          ) : (
            <>
              {showStorageError && storage.status !== "ready" && (
                <div className="mb-6">
                  <StorageError
                    status={storage.status}
                    onRetrySave={retrySave}
                    onDismiss={() => setErrorDismissed(true)}
                  />
                </div>
              )}
              {notice !== null && !followingSession && (
                <div className="mb-6 flex items-start justify-between gap-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-5 py-4">
                  <p role="status" className="text-base font-semibold text-[var(--text)]">
                    {notice}
                  </p>
                  <button
                    type="button"
                    aria-label="Dismiss notice"
                    onClick={() => setNotice(null)}
                    className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full text-[var(--dim)]"
                  >
                    <X size={20} aria-hidden />
                  </button>
                </div>
              )}
              {followingSession ? (
                <SessionScreen
                  data={storage.data}
                  session={followingSession}
                  onSaveLog={saveLog}
                  onFinish={finishSession}
                  onInterrupt={interruptSession}
                  onBack={() => setFollowingSessionId(null)}
                />
              ) : (
                <>
                  {tab === "today" && (
                    <TodayScreen
                      data={storage.data}
                      storageStatus={storage.status}
                      onSignedIn={onSignedIn}
                      onSignedOut={onSignedOut}
                      onContinueSession={continueSession}
                      onResumeSession={resumeSession}
                      onStartPlannedSession={startPlannedSession}
                      onMarkMissed={markMissed}
                      onRepeatSession={startSession}
                      onGoPlans={() => setTab("plans")}
                      onImportData={importData}
                    />
                  )}
                  {tab === "plans" && (
                    <PlansScreen
                      data={storage.data}
                      onCreatePlan={createPlan}
                      onUpdatePlan={updatePlan}
                      onDeletePlan={deletePlan}
                      onStartSession={startSession}
                      onContinueSession={continueSession}
                      onResumeSession={resumeSession}
                    />
                  )}
                  {tab === "history" && (
                    <HistoryScreen
                      data={storage.data}
                      onResumeSession={resumeSession}
                      onUndoMissed={undoMissed}
                    />
                  )}
                </>
              )}
            </>
          )}
        </ScreenErrorBoundary>
      </main>

      {guideOpen && <GuideOverlay onClose={() => setGuideOpen(false)} />}

      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 border-t border-[var(--border)] bg-[var(--surface)] pb-safe"
      >
        <div className="mx-auto grid w-full max-w-xl grid-cols-4">
          {TABS.map(({ id, label, Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                aria-label={label}
                aria-current={active ? "page" : undefined}
                onClick={() => {
                  setFollowingSessionId(null);
                  setTab(id);
                }}
                className={`flex min-h-16 flex-col items-center justify-center gap-1 py-2 text-sm font-bold ${
                  active ? "text-[var(--accent)]" : "text-[var(--dim)]"
                }`}
              >
                <span
                  className={`flex h-8 w-14 items-center justify-center rounded-full ${
                    active ? "bg-[var(--accent)] text-[var(--on-accent)]" : ""
                  }`}
                >
                  <Icon size={22} strokeWidth={2.4} aria-hidden />
                </span>
                {label}
              </button>
            );
          })}
          {/* MOD-GUIDE-001: not a tab — opens the guide over the current
              screen, including mid-session, and closing returns here. */}
          <button
            type="button"
            aria-label="Guide"
            aria-haspopup="dialog"
            onClick={() => setGuideOpen(true)}
            className="flex min-h-16 flex-col items-center justify-center gap-1 py-2 text-sm font-bold text-[var(--dim)]"
          >
            <span className="flex h-8 w-14 items-center justify-center rounded-full">
              <BookOpen size={22} strokeWidth={2.4} aria-hidden />
            </span>
            Guide
          </button>
        </div>
      </nav>
    </div>
  );
}
