// MOD-GUIDE-001 — Short written guide, available anytime.
// Opened from the Guide button in the bottom bar, from every tab and
// mid-session. It is an overlay: the screen underneath stays mounted,
// so closing the guide returns to exactly where you were — a session
// in progress keeps its place and any numbers typed but not yet logged.
// The text is static and describes only what the app already does.

import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="mt-8">
      <h2 className="text-2xl font-extrabold text-[var(--text)]">{title}</h2>
      <div className="mt-3 space-y-2 text-base leading-relaxed text-[var(--text)]">
        {children}
      </div>
    </section>
  );
}

function Steps({ items }: { items: string[] }) {
  return (
    <ol className="space-y-2">
      {items.map((item, index) => (
        <li key={item} className="flex gap-3">
          <span
            aria-hidden
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-sm font-bold text-[var(--on-accent)]"
          >
            {index + 1}
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ol>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-2 pl-5">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export function GuideOverlay({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const closeButton = (label: string, autoFocus = false) => (
    <button
      type="button"
      aria-label="Close guide"
      autoFocus={autoFocus}
      onClick={onClose}
      className="flex min-h-12 items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 text-base font-bold text-[var(--text)]"
    >
      <X size={20} aria-hidden />
      {label}
    </button>
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Guide"
      className="fixed inset-0 z-50 overflow-y-auto bg-[var(--bg)]"
    >
      <div className="mx-auto w-full max-w-xl px-5 pb-safe pt-8">
        <div className="flex items-start justify-between gap-3">
          <h1 className="text-5xl font-extrabold leading-none text-[var(--text)]">
            Guide
          </h1>
          {closeButton("Close", true)}
        </div>
        <p className="mt-3 text-base text-[var(--dim)]">
          The short version. Everything saves on this phone and works offline —
          no account needed to train.
        </p>

        <Section title="Your first session">
          <Steps
            items={[
              "Plans → New plan. Name the session, add exercises in the order you do them.",
              "Sets, reps, weight, time and rest are optional. Blank means not set.",
              "Save plan, then tap Start on the plan.",
            ]}
          />
        </Section>

        <Section title="Today">
          <Bullets
            items={[
              "Today leads with what is next: a session in progress to continue, or an interrupted one to resume.",
              "Nothing on? It offers your last finished session to repeat, with what you logged last time next to each exercise.",
              "Repeat session starts a brand-new session from the same plan. The old one stays in History.",
            ]}
          />
        </Section>

        <Section title="During a session">
          <Bullets
            items={[
              "One exercise at a time, in plan order. Previous / Next or the exercise list below moves you around.",
              "The timer starts from the exercise's rest or time target. Adjust with ±15 sec, Start, Pause, Reset. It vibrates at zero.",
              "Change the numbers to what you actually did, then Done — log exercise. It saves at once and moves to the next unlogged exercise.",
              "Logged something wrong? Tap the exercise in the list and change its log.",
              "Finish session when you are done — it lands in History. Interrupt pauses the whole session: everything logged stays saved, and Resume picks it up later from Today, Plans or History.",
              "One session at a time: finish or interrupt the current one before starting another.",
            ]}
          />
        </Section>

        <Section title="Plans">
          <Bullets
            items={[
              "Edit a plan anytime: rename it, change targets, add or remove exercises, reorder with the up / down arrows.",
              "Deleting a plan or removing an exercise never deletes history — past sessions keep their names and logs.",
            ]}
          />
        </Section>

        <Section title="History">
          <Bullets
            items={[
              "Totals and streaks count finished sessions: sessions, time trained, sets, reps, kg lifted.",
              "Past sessions expand to the exercises you logged.",
              "Exercise history shows every exercise you have logged — tap one for each time you did it and your best weight.",
            ]}
          />
        </Section>

        <Section title="Your data">
          <Bullets
            items={[
              "Plans and history live on this phone. Google sign-in on Today is optional and never blocks training.",
              "Backup or move phones: Today → Your data file → Export file saves plans and history as one file.",
              "Import file shows what is inside and asks before replacing anything. A failed import keeps your current data untouched.",
            ]}
          />
        </Section>

        <div className="mb-10 mt-10 flex">{closeButton("Close guide")}</div>
      </div>
    </div>
  );
}
