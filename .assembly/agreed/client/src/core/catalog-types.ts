// Agreed names of client/src/core/catalog-types.ts (CORE-034). Each type is made from its zod check with z.infer.
// Its only import is zod: Node itself runs this file for scripts/content/build.ts.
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
export declare function checkCatalog(value: unknown): { ok: true; catalog: Catalog } | { ok: false; fault: string };
