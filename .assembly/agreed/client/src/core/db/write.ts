// Agreed names of client/src/core/db/write.ts (CORE-013).
import type { StoreNames, StoreValue } from 'idb';
import type { Database, Stores } from './open';

export interface Change {
  put?: { [S in StoreNames<Stores>]?: StoreValue<Stores, S>[] };
  /** The keys of the rows to remove; they go before anything is put, so a row can be removed and put anew. */
  remove?: { [S in StoreNames<Stores>]?: string[] };
}
export declare function write(db: Database, change: Change): Promise<void>;
