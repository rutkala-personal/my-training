import { mkdirSync, writeFileSync } from 'node:fs';
import { get } from './downloads.ts';
const got = await get('base'), text = (f: string) => got.get(f)!.toString('utf8');
const value = (f: string) => { const t = text(f), s = t.slice(t.indexOf('= ') + 2, t.lastIndexOf(';')); return JSON.parse(s.replace(/("(?:[^"\\]|\\.)*")|([A-Za-z_]\w*)(?=\s*:)|,(?=\s*[\]}])/g, (_, str, name) => str ?? (name ? `"${name}"` : ''))); };
const all = JSON.parse(text('exercises.json')), figure = { front: value('front.ts'), back: value('back.ts') }, grading = value('exercise-rows.ts'), pl = JSON.parse(text('movekit-pl.json')).exercises;
const names = JSON.parse(text('movekit.json')).exercises.filter((e: any) => pl[e.slug]).map((e: any) => ({ id: e.slug, name: { en: e.name, pl: pl[e.slug].name }, aliases: { en: e.aliases ?? [], pl: pl[e.slug].aliases ?? [] } }));
mkdirSync('content/base', { recursive: true }); writeFileSync('content/base/exercises.json', got.get('exercises.json')!);
for (const [n, v] of Object.entries({ figure, grading, 'names-pl': names })) writeFileSync(`content/base/${n}.json`, `${JSON.stringify(v, null, 1)}\n`);
console.log(`${all.length} exercises, ${grading.length} gradings, ${names.length} Polish names`);
