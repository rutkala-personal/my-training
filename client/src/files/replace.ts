import type { AppData } from '../core/db/model';
import type { Database } from '../core/db/open';
import { write } from '../core/db/write';
import { sumsFor } from '../core/week-sums';
const everything = async (db: Database) => { const r: any = {}; for (const s of db.objectStoreNames) r[s] = await db.getAllKeys(s); return r; };
export async function replaceAll(db: Database, data: AppData, text: string | null) {
  const { version, minReader, user, settings, ...lists } = data;
  await write(db, { remove: await everything(db), put: { ...lists, weekSums: sumsFor(data.setRecords), meta: [{ key: 'version', value: { version, minReader } }, { key: 'user', value: user }, { key: 'settings', value: settings }, ...(text === null ? [] : [{ key: 'before-upgrade' as const, value: text }])] } });
}
export const eraseAll = async (db: Database) => write(db, { remove: await everything(db) });
