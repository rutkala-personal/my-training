// CORE-004 — Shared screen states for Today, Plans and History.
// Every main screen renders exactly one of: loading (skeleton, while the
// on-phone document loads), empty (nothing there yet, says what will live
// here), populated (the real data, read-only until the module tickets add
// editing), plus an error state when storage or rendering fails. An error
// never replaces usable data: it sits above the screen, keeps what is on
// the phone, and offers a retry or a way to keep training.

import { Component, type ReactNode } from "react";
import { useWords } from "../i18n/language";
const W = { en: { again: "Try again", wrong: "Something went wrong", long: "This screen could not be shown. Your training data stays saved on this phone — reload to try again.", reload: "Reload app", part: "This part cannot be shown. Your training is not affected." }, pl: { again: "Spróbuj ponownie", wrong: "Coś poszło nie tak", long: "Nie można pokazać tego ekranu.", reload: "Wczytaj aplikację ponownie", part: "Nie można pokazać tej części. Twój trening jest bezpieczny." } };
import { RefreshCw, TriangleAlert, type LucideIcon } from "lucide-react";

/** Skeleton shown while the on-phone data document loads on open. */
export function LoadingState({ label }: { label: string }) {
  return (
    <div role="status" aria-busy="true" aria-label={label}>
      <span className="sr-only">{label}</span>
      <div aria-hidden className="space-y-4">
        <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-5 py-6">
          <div className="h-5 w-2/5 rounded-full bg-[var(--border)] motion-safe:animate-pulse" />
          <div className="mt-4 h-4 w-4/5 rounded-full bg-[var(--border)] motion-safe:animate-pulse" />
          <div className="mt-3 h-4 w-3/5 rounded-full bg-[var(--border)] motion-safe:animate-pulse" />
        </div>
        <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-5 py-6">
          <div className="h-5 w-1/3 rounded-full bg-[var(--border)] motion-safe:animate-pulse" />
          <div className="mt-4 h-4 w-2/3 rounded-full bg-[var(--border)] motion-safe:animate-pulse" />
        </div>
      </div>
    </div>
  );
}

/** Nothing here yet. Says what will live here; no dead buttons. */
export function EmptyState({
  Icon,
  title,
  body,
}: {
  Icon: LucideIcon;
  title: string;
  body: string;
}) {
  return (
    <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-5 py-8">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--bg)] text-[var(--accent)]">
        <Icon size={24} strokeWidth={2.2} aria-hidden />
      </span>
      <h2 className="mt-4 text-xl font-bold text-[var(--text)]">{title}</h2>
      <p className="mt-2 text-base leading-relaxed text-[var(--dim)]">{body}</p>
    </div>
  );
}

/**
 * Something failed. `actionLabel` is the retry (or the way forward when a
 * retry makes no sense); `onDismiss` lets the user keep training with the
 * data already on the phone.
 */
export function ErrorState({
  title,
  body,
  actionLabel: given,
  onAction,
  dismissLabel,
  onDismiss,
}: {
  title: string;
  body: string;
  actionLabel?: string;
  onAction: () => void;
  dismissLabel?: string;
  onDismiss?: () => void;
}) {
  const again = useWords(W).again, actionLabel = given ?? again;
  return (
    <div
      role="alert"
      className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-5 py-5"
    >
      <div className="flex items-start gap-3">
        <TriangleAlert
          size={24}
          strokeWidth={2.2}
          className="mt-0.5 shrink-0 text-[var(--danger)]"
          aria-hidden
        />
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-[var(--text)]">{title}</h2>
          <p className="mt-1 text-base leading-relaxed text-[var(--dim)]">{body}</p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          aria-label={actionLabel}
          onClick={onAction}
          className="flex min-h-12 items-center gap-2 rounded-full bg-[var(--accent)] px-5 text-base font-bold text-[var(--on-accent)]"
        >
          <RefreshCw size={18} aria-hidden />
          {actionLabel}
        </button>
        {dismissLabel && onDismiss && (
          <button
            type="button"
            aria-label={dismissLabel}
            onClick={onDismiss}
            className="min-h-12 rounded-full border border-[var(--border)] px-5 text-base font-bold text-[var(--text)]"
          >
            {dismissLabel}
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * Last-resort error state: a render failure shows a reload offer instead of
 * a blank screen. Data on the phone is untouched by reloading.
 */
export class ScreenErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="mx-auto w-full max-w-xl px-5 py-8">
        <Broken />
      </div>
    );
  }
}

function Broken() { const w = useWords(W); return <ErrorState title={w.wrong} body={w.long} actionLabel={w.reload} onAction={() => window.location.reload()} />; }
function PartNote({ name, onAgain }: { name: string; onAgain: () => void }) { const w = useWords(W); return <div role="alert" aria-label={name}><p>{w.part}</p><button type="button" onClick={onAgain}>{w.again}</button></div>; }
export class PartBoundary extends Component<{ name: string; children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  override render() { return this.state.failed ? <PartNote name={this.props.name} onAgain={() => this.setState({ failed: false })} /> : this.props.children; }
}
