import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { checkCatalog } from '../../client/src/core/catalog-types.ts';
import { fold, match } from './match.ts';
import { sharesOf } from './shares.ts';
const j = (f: string) => JSON.parse(readFileSync(f, 'utf8')), stop = (s: string): never => { console.log(s); process.exit(1); };
const base = j('content/base/exercises.json') as any[], rows = (j('content/base/grading.json') as any[]).map((r) => ({ id: r[0], name: r[1], grades: r[4] })), pl = (j('content/base/names-pl.json') as any[]).map((p) => ({ id: p.id, name: p.name.en, aliases: p.aliases.en, p }));
const list = j('content/muscles.json'), src = j('content/base/figure.json'), known = new Set(j('content/sources.json').map((s: any) => s.id)), clips = existsSync('content/clips.json') ? j('content/clips.json') : {};
const texts = new Map<string, any>(); if (existsSync('content/texts')) for (const f of readdirSync('content/texts').filter((n) => n.endsWith('.json')).sort()) { const t = j(`content/texts/${f}`); for (const [id, v] of Object.entries<any>(t.exercises ?? {})) { if (!base.some((e) => e.id === id)) stop(`${f}: ${id} is not in the base`); texts.set(id, { ...texts.get(id), ...v, source: [...(texts.get(id)?.source ?? []), t.source] }); } }
const found = base.map((e) => match(e, pl)), by = new Map<any, any[]>(); base.forEach((e, i) => { const f = found[i]; if (f) by.set(f, [...(by.get(f) ?? []), e]); });
const keeps = (e: any, f: any) => { const l = by.get(f)!; if (l.length === 1) return true; const s = l.filter((x) => fold(x.name) === fold(f.name)); return s.length === 1 && s[0] === e; };
const exercises = base.map((e, i) => {
  const row = rows.find((r) => r.id === e.source?.id) ?? match(e, rows, []), p = found[i] && keeps(e, found[i]) ? found[i]!.p : null, t = texts.get(e.id), clip = clips[e.id] === true, name = t?.name ?? p?.name.pl;
  return { id: e.id, name: { en: e.name, ...(name && { pl: name }) }, aliases: { en: e.aliases ?? [], pl: p?.aliases.pl ?? [] }, family: e.family, modality: e.modality, force: e.force, mechanic: e.mechanic, equipment: e.equipment, laterality: e.laterality, measure: e.measurementType,
    sources: [...new Set(['open-exercise-db', ...(row ? ['humanome-grading'] : []), ...(p ? ['movekit-names'] : []), ...(clip ? ['peak-health-clips'] : []), ...(t?.source ?? [])])], ...sharesOf({ grades: row?.grades ?? null, primary: e.primaryMuscles, secondary: e.secondaryMuscles }, list),
    instructions: { en: e.instructions, ...(t?.instructions && { pl: t.instructions }) }, ...(t?.why && { why: t.why }), ...(t?.mainLift && { mainLift: t.mainLift }), clip, checked: false };
});
const view = (v: 'front' | 'back') => ({ width: src[v].width, height: src[v].height, outline: src[v].outline, regions: list.muscles.map((m: any) => ({ id: m.id, d: m.area?.view === v ? m.area.d : src[v].regions.filter((r: any) => m.shapes.includes(r.id)).map((r: any) => r.d).join('') })).filter((r: any) => r.d) });
const muscles = list.muscles.map(({ id, name, groupId, hidden }: any) => ({ id, name, groupId, hidden })), figure = { front: view('front'), back: view('back') };
for (const s of new Set([...exercises.flatMap((e) => e.sources), 'humanome-drawings'])) if (!known.has(s)) stop(`${s} is not in content/sources.json`);
const a = checkCatalog({ exercises, muscles, groups: list.groups, figure }); if (!a.ok) stop(a.fault);
mkdirSync('client/public/catalog', { recursive: true }); for (const [n, v] of Object.entries({ exercises, muscles: { muscles, groups: list.groups }, figure })) writeFileSync(`client/public/catalog/${n}.json`, `${JSON.stringify(v)}\n`);
console.log(`${exercises.length} exercises, ${exercises.filter((e: any) => e.why).length} sentences, ${exercises.filter((e: any) => e.name.pl).length} Polish names, ${exercises.filter((e: any) => e.mainLift).length} main lifts`);
