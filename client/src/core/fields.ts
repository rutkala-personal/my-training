// Shared numeric fields for an exercise: plan targets (MOD-PLANS-001/002)
// and what was actually done (MOD-SESSION-001) use the same five fields
// and the same parsing, so a target and a log can never disagree on shape.

export const NUMERIC_FIELDS = [
  { field: "sets", label: "Sets", integer: true, inputMode: "numeric" },
  { field: "reps", label: "Reps", integer: true, inputMode: "numeric" },
  { field: "weightKg", label: "Weight (kg)", integer: false, inputMode: "decimal" },
  { field: "timeSec", label: "Time (sec)", integer: true, inputMode: "numeric" },
  { field: "restSec", label: "Rest (sec)", integer: true, inputMode: "numeric" },
] as const;

export type NumericField = (typeof NUMERIC_FIELDS)[number]["field"];

/** Blank = not set (null). Otherwise a positive number, whole where required. */
export function parseNumeric(
  raw: string,
  integer: boolean,
): { value: number | null; error: string | null } {
  const text = raw.trim().replace(",", ".");
  if (text === "") return { value: null, error: null };
  const value = Number(text);
  if (!Number.isFinite(value) || value <= 0) {
    return { value: null, error: "Enter a number above 0, or leave blank." };
  }
  if (integer && !Number.isInteger(value)) {
    return { value: null, error: "Enter a whole number, or leave blank." };
  }
  return { value, error: null };
}
