import type { AppData } from './db/model';
const paths = (ids: string[]) => ids.flatMap((id) => [`/clips/${id}.mp4`, `/clips/${id}.webp`]); let turn = 0;
export function clipsNeeded(d: AppData): string[] { return [...new Set(d.sessionPlans.filter((p) => !p.archivedAt).flatMap((p) => d.planItems.filter((i) => i.planId === p.id && !i.archivedAt).sort((a, b) => a.order - b.order).map((i) => i.exerciseId)).filter((x): x is string => !!x && !x.startsWith('own-')))]; }
let last: Promise<void> = Promise.resolve();
export function keepClips(ids: string[]): Promise<void> { const me = ++turn; last = last.then(() => run(ids, me)).catch(() => {}); return last; }
async function run(ids: string[], me: number) {
  if ((navigator as any).connection?.saveData) return; const c = await caches.open('clips'), want = paths(ids);
  for (const k of await c.keys()) if (!want.includes(new URL(k.url).pathname)) await c.delete(k);
  for (const p of want) { if (me !== turn) return; if (await c.match(p)) continue; try { const r = await fetch(p); if (r.status === 200 && !(r.headers.get('content-type') ?? '').includes('html')) await c.put(p, r); } catch { /* later */ } }
}
export async function removeAllClips() { turn++; await last; await caches.delete('clips'); }
