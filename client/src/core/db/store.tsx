import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { STORAGE_KEY } from '../storage';
import { upgradeFromText } from '../upgrade/run';
import { judge } from '../upgrade/version';
import { rebuildWeekSums } from '../week-sums';
import { emptyAppData } from './model';
import { openDatabase, type Database } from './open';
import { readBase, readOlder } from './read';
import { save } from './save';
import { write, type Change } from './write';
const C = createContext<any>(null);
const today = () => new Date().toLocaleDateString('sv-SE');
export function StoreProvider({ children }: { children?: ReactNode }) {
  const [s, set] = useState<any>({ status: 'loading', data: emptyAppData(''), weekSums: [], allLoaded: false, reason: null, db: null });
  const db = useRef<Database | null>(null), run = useRef(0), chain = useRef<Promise<unknown>>(Promise.resolve());
  const reload = useCallback(async () => {
    const mine = ++run.current, upd = (p: any) => { if (mine === run.current) set((o: any) => ({ ...o, ...p })); };
    upd({ status: 'loading', data: emptyAppData(''), weekSums: [], allLoaded: false, reason: null });
    try { db.current ??= await openDatabase(); } catch { return upd({ status: 'no-database' }); }
    const d = db.current; upd({ db: d });
    const v: any = await d.get('meta', 'version'), j = judge(v?.value ?? null, 2);
    if (j === 'too-new') return upd({ status: 'too-new' });
    if (j === 'empty') { const t = localStorage.getItem(STORAGE_KEY);
      if (t !== null) { const r = await upgradeFromText(d, t); if (!r.ok) return upd({ status: 'upgrade-failed', reason: r.reason }); }
      else { const e = emptyAppData(new Date().toISOString()); await write(d, { put: { meta: [{ key: 'version', value: { version: 2, minReader: 2 } }, { key: 'user', value: { ...e.user, id: crypto.randomUUID() } }, { key: 'settings', value: e.settings }] } }); } }
    if (!(await d.count('weekSums')) && (await d.count('setRecords'))) await rebuildWeekSums(d);
    const day = today(), base = await readBase(d, day); upd({ status: 'ready', ...base });
    await new Promise((r) => requestAnimationFrame(() => setTimeout(r)));
    const first = await d.transaction('setRecords').store.index('day').openKeyCursor(); let y = Number(day.slice(0, 4)); const end = first ? Number(String(first.key).slice(0, 4)) : y;
    for (; y >= end; y--) { const o = await readOlder(d, day, y); if (mine === run.current) set((p: any) => ({ ...p, data: { ...p.data, setRecords: [...o, ...p.data.setRecords] } })); }
    upd({ allLoaded: true });
  }, []);
  useEffect(() => { void reload(); }, [reload]);
  const apply = useCallback((c: Change) => { const job = chain.current.then(async () => {
    const d = db.current; if (!d) return false;
    try { await save(d, c); } catch { return false; }
    const weekSums = await d.getAll('weekSums');
    set((o: any) => { const data = { ...o.data }; const names = new Set([...Object.keys(c.put ?? {}), ...Object.keys(c.remove ?? {})]);
      for (const n of names) { const put: any[] = (c.put as any)?.[n] ?? [], rem: string[] = (c.remove as any)?.[n] ?? []; if (n === 'meta') { for (const m of put) if (m.key !== 'version') data[m.key] = m.value; continue; } const k = n === 'exerciseEdits' ? 'exerciseId' : 'id', m = new Map((data[n] as any[]).map((x) => [x[k], x])); rem.forEach((x) => m.delete(x)); put.forEach((x) => m.set(x[k], x)); data[n] = [...m.values()]; }
      return { ...o, data, weekSums }; });
    return true; }); chain.current = job; return job; }, []);
  const v = useMemo(() => ({ ...s, reload, apply }), [s, reload, apply]);
  return <C.Provider value={v}>{children}</C.Provider>;
}
export const useStore = () => { const c = useContext(C); if (!c) throw new Error('no StoreProvider'); return c; };
