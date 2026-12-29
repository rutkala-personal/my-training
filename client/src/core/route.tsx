// Which screen is open: keeps the route in React and in the browser history, so the back key goes back one screen.
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

const SCREENS = ['today', 'plan', 'atlas', 'history', 'exercise', 'muscle', 'link', 'places', 'own-exercise', 'credits', 'block', 'swap', 'guide'] as const;

export type Screen = (typeof SCREENS)[number];

/** What the atlas is narrowed to when it opens; atlas/filters.ts has the whole Filter. */
export interface RouteFilter {
  muscle?: string;
  inMyPlan?: boolean;
  notChecked?: boolean;
}

export interface Route {
  screen: Screen;
  /** The id of the exercise, muscle or block. */
  id?: string;
  from?: Screen;
  with?: { name?: string; itemId?: string; sessionId?: string; suggestionId?: string; filter?: RouteFilter };
}

interface RouteApi {
  route: Route;
  open(route: Route): void;
  back(): void;
}

const FIRST: Route = { screen: 'today' };
const RouteContext = createContext<RouteApi | null>(null);

/** True when the value is a screen name of the app. */
function isScreen(value: unknown): value is Screen {
  return SCREENS.some((screen) => screen === value);
}

/** True when the value is a route kept in the history; anything else is not trusted. */
function isRoute(value: unknown): value is Route {
  if (typeof value !== 'object' || value === null || !('screen' in value)) return false;
  return isScreen(value.screen) && (!('id' in value) || typeof value.id === 'string');
}

/** Holds the open route; the first entry of the history carries the route, and the back key follows the history. */
export function RouteProvider({ children }: { children?: ReactNode }) {
  const [route, setRoute] = useState<Route>(FIRST);

  useLayoutEffect(() => {
    history.replaceState(FIRST, '');
  }, []);

  useEffect(() => {
    function onPop(event: PopStateEvent) {
      const state: unknown = event.state;
      setRoute(isRoute(state) ? state : FIRST);
    }
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const open = useCallback((next: Route) => {
    history.pushState(next, '');
    setRoute(next);
  }, []);

  const back = useCallback(() => {
    history.back();
  }, []);

  const api = useMemo(() => ({ route, open, back }), [route, open, back]);
  return <RouteContext.Provider value={api}>{children}</RouteContext.Provider>;
}

/** The open route, and the functions to open another route or to go back; throws outside RouteProvider. */
export function useRoute(): RouteApi {
  const api = useContext(RouteContext);
  if (api === null) throw new Error('useRoute must be used inside RouteProvider');
  return api;
}
