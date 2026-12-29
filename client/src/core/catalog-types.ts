// Checks the catalogue files made by the content script and gives their types.
// Its only import is zod, because Node runs this file for scripts/content/build.ts.
import { z } from 'zod';

/** A text that is never empty. */
const text = z.string().min(1);
/** A text in English and Polish. */
const twoTexts = z.strictObject({ en: text, pl: text });
/** A source with its title and its address. */
const titledSource = z.strictObject({ title: text, url: text });
/** The share of a muscle in an exercise: primary 1, secondary 0.5, light 0. */
const shareValue = z.union([z.literal(1), z.literal(0.5), z.literal(0)]);
/** A muscle used by an exercise, with its share. */
const muscleShare = z.strictObject({ id: text, share: shareValue });
/** The main lift part of an exercise: its phases, its effects and its sources. */
const mainLift = z.strictObject({
  phases: z.array(z.strictObject({ name: twoTexts, muscles: z.array(text), text: twoTexts })),
  effects: z.array(z.strictObject({ change: twoTexts, text: twoTexts, sources: z.array(titledSource) })),
  sources: z.array(titledSource),
});
/** An exercise as the content script writes it. */
const exercise = z.strictObject({
  id: text,
  name: z.strictObject({ en: text, pl: text.optional() }),
  aliases: z.strictObject({ en: z.array(text), pl: z.array(text) }),
  family: text.nullable(),
  modality: text,
  force: z.enum(['push', 'pull', 'static']).nullable(),
  mechanic: z.enum(['compound', 'isolation']).nullable(),
  equipment: text,
  laterality: z.enum(['bilateral', 'unilateral']),
  measure: z.enum(['reps', 'weight_reps', 'weighted_bodyweight_reps', 'assisted_weight_reps', 'time', 'weighted_time', 'breathing']),
  sources: z.array(text),
  muscles: z.array(muscleShare),
  fine: z.boolean(),
  instructions: z.strictObject({ en: z.array(text), pl: z.array(text).optional() }),
  why: twoTexts.optional(),
  mainLift: mainLift.optional(),
  clip: z.boolean(),
  checked: z.boolean(),
  retired: z.boolean().optional(),
});
/** A muscle with its group. */
const muscle = z.strictObject({ id: text, name: twoTexts, groupId: text, hidden: z.boolean() });
/** A group of muscles. */
const group = z.strictObject({ id: text, name: twoTexts });
/** A region of the figure, drawn by its path. */
const region = z.strictObject({ id: text, d: z.string() });
/** One side of the figure. */
const figureView = z.strictObject({
  width: z.number(),
  height: z.number(),
  outline: z.string(),
  regions: z.array(region),
});
/** The figure with its front and back. */
const figure = z.strictObject({ front: figureView, back: figureView });
/** The whole catalogue. */
const catalogSchema = z.strictObject({
  exercises: z.array(exercise),
  muscles: z.array(muscle),
  groups: z.array(group),
  figure,
});

export type TwoTexts = z.infer<typeof twoTexts>;
export type TitledSource = z.infer<typeof titledSource>;
export type ShareValue = z.infer<typeof shareValue>;
export type MuscleShare = z.infer<typeof muscleShare>;
export type MainLift = z.infer<typeof mainLift>;
export type Exercise = z.infer<typeof exercise>;
export type Muscle = z.infer<typeof muscle>;
export type Group = z.infer<typeof group>;
export type Region = z.infer<typeof region>;
export type FigureView = z.infer<typeof figureView>;
export type Figure = z.infer<typeof figure>;
export type Catalog = z.infer<typeof catalogSchema>;
export type CatalogAnswer = { ok: true; catalog: Catalog } | { ok: false; fault: string };

/** The place of the first issue as words separated by spaces. */
function faultOf(issues: readonly { readonly path: readonly PropertyKey[] }[]): string {
  const first = issues[0];
  return (first?.path ?? []).map(String).join(' ');
}

/** The place of the first entry whose id was already seen, or null. */
function duplicateFault(items: readonly { readonly id: string }[], list: string): string | null {
  const seen = new Set<string>();
  for (const [index, item] of items.entries()) {
    if (seen.has(item.id)) {
      return `${list} ${index} id`;
    }
    seen.add(item.id);
  }
  return null;
}

/** The place of the first muscle of an exercise that is not in the muscle list, or null. */
function exerciseMuscleFault(exercises: readonly Exercise[], muscleIds: ReadonlySet<string>): string | null {
  for (const [index, item] of exercises.entries()) {
    for (const [place, muscleShareItem] of item.muscles.entries()) {
      if (!muscleIds.has(muscleShareItem.id)) {
        return `exercises ${index} muscles ${place} id`;
      }
    }
  }
  return null;
}

/** The place of the first muscle whose group is not in the group list, or null. */
function groupFault(muscles: readonly Muscle[], groupIds: ReadonlySet<string>): string | null {
  for (const [index, item] of muscles.entries()) {
    if (!groupIds.has(item.groupId)) {
      return `muscles ${index} groupId`;
    }
  }
  return null;
}

/** The place of the first figure region whose id is not in the muscle list, or null. */
function figureFault(figureValue: Figure, muscleIds: ReadonlySet<string>): string | null {
  const views: [string, FigureView][] = [
    ['front', figureValue.front],
    ['back', figureValue.back],
  ];
  for (const [side, view] of views) {
    for (const [index, item] of view.regions.entries()) {
      if (!muscleIds.has(item.id)) {
        return `figure ${side} regions ${index} id`;
      }
    }
  }
  return null;
}

/** The place of the first link that is broken between the lists, or null. */
function linkFault(catalog: Catalog): string | null {
  const muscleIds = new Set(catalog.muscles.map((item) => item.id));
  const groupIds = new Set(catalog.groups.map((item) => item.id));
  return (
    duplicateFault(catalog.exercises, 'exercises') ??
    duplicateFault(catalog.muscles, 'muscles') ??
    duplicateFault(catalog.groups, 'groups') ??
    exerciseMuscleFault(catalog.exercises, muscleIds) ??
    groupFault(catalog.muscles, groupIds) ??
    figureFault(catalog.figure, muscleIds)
  );
}

/** Checks a value read from a catalogue file and says the first fault, or gives the catalogue. */
export function checkCatalog(value: unknown): CatalogAnswer {
  const parsed = catalogSchema.safeParse(value);
  if (!parsed.success) {
    return { ok: false, fault: faultOf(parsed.error.issues) };
  }
  const fault = linkFault(parsed.data);
  if (fault !== null) {
    return { ok: false, fault };
  }
  return { ok: true, catalog: parsed.data };
}
