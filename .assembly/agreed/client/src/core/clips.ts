// Agreed names of client/src/core/clips.ts (CORE-049). The files lie in the phone's Cache Storage under the name "clips", each under its address: /clips/<id>.mp4 and /clips/<id>.webp.
import type { AppData } from './db/model';

/** The ids of the linked exercises of all plans that are not deleted, each once, in the order of the plans. Own exercises have no clip and are left out. */
export declare function clipsNeeded(data: AppData): string[];
/** Stores the clips and stills of these exercises, one file after the other, and removes all others. Never rejected. */
export declare function keepClips(ids: string[]): Promise<void>;
export declare function removeAllClips(): Promise<void>;
