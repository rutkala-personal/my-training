import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { checkCatalog, type Catalog } from './catalog-types';
const C = createContext<any>(null);
const get = async (n: string) => { const r = await fetch(`/catalog/${n}.json`); if (!r.ok) throw new Error(n); return r.json(); };
export function CatalogProvider({ children }: { children?: ReactNode }) {
  const [s, set] = useState<{ status: string; c: Catalog | null }>({ status: 'loading', c: null });
  const load = useCallback(() => { set({ status: 'loading', c: null }); Promise.all(['exercises', 'muscles', 'figure'].map(get)).then(([exercises, m, figure]) => { const r = checkCatalog({ exercises, ...m, figure }); set(r.ok ? { status: 'ready', c: r.catalog } : { status: 'failed', c: null }); }).catch(() => set({ status: 'failed', c: null })); }, []);
  useEffect(() => { let on = true; requestAnimationFrame(() => setTimeout(() => { if (on) load(); })); return () => { on = false; }; }, [load]);
  const v = useMemo(() => ({ status: s.status, exercises: s.c?.exercises ?? [], byId: new Map((s.c?.exercises ?? []).map((e) => [e.id, e])), muscles: s.c?.muscles ?? [], groups: s.c?.groups ?? [], figure: s.c?.figure ?? null, retry: load }), [s, load]);
  return <C.Provider value={v}>{children}</C.Provider>;
}
export const useCatalog = () => { const c = useContext(C); if (!c) throw new Error('no provider'); return c; };
