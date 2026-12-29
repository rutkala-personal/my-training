// MOD-PLANS-001 — Create a plan: a named session with exercises in order.
// MOD-PLANS-002 — Edit a saved plan anytime: rename it, change targets,
// add, remove and reorder exercises, or delete the plan. Editing keeps
// the plan's and exercises' ids, and removed exercises / deleted plans
// are archived rather than erased, so sessions and logs recorded
// against them never lose their history.
// Each exercise carries the approved item fields (sets, reps, weight,
// time, rest time); blank means not set. Saving writes the plan and its
// items into the on-phone document in one go.

import { useRef, useState, type FormEvent } from "react";
import {
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Pencil,
  Play,
  Plus,
  Trash2,
} from "lucide-react";
import {
  newId,
  nowIso,
  type Item,
  type Plan,
  type TrainingData,
} from "../core/model";
import { EmptyState } from "../core/states";
import { NUMERIC_FIELDS, parseNumeric, type NumericField } from "../core/fields";
import { itemSummary, planItems } from "./format";

/** A save or a delete answers now, or later as a promise. */
type Outcome = boolean | Promise<boolean>;

/** Reads an answer that may come later; a failure counts as false. */
function settle(outcome: Outcome): Promise<boolean> {
  return Promise.resolve(outcome).catch(() => false);
}

/** One exercise being typed. Numbers stay as text until save. */
interface DraftItem {
  key: string;
  /** Id of the saved exercise this draft edits; null when newly added. */
  existingId: string | null;
  name: string;
  sets: string;
  reps: string;
  weightKg: string;
  timeSec: string;
  restSec: string;
}

function blankItem(): DraftItem {
  return {
    key: newId(),
    existingId: null,
    name: "",
    sets: "",
    reps: "",
    weightKg: "",
    timeSec: "",
    restSec: "",
  };
}

function draftFromItem(item: Item): DraftItem {
  const text = (value: number | null) => (value === null ? "" : String(value));
  return {
    key: item.id,
    existingId: item.id,
    name: item.name,
    sets: text(item.sets),
    reps: text(item.reps),
    weightKg: text(item.weightKg),
    timeSec: text(item.timeSec),
    restSec: text(item.restSec),
  };
}

const inputClass =
  "mt-1 min-h-12 w-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] px-4 text-base text-[var(--text)]";

function FieldError({ id, message }: { id: string; message: string | undefined }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1 text-sm font-semibold text-[var(--danger)]">
      {message}
    </p>
  );
}

/**
 * Create and edit share one form. In edit mode the drafts start from the
 * saved exercises and keep their ids, so history stays attached; any
 * saved exercise missing from the drafts at save time is handed back as
 * removed (to be archived, not erased).
 */
function PlanForm({
  existingPlan,
  existingItems,
  onSave,
  onDelete,
  onCancel,
}: {
  /** Null when creating a new plan. */
  existingPlan: Plan | null;
  existingItems: Item[];
  /** Answers false when the on-phone save failed; the draft stays put. May answer later. */
  onSave: (plan: Plan, items: Item[], removedItems: Item[]) => Outcome;
  /** Edit mode only. Answers false when the on-phone delete failed. May answer later. */
  onDelete?: () => Outcome;
  onCancel: () => void;
}) {
  const editing = existingPlan !== null;
  const [name, setName] = useState(existingPlan?.name ?? "");
  const [drafts, setDrafts] = useState<DraftItem[]>(() =>
    editing ? existingItems.map(draftFromItem) : [blankItem()],
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saveFailed, setSaveFailed] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleteFailed, setDeleteFailed] = useState(false);
  const [busy, setBusy] = useState<"save" | "delete" | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  const updateDraft = (key: string, patch: Partial<DraftItem>) => {
    setDrafts((current) =>
      current.map((draft) => (draft.key === key ? { ...draft, ...patch } : draft)),
    );
  };

  const addExercise = () => setDrafts((current) => [...current, blankItem()]);

  const removeExercise = (key: string) =>
    setDrafts((current) =>
      current.length > 1 ? current.filter((draft) => draft.key !== key) : current,
    );

  const moveExercise = (index: number, direction: -1 | 1) =>
    setDrafts((current) => {
      const target = index + direction;
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      const [moved] = next.splice(index, 1);
      if (!moved) return current;
      next.splice(target, 0, moved);
      return next;
    });

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy !== null) return;
    const nextErrors: Record<string, string> = {};

    const planName = name.trim();
    if (planName === "") nextErrors["plan-name"] = "Give the plan a name.";

    const parsed = drafts.map((draft, index) => {
      if (draft.name.trim() === "") {
        nextErrors[`${draft.key}-name`] = "Give this exercise a name.";
      }
      const values = {} as Record<NumericField, number | null>;
      for (const { field, integer } of NUMERIC_FIELDS) {
        const { value, error } = parseNumeric(draft[field], integer);
        values[field] = value;
        if (error) nextErrors[`${draft.key}-${field}`] = error;
      }
      return { draft, index, values };
    });

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setSaveFailed(false);
      if (nextErrors["plan-name"]) nameRef.current?.focus();
      return;
    }

    const now = nowIso();
    const plan: Plan = existingPlan
      ? { ...existingPlan, name: planName, updatedAt: now }
      : { id: newId(), name: planName, createdAt: now, updatedAt: now };
    const savedById = new Map(existingItems.map((item) => [item.id, item]));
    const items: Item[] = parsed.map(({ draft, index, values }) => {
      const saved = draft.existingId ? savedById.get(draft.existingId) : undefined;
      return {
        id: saved?.id ?? newId(),
        planId: plan.id,
        name: draft.name.trim(),
        order: index,
        sets: values.sets,
        reps: values.reps,
        weightKg: values.weightKg,
        timeSec: values.timeSec,
        restSec: values.restSec,
        createdAt: saved?.createdAt ?? now,
        updatedAt: now,
        archivedAt: null,
      };
    });
    const keptIds = new Set(items.map((item) => item.id));
    const removedItems: Item[] = existingItems
      .filter((item) => !keptIds.has(item.id))
      .map((item) => ({ ...item, archivedAt: now, updatedAt: now }));

    setBusy("save");
    const saved = await settle(onSave(plan, items, removedItems));
    setBusy(null);
    setSaveFailed(!saved);
  };

  const runDelete = async (remove: () => Outcome) => {
    setBusy("delete");
    const deleted = await settle(remove());
    setBusy(null);
    setDeleteFailed(!deleted);
  };

  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label={editing ? `Edit plan ${existingPlan.name}` : "Create a plan"}
    >
      <h1 className="text-5xl font-extrabold leading-none text-[var(--text)]">
        {editing ? "Edit plan" : "New plan"}
      </h1>
      <p className="mt-3 text-base text-[var(--dim)]">
        {editing
          ? "Change anything — name, exercises, order, targets. Sessions you already trained keep their history."
          : "Name the session, then add its exercises in the order you do them. Numbers are optional — leave blank what does not apply."}
      </p>

      <div className="mt-8">
        <label htmlFor="plan-name" className="text-base font-bold text-[var(--text)]">
          Plan name
        </label>
        <input
          id="plan-name"
          aria-label="Plan name"
          ref={nameRef}
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="e.g. Upper body A"
          maxLength={80}
          autoFocus={!editing}
          aria-invalid={errors["plan-name"] ? true : undefined}
          aria-describedby={errors["plan-name"] ? "plan-name-error" : undefined}
          className={inputClass}
        />
        <FieldError id="plan-name-error" message={errors["plan-name"]} />
      </div>

      <div className="mt-8 space-y-4">
        {drafts.map((draft, index) => (
          <div
            key={draft.key}
            role="group"
            aria-label={`Exercise ${index + 1}`}
            className="relative rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-5 py-5"
          >
            <p className="text-sm font-semibold uppercase tracking-widest text-[var(--accent)]">
              Exercise {index + 1}
            </p>
            <div className="absolute right-3 top-3 flex items-center">
              <button
                type="button"
                aria-label={`Move exercise ${index + 1} up`}
                disabled={index === 0}
                onClick={() => moveExercise(index, -1)}
                className="flex min-h-11 min-w-11 items-center justify-center rounded-full text-[var(--text)] disabled:opacity-30"
              >
                <ChevronUp size={22} aria-hidden />
              </button>
              <button
                type="button"
                aria-label={`Move exercise ${index + 1} down`}
                disabled={index === drafts.length - 1}
                onClick={() => moveExercise(index, 1)}
                className="flex min-h-11 min-w-11 items-center justify-center rounded-full text-[var(--text)] disabled:opacity-30"
              >
                <ChevronDown size={22} aria-hidden />
              </button>
              {drafts.length > 1 && (
                <button
                  type="button"
                  aria-label={`Remove exercise ${index + 1}`}
                  onClick={() => removeExercise(draft.key)}
                  className="flex min-h-11 items-center gap-1 rounded-full px-3 text-sm font-bold text-[var(--danger)]"
                >
                  <Trash2 size={18} aria-hidden />
                  Remove
                </button>
              )}
            </div>

            <div className="pt-3">
              <label
                htmlFor={`${draft.key}-name`}
                className="text-base font-bold text-[var(--text)]"
              >
                Exercise {index + 1} name
              </label>
              <input
                id={`${draft.key}-name`}
                aria-label={`Exercise ${index + 1} name`}
                value={draft.name}
                onChange={(event) => updateDraft(draft.key, { name: event.target.value })}
                placeholder="e.g. Bench press"
                maxLength={80}
                aria-invalid={errors[`${draft.key}-name`] ? true : undefined}
                aria-describedby={
                  errors[`${draft.key}-name`] ? `${draft.key}-name-error` : undefined
                }
                className={inputClass}
              />
              <FieldError
                id={`${draft.key}-name-error`}
                message={errors[`${draft.key}-name`]}
              />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {NUMERIC_FIELDS.map(({ field, label, inputMode }) => (
                <div key={field}>
                  <label
                    htmlFor={`${draft.key}-${field}`}
                    className="text-sm font-bold text-[var(--text)]"
                  >
                    {label}
                    <span className="sr-only"> for exercise {index + 1}</span>
                  </label>
                  <input
                    id={`${draft.key}-${field}`}
                    aria-label={`${label} for exercise ${index + 1}`}
                    value={draft[field]}
                    onChange={(event) =>
                      updateDraft(draft.key, { [field]: event.target.value })
                    }
                    inputMode={inputMode}
                    autoComplete="off"
                    aria-invalid={errors[`${draft.key}-${field}`] ? true : undefined}
                    aria-describedby={
                      errors[`${draft.key}-${field}`]
                        ? `${draft.key}-${field}-error`
                        : undefined
                    }
                    className={inputClass}
                  />
                  <FieldError
                    id={`${draft.key}-${field}-error`}
                    message={errors[`${draft.key}-${field}`]}
                  />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        aria-label="Add exercise"
        onClick={addExercise}
        className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 text-base font-bold text-[var(--text)]"
      >
        <Plus size={20} aria-hidden />
        Add exercise
      </button>

      {saveFailed && (
        <p role="alert" className="mt-4 text-base font-semibold text-[var(--danger)]">
          The plan could not be saved on this phone. What you typed is still
          here — try saving again.
        </p>
      )}

      <div className="mt-6 flex gap-3">
        <button
          type="submit"
          aria-label={editing ? "Save changes" : "Save plan"}
          disabled={busy === "save"}
          className="min-h-14 flex-1 rounded-full bg-[var(--accent)] px-5 text-base font-bold text-[var(--on-accent)] disabled:opacity-30"
        >
          {editing ? "Save changes" : "Save plan"}
        </button>
        <button
          type="button"
          aria-label={editing ? "Cancel editing plan" : "Cancel creating plan"}
          onClick={onCancel}
          className="min-h-14 rounded-full border border-[var(--border)] px-5 text-base font-bold text-[var(--text)]"
        >
          Cancel
        </button>
      </div>

      {editing && onDelete && (
        <div className="mt-10 border-t border-[var(--border)] pt-6">
          {confirmingDelete ? (
            <div>
              <p className="text-base font-semibold text-[var(--text)]">
                Delete “{existingPlan.name}”? It leaves your plans, but
                sessions you trained from it stay in your history.
              </p>
              {deleteFailed && (
                <p role="alert" className="mt-2 text-base font-semibold text-[var(--danger)]">
                  The plan could not be deleted on this phone. Try again.
                </p>
              )}
              <div className="mt-4 flex gap-3">
                <button
                  type="button"
                  aria-label="Yes, delete plan"
                  disabled={busy === "delete"}
                  onClick={() => void runDelete(onDelete)}
                  className="min-h-12 flex-1 rounded-full bg-[var(--danger)] px-5 text-base font-bold text-[var(--on-danger)] disabled:opacity-30"
                >
                  Yes, delete plan
                </button>
                <button
                  type="button"
                  aria-label="Keep plan"
                  onClick={() => {
                    setConfirmingDelete(false);
                    setDeleteFailed(false);
                  }}
                  className="min-h-12 rounded-full border border-[var(--border)] px-5 text-base font-bold text-[var(--text)]"
                >
                  Keep plan
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              aria-label={`Delete plan ${existingPlan.name}`}
              onClick={() => setConfirmingDelete(true)}
              className="flex min-h-12 items-center gap-2 rounded-full px-3 text-base font-bold text-[var(--danger)]"
            >
              <Trash2 size={20} aria-hidden />
              Delete plan
            </button>
          )}
        </div>
      )}
    </form>
  );
}

export function PlansScreen({
  data,
  onCreatePlan,
  onUpdatePlan,
  onDeletePlan,
  onStartSession,
  onContinueSession,
  onResumeSession,
}: {
  data: TrainingData;
  /** Answers false when the on-phone save failed. May answer later. */
  onCreatePlan: (plan: Plan, items: Item[]) => Outcome;
  /** Removed exercises arrive archived; history is never touched. May answer later. */
  onUpdatePlan: (plan: Plan, items: Item[], removedItems: Item[]) => Outcome;
  /** Archives the plan; sessions and logs stay. May answer later. */
  onDeletePlan: (planId: string) => Outcome;
  /** MOD-SESSION-001: start following this plan now. */
  onStartSession: (planId: string) => void;
  /** Back into the session already in progress. */
  onContinueSession: () => void;
  /** MOD-SESSION-002: back into an interrupted session. */
  onResumeSession: (sessionId: string) => void;
}) {
  const inProgress = data.sessions.find((s) => s.status === "in-progress");
  const inProgressName = inProgress
    ? (data.plans.find((p) => p.id === inProgress.planId)?.name ?? "Session")
    : null;
  // MOD-SESSION-002: the most recent interrupted session can be resumed
  // from here too, unless another session is already in progress.
  const interrupted = data.sessions
    .filter((s) => s.status === "interrupted")
    .sort((a, b) =>
      (b.finishedAt ?? b.updatedAt).localeCompare(a.finishedAt ?? a.updatedAt),
    )[0];
  const interruptedName = interrupted
    ? (data.plans.find((p) => p.id === interrupted.planId)?.name ?? "Session")
    : null;
  const [creating, setCreating] = useState(false);
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const plans = data.plans
    .filter((plan) => !plan.archivedAt)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const editingPlan = plans.find((plan) => plan.id === editingPlanId) ?? null;

  if (creating) {
    return (
      <section aria-label="Plans">
        <PlanForm
          existingPlan={null}
          existingItems={[]}
          onCancel={() => setCreating(false)}
          onSave={async (plan, items) => {
            const saved = await settle(onCreatePlan(plan, items));
            if (saved) {
              setNotice(`“${plan.name}” saved on this phone.`);
              setCreating(false);
            }
            return saved;
          }}
        />
      </section>
    );
  }

  if (editingPlan) {
    return (
      <section aria-label="Plans">
        <PlanForm
          key={editingPlan.id}
          existingPlan={editingPlan}
          existingItems={planItems(data, editingPlan.id)}
          onCancel={() => setEditingPlanId(null)}
          onSave={async (plan, items, removedItems) => {
            const saved = await settle(onUpdatePlan(plan, items, removedItems));
            if (saved) {
              setNotice(`“${plan.name}” updated.`);
              setEditingPlanId(null);
            }
            return saved;
          }}
          onDelete={async () => {
            const deleted = await settle(onDeletePlan(editingPlan.id));
            if (deleted) {
              setNotice(`“${editingPlan.name}” deleted. Its history is kept.`);
              setEditingPlanId(null);
            }
            return deleted;
          }}
        />
      </section>
    );
  }

  return (
    <section aria-label="Plans">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-5xl font-extrabold leading-none text-[var(--text)]">Plans</h1>
        <button
          type="button"
          aria-label="New plan"
          onClick={() => {
            setNotice(null);
            setCreating(true);
          }}
          className="flex min-h-12 items-center gap-2 rounded-full bg-[var(--accent)] px-5 text-base font-bold text-[var(--on-accent)]"
        >
          <Plus size={20} aria-hidden />
          New plan
        </button>
      </div>

      {notice !== null && (
        <p role="status" className="mt-4 text-base font-semibold text-[var(--accent)]">
          {notice}
        </p>
      )}

      {inProgress && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-5 py-4">
          <p className="text-base font-bold text-[var(--text)]">
            “{inProgressName}” is in progress.
          </p>
          <button
            type="button"
            aria-label="Continue session"
            onClick={onContinueSession}
            className="flex min-h-12 items-center gap-2 rounded-full bg-[var(--accent)] px-5 text-base font-bold text-[var(--on-accent)]"
          >
            <Play size={18} aria-hidden />
            Continue
          </button>
        </div>
      )}

      {interrupted && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-5 py-4">
          <p className="text-base font-bold text-[var(--text)]">
            “{interruptedName}” was interrupted.
            {inProgress ? " Finish or interrupt the current session to resume it." : ""}
          </p>
          <button
            type="button"
            aria-label="Resume session"
            disabled={inProgress !== undefined}
            onClick={() => onResumeSession(interrupted.id)}
            className="flex min-h-12 items-center gap-2 rounded-full bg-[var(--accent)] px-5 text-base font-bold text-[var(--on-accent)] disabled:opacity-30"
          >
            <Play size={18} aria-hidden />
            Resume
          </button>
        </div>
      )}

      <div className="mt-8 space-y-4">
        {plans.length === 0 ? (
          <EmptyState
            Icon={ClipboardList}
            title="No plans yet"
            body="Your training plans will live here — named sessions, exercises in order. Tap New plan to create your first one."
          />
        ) : (
          plans.map((plan) => {
            const items = planItems(data, plan.id);
            return (
              <div
                key={plan.id}
                className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-5 py-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="text-2xl font-extrabold text-[var(--text)]">{plan.name}</h2>
                    <p className="mt-1 text-sm text-[var(--dim)]">
                      {items.length === 0
                        ? "No exercises yet"
                        : `${items.length} ${items.length === 1 ? "exercise" : "exercises"}`}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <button
                      type="button"
                      aria-label={`Start session ${plan.name}`}
                      disabled={items.length === 0 || inProgress !== undefined}
                      onClick={() => onStartSession(plan.id)}
                      className="flex min-h-11 items-center gap-1 rounded-full bg-[var(--accent)] px-4 text-sm font-bold text-[var(--on-accent)] disabled:opacity-30"
                    >
                      <Play size={16} aria-hidden />
                      Start
                    </button>
                    <button
                      type="button"
                      aria-label={`Edit plan ${plan.name}`}
                      onClick={() => {
                        setNotice(null);
                        setEditingPlanId(plan.id);
                      }}
                      className="flex min-h-11 items-center gap-1 rounded-full border border-[var(--border)] px-4 text-sm font-bold text-[var(--text)]"
                    >
                      <Pencil size={16} aria-hidden />
                      Edit
                    </button>
                  </div>
                </div>
                {items.length > 0 && (
                  <ol className="mt-4 divide-y divide-[var(--border)]">
                    {items.map((item, index) => (
                      <li key={item.id} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                        <span
                          aria-hidden
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--bg)] text-sm font-bold text-[var(--accent)]"
                        >
                          {index + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="text-base font-bold text-[var(--text)]">
                            {item.name}
                          </p>
                          <p className="text-sm text-[var(--dim)]">{itemSummary(item)}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
