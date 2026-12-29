// Agreed names of client/src/guide/text.ts (GUIDE-001, GUIDE-002).
export type ChapterId = 'today' | 'atlas' | 'body' | 'link' | 'places' | 'own' | 'files' | 'language' | 'load';
/** `text` holds paragraphs, the same number in both languages. */
export interface Chapter { id: ChapterId; title: { en: string; pl: string }; text: { en: string[]; pl: string[] } }
export declare const CHAPTERS: Chapter[];
