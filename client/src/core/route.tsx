import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useState, type ReactNode } from 'react';
export interface Route { screen: string; id?: string; from?: string; with?: any }
const C = createContext<{ route: Route; open(r: Route): void; back(): void } | null>(null);
export function RouteProvider({ children }: { children?: ReactNode }) {
  const [route, set] = useState<Route>({ screen: 'today' });
  useLayoutEffect(() => { history.replaceState({ screen: 'today' }, ''); const f = (e: PopStateEvent) => set((e.state as Route) ?? { screen: 'today' }); addEventListener('popstate', f); return () => removeEventListener('popstate', f); }, []);
  const open = useCallback((r: Route) => { history.pushState(r, ''); set(r); }, []);
  const v = useMemo(() => ({ route, open, back: () => history.back() }), [route, open]);
  return <C.Provider value={v}>{children}</C.Provider>;
}
export const useRoute = () => { const c = useContext(C); if (!c) throw new Error('no RouteProvider'); return c; };
