// Agreed names of client/src/core/route.tsx (CORE-027).
import type { ReactNode } from 'react';

export type Screen = 'today' | 'plan' | 'atlas' | 'history' | 'exercise' | 'muscle' | 'link' | 'places' | 'own-exercise' | 'credits' | 'block' | 'swap' | 'guide';
/** What the atlas is narrowed to when it opens; atlas/filters.ts has the whole Filter. */
export interface RouteFilter { muscle?: string; inMyPlan?: boolean; notChecked?: boolean }
export interface Route {
  screen: Screen;
  /** The id of the exercise, muscle or block. */
  id?: string;
  from?: Screen;
  with?: { name?: string; itemId?: string; sessionId?: string; suggestionId?: string; filter?: RouteFilter };
}
export declare function RouteProvider(props: { children?: ReactNode }): ReactNode;
/** Throws an error outside RouteProvider. A screen of a route takes no props: it reads `route` itself. */
export declare function useRoute(): { route: Route; open(route: Route): void; back(): void };
