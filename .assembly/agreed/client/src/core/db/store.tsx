// Agreed names of client/src/core/db/store.tsx (CORE-024; apply comes with CORE-051).
import type { ReactNode } from 'react';
import type { AppData } from './model';
import type { Database, WeekSum } from './open';
import type { Change } from './write';

export type StoreStatus = 'loading' | 'ready' | 'no-database' | 'too-new' | 'upgrade-failed';
export interface Store {
  status: StoreStatus;
  /** Set records: those of the last 56 days, and all once allLoaded is true. Until ready it is emptyAppData. */
  data: AppData;
  weekSums: WeekSum[];
  allLoaded: boolean;
  /** Only with upgrade-failed: the reason upgradeFromText gave. */
  reason: string | null;
  /** The open database; null until it is open and with no-database. */
  db: Database | null;
  /** Does everything of the start again, as if the app were opened. */
  reload(): Promise<void>;
  /** Saves the change, then shows it. false when the save failed; then nothing has changed. */
  apply(change: Change): Promise<boolean>;
}
export declare function StoreProvider(props: { children?: ReactNode }): ReactNode;
/** Throws an error outside StoreProvider. */
export declare function useStore(): Store;
