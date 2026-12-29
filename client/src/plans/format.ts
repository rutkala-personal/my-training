// MOD-PLANS-001 — Shared read helpers for plans and their exercises,
// used by Today (session card) and Plans (list) so both read the same.

import type { Item, TrainingData } from "../core/model";

/** Works for a plan target (Item) and for what was done (Log) alike. */
export function itemSummary(
  item: Pick<Item, "sets" | "reps" | "weightKg" | "timeSec" | "restSec">,
): string {
  const parts: string[] = [];
  if (item.sets !== null) parts.push(`${item.sets} ${item.sets === 1 ? "set" : "sets"}`);
  if (item.reps !== null) parts.push(`${item.reps} reps`);
  if (item.weightKg !== null) parts.push(`${item.weightKg} kg`);
  if (item.timeSec !== null) parts.push(`${item.timeSec} sec`);
  if (item.restSec !== null) parts.push(`rest ${item.restSec} sec`);
  return parts.length > 0 ? parts.join(" · ") : "No targets set";
}

/**
 * A plan's active exercises in their saved order. Exercises removed
 * while editing (MOD-PLANS-002) are archived and stay out of this list,
 * but remain in the document so their logs keep their history.
 */
export function planItems(data: TrainingData, planId: string | null): Item[] {
  if (planId === null) return [];
  return data.items
    .filter((item) => item.planId === planId && !item.archivedAt)
    .sort((a, b) => a.order - b.order);
}
