import { readAll } from '../core/db/read';
import type { Database } from '../core/db/open';
import type { AppData } from '../core/db/model';
export const makeExport = (data: AppData, beforeUpgrade: string | null, now: Date) => ({ app: 'my-training', version: 2, minReader: data.minReader, exportedAt: now.toISOString(), data, beforeUpgrade });
export const exportName = (n: Date) => `my-training-${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}.json`;

export function saveFile(name: string, text: string) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text])); a.download = name; a.click(); }
export async function exportAll(db: Database, now: Date) { const old = await db.get('meta', 'before-upgrade'), name = exportName(now); saveFile(name, JSON.stringify(makeExport(await readAll(db), (old?.value as string) ?? null, now))); return name; }
