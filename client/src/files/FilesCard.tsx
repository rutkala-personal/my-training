// MOD-FILES-001 — Your data file, on Today under the account card.
// Export downloads plans and history as one JSON file. Import reads a
// file, validates it whole (files/transfer.ts) and shows what is inside
// before anything changes; confirming replaces the on-phone document in
// one save-or-nothing write. A failed import — unreadable file, wrong
// file, damaged file, or a save the phone refuses — keeps the current
// plans and history exactly as they are and offers a retry.

import { useRef, useState, type ChangeEvent } from "react";
import { Download, FileUp, RefreshCw } from "lucide-react";
import type { TrainingData } from "../core/model";
import {
  MAX_IMPORT_BYTES,
  buildExport,
  exportFileName,
  parseImport,
  summarize,
  type DataSummary,
} from "./transfer";

interface PendingImport {
  fileName: string;
  exportedAt: string | null;
  data: TrainingData;
  summary: DataSummary;
}

function countLabel(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

function summaryLine(summary: DataSummary): string {
  return [
    countLabel(summary.activePlans, "plan", "plans"),
    countLabel(summary.exercises, "exercise", "exercises"),
    countLabel(summary.sessions, "session", "sessions"),
    countLabel(summary.logs, "logged exercise", "logged exercises"),
  ].join(" · ");
}

function exportedLabel(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function FilesCard({
  data,
  onImport,
}: {
  data: TrainingData;
  /** Replaces the on-phone document; false when the save failed and
   *  the current data is still in place, ready to retry. */
  onImport: (data: TrainingData) => boolean;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [reading, setReading] = useState(false);
  const [pending, setPending] = useState<PendingImport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const current = summarize(data);

  const chooseFile = () => {
    setError(null);
    setSaveFailed(false);
    fileInputRef.current?.click();
  };

  const exportFile = () => {
    setError(null);
    setNotice(null);
    try {
      const text = JSON.stringify(buildExport(data), null, 2);
      const url = URL.createObjectURL(
        new Blob([text], { type: "application/json" }),
      );
      const link = document.createElement("a");
      link.href = url;
      link.download = exportFileName();
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setNotice(
        `Exported ${summaryLine(current)} to ${exportFileName()}. Keep the file somewhere safe — importing it brings everything back.`,
      );
    } catch {
      setError("The export file could not be created on this phone.");
    }
  };

  const readFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Reset so choosing the same file again still fires a change.
    event.target.value = "";
    if (!file) return;
    setNotice(null);
    setPending(null);
    setSaveFailed(false);
    if (file.size > MAX_IMPORT_BYTES) {
      setError("This file is too large to be a my-training export.");
      return;
    }
    setReading(true);
    try {
      const result = parseImport(await file.text());
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setError(null);
      setPending({
        fileName: file.name,
        exportedAt: result.exportedAt,
        data: result.data,
        summary: summarize(result.data),
      });
    } catch {
      setError("This file could not be read on this phone.");
    } finally {
      setReading(false);
    }
  };

  const confirmImport = () => {
    if (!pending) return;
    if (onImport(pending.data)) {
      setNotice(
        `Imported ${summaryLine(pending.summary)} from ${pending.fileName}. They are now saved on this phone.`,
      );
      setPending(null);
      setSaveFailed(false);
      setError(null);
    } else {
      // Save-or-nothing: the current document is untouched, and the
      // parsed file stays here so the same import can be retried.
      setSaveFailed(true);
    }
  };

  return (
    <div className="mt-6 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-5 py-5">
      <h2 className="text-xl font-extrabold text-[var(--text)]">Your data file</h2>
      <p className="mt-1 text-base leading-relaxed text-[var(--dim)]">
        Export your plans and history as one file for backup, or import a
        file exported earlier. On this phone now: {summaryLine(current)}.
      </p>

      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        aria-label="Choose a my-training file to import"
        onChange={readFile}
        className="sr-only"
      />

      {pending ? (
        <div className="mt-4 border-t border-[var(--border)] pt-4">
          <p className="text-base font-bold text-[var(--text)]">
            Import “{pending.fileName}”?
          </p>
          <p className="mt-1 text-base leading-relaxed text-[var(--dim)]">
            The file holds {summaryLine(pending.summary)}
            {pending.exportedAt
              ? `, exported ${exportedLabel(pending.exportedAt)}`
              : ""}
            . Importing replaces the plans and history now on this phone (
            {summaryLine(current)}). Export first if you want to keep them.
          </p>
          {saveFailed && (
            <p role="alert" className="mt-3 text-base font-semibold text-[var(--danger)]">
              The import could not be saved on this phone. Your current
              plans and history are unchanged — try importing again.
            </p>
          )}
          <div className="mt-4 flex flex-col gap-3">
            <button
              type="button"
              aria-label={saveFailed ? "Try importing again" : "Replace with this file"}
              onClick={confirmImport}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-5 text-base font-bold text-[var(--on-accent)]"
            >
              {saveFailed && <RefreshCw size={18} aria-hidden />}
              {saveFailed ? "Try importing again" : "Replace with this file"}
            </button>
            <button
              type="button"
              aria-label="Cancel import, keep current data"
              onClick={() => {
                setPending(null);
                setSaveFailed(false);
              }}
              className="flex min-h-12 w-full items-center justify-center rounded-full border border-[var(--border)] px-5 text-base font-bold text-[var(--text)]"
            >
              Keep current data
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              aria-label="Export plans and history to a file"
              onClick={exportFile}
              className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-5 text-base font-bold text-[var(--on-accent)]"
            >
              <Download size={18} aria-hidden />
              Export file
            </button>
            <button
              type="button"
              aria-label="Import plans and history from a file"
              disabled={reading}
              onClick={chooseFile}
              className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full border border-[var(--border)] px-5 text-base font-bold text-[var(--text)] disabled:opacity-30"
            >
              <FileUp size={18} aria-hidden />
              {reading ? "Reading file…" : "Import file"}
            </button>
          </div>
          {reading && (
            <p role="status" aria-busy="true" className="mt-3 text-sm text-[var(--dim)]">
              Reading the file — your current data stays as it is meanwhile.
            </p>
          )}
          {error && (
            <div role="alert" className="mt-4">
              <p className="text-base font-semibold text-[var(--danger)]">{error}</p>
              <p className="mt-1 text-base text-[var(--dim)]">
                Nothing was imported — your current plans and history are
                unchanged.
              </p>
              <div className="mt-3 flex flex-wrap gap-3">
                <button
                  type="button"
                  aria-label="Choose another file to import"
                  onClick={chooseFile}
                  className="flex min-h-12 items-center gap-2 rounded-full bg-[var(--accent)] px-5 text-base font-bold text-[var(--on-accent)]"
                >
                  <RefreshCw size={18} aria-hidden />
                  Choose another file
                </button>
                <button
                  type="button"
                  aria-label="Dismiss import error, keep current data"
                  onClick={() => setError(null)}
                  className="flex min-h-12 items-center rounded-full border border-[var(--border)] px-5 text-base font-bold text-[var(--text)]"
                >
                  Keep current data
                </button>
              </div>
            </div>
          )}
          {notice && !error && (
            <p role="status" className="mt-4 text-base font-semibold text-[var(--accent)]">
              {notice}
            </p>
          )}
        </>
      )}
    </div>
  );
}
