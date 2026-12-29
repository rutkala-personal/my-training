// Agreed names of client/src/core/catalog-types.ts (CORE-034). Each type is made from its zod check with z.infer.
export interface TwoTexts { en: string; pl: string }
/** `sources` name entries of content/sources.json; a source of a main lift is a study or a book with its address. */
export interface TitledSource { title: string; url: string }
export type ShareValue = 1 | 0.5 | 0;
export interface MuscleShare { id: string; share: ShareValue }
export interface MainLift {
  phases: { name: TwoTexts; muscles: string[]; text: TwoTexts }[];
  effects: { change: TwoTexts; text: TwoTexts; sources: TitledSource[] }[];
  sources: TitledSource[];
}
export interface Exercise {
  id: string;
  name: { en: string; pl?: string };
  aliases: { en: string[]; pl: string[] };
  family: string | null;
  modality: string;
  force: 'push' | 'pull' | 'static' | null;
  mechanic: 'compound' | 'isolation' | null;
  equipment: string;
  laterality: 'bilateral' | 'unilateral';
  measure: 'reps' | 'weight_reps' | 'weighted_bodyweight_reps' | 'assisted_weight_reps' | 'time' | 'weighted_time' | 'breathing';
  sources: string[];
  muscles: MuscleShare[];
  fine: boolean;
  instructions: { en: string[]; pl?: string[] };
  why?: TwoTexts;
  mainLift?: MainLift;
  clip: boolean;
  checked: boolean;
  retired?: boolean;
}
export interface Muscle { id: string; name: TwoTexts; groupId: string; hidden: boolean }
export interface Group { id: string; name: TwoTexts }
export interface Region { id: string; d: string }
export interface FigureView { width: number; height: number; outline: string; regions: Region[] }
export interface Figure { front: FigureView; back: FigureView }
/** exercises.json holds Exercise[], muscles.json { muscles, groups }, figure.json Figure. */
export interface Catalog { exercises: Exercise[]; muscles: Muscle[]; groups: Group[]; figure: Figure }
/** `fault` is the path of the first fault with spaces between its parts, such as "exercises 0 muscles 0 share". Unknown fields are refused too. */

import { z } from 'zod';
const T = z.string().trim().min(1), O = z.strictObject, two = O({ en: T, pl: T }), src = z.array(O({ title: T, url: z.url() }));
const share = z.array(O({ id: T, share: z.union([z.literal(1), z.literal(0.5), z.literal(0)]) }));
const ex = O({ id: T, name: O({ en: T, pl: T.optional() }), aliases: O({ en: z.array(z.string()), pl: z.array(z.string()) }), family: T.nullable(), modality: T, force: z.enum(['push', 'pull', 'static']).nullable(), mechanic: z.enum(['compound', 'isolation']).nullable(), equipment: T, laterality: z.enum(['bilateral', 'unilateral']),
  measure: z.enum(['reps', 'weight_reps', 'weighted_bodyweight_reps', 'assisted_weight_reps', 'time', 'weighted_time', 'breathing']), sources: z.array(T), muscles: share, fine: z.boolean(), instructions: O({ en: z.array(T), pl: z.array(T).optional() }), why: two.optional(),
  mainLift: O({ phases: z.array(O({ name: two, muscles: z.array(T), text: two })), effects: z.array(O({ change: two, text: two, sources: src })), sources: src }).optional(), clip: z.boolean(), checked: z.boolean(), retired: z.boolean().optional() });
const view = O({ width: z.number(), height: z.number(), outline: T, regions: z.array(O({ id: T, d: T })) });
const cat = O({ exercises: z.array(ex), muscles: z.array(O({ id: T, name: two, groupId: T, hidden: z.boolean() })), groups: z.array(O({ id: T, name: two })), figure: O({ front: view, back: view }) }).superRefine((c, ctx) => {
  const no = (...path: (string | number)[]) => ctx.addIssue({ code: 'custom', path }), ms = new Set(c.muscles.map((m) => m.id)), gs = new Set(c.groups.map((m) => m.id));
  for (const k of ['exercises', 'muscles', 'groups'] as const) c[k].forEach((e, i) => { if (c[k].findIndex((x) => x.id === e.id) !== i) no(k, i, 'id'); });
  c.muscles.forEach((m, i) => { if (!gs.has(m.groupId)) no('muscles', i, 'groupId'); });
  c.exercises.forEach((e, i) => { e.muscles.forEach((m, j) => { if (!ms.has(m.id)) no('exercises', i, 'muscles', j, 'id'); }); });
  for (const s of ['front', 'back'] as const) c.figure[s].regions.forEach((r, i) => { if (!ms.has(r.id)) no('figure', s, 'regions', i, 'id'); });
});
export function checkCatalog(v: unknown): { ok: true; catalog: Catalog } | { ok: false; fault: string } { const r = cat.safeParse(v); return r.success ? { ok: true, catalog: v as Catalog } : { ok: false, fault: r.error.issues[0]!.path.join(' ') }; }
