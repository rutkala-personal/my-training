import 'fake-indexeddb/auto';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { runnerImport } from 'vite';
const load = async (f: string): Promise<any> => (await runnerImport(resolve('client/src', f), { configFile: false, logLevel: 'error' })).module;
const [{ readFile }, { replaceAll, eraseAll }, { makeExport }, { readAll }, { openDatabase }] = await Promise.all(['files/import.ts', 'files/replace.ts', 'files/export.ts', 'core/db/read.ts', 'core/db/open.ts'].map(load));
const db = await openDatabase(); let bad = false; const says: string[] = [];
const all = async () => Object.fromEntries(await Promise.all([...db.objectStoreNames].map(async (s: string) => [s, await db.getAll(s)])));
async function turn(name: string, data: any, text: string | null) {
  await replaceAll(db, data, text); const before: any = await all(), old = await db.get('meta', 'before-upgrade');
  const file = JSON.stringify(makeExport(await readAll(db), old?.value ?? null, new Date())); await eraseAll(db);
  const r = readFile(file); if (!r.ok) throw new Error(`${name}: ${r.where}`); await replaceAll(db, r.data, r.beforeUpgrade); const after: any = await all(); let same = true;
  for (const s of Object.keys(before)) before[s].forEach((row: any, i: number) => { const now = after[s][i]; if (!now) { console.log(`${s} ${i}: lost`); same = false; return; } for (const k of Object.keys(row)) if (!(k in now)) { console.log(`${s} ${i} ${k}: lost`); same = false; } else if (JSON.stringify(now[k]) !== JSON.stringify(row[k])) { console.log(`${s} ${i} ${k}: changed`); same = false; } });
  if (!same) bad = true; says.push(`${name}: ${same ? 'same' : 'different'}`);
}
let v1: any;
for (const f of readdirSync('tests/files/samples')) { const text = readFileSync(`tests/files/samples/${f}`, 'utf8'), r = readFile(text); v1 ??= r.data; await turn(f.replace('.json', ''), r.data, r.beforeUpgrade); }
const item = v1.planItems[0], at = '2026-12-01T10:00:00.000Z';
await turn('v2', { ...v1, blocks: [{ id: 'b', name: 'B', aim: 'growth', startDay: '2026-12-01', archivedAt: null }], cycles: [{ id: 'c', blockId: 'b', order: 0, days: 7, deload: false, slots: [{ day: 1, planId: item.planId, items: null }] }],
  ownExercises: [{ id: 'own-1', name: 'X', muscles: [{ id: 'gastrocnemius', share: 1 }], equipment: [], laterality: 'bilateral', measure: 'reps', archivedAt: null }], exerciseEdits: [{ exerciseId: 'pullups', muscles: null, checkedAt: at }], places: [{ id: 'h', name: 'Room', equipment: [] }], suggestions: [{ id: 'g', kind: 'load', itemId: item.id, sessionId: null, rule: 'r', numbers: { kg: 1 }, cycleId: null, newId: null, answer: null, at }], swaps: [{ id: 'w', at, itemId: item.id, fromId: 'a', toId: 'b', scope: 'once', sessionId: null, bySuggestion: null }] }, null);
console.log(says.join(', ')); process.exit(bad ? 1 : 0);
