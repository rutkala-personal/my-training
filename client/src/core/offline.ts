import { useEffect, useState } from 'react';
import { Workbox } from 'workbox-window';
let needed = false; const on = new Set<() => void>();
async function ask() {
  try { const r = await fetch('/sw.js', { redirect: 'manual', cache: 'no-store' }); const n = r.type === 'opaqueredirect' || (r.headers.get('content-type') ?? '').includes('html'); if (n !== needed) { needed = n; on.forEach((f) => f()); } } catch { /* no connection */ }
}
export function startOffline() {
  if (import.meta.env.DEV || !('serviceWorker' in navigator)) return;
  const wb = new Workbox('/sw.js'); const look = () => { void wb.update().catch(() => {}); void ask(); };
  void wb.register().catch(() => {}); void ask(); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') look(); });
}
export function useOffline() { const [, set] = useState(0); useEffect(() => { const f = () => set((n) => n + 1); on.add(f); return () => { on.delete(f); }; }, []); return { signInNeeded: needed }; }
