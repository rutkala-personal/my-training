import { readFileSync } from 'node:fs';
const j = (f: string) => JSON.parse(readFileSync(f, 'utf8')), { groups, muscles, words, without } = j('content/muscles.json'), f = j('content/base/figure.json'), out: string[] = [];
const drawn = [...new Set([...f.front.regions, ...f.back.regions].map((r: any) => r.id))];
for (const s of drawn) { const m = muscles.filter((x: any) => x.shapes.includes(s)).map((x: any) => x.id); if (m.length > 1) out.push(`${s} belongs to ${m.join(' and ')}`); if (!m.length && !without.includes(s)) out.push(`${s} belongs to no muscle`); }
for (const m of muscles) { if (!m.area && !m.shapes.some((s: string) => drawn.includes(s))) out.push(`${m.id} has no shape`); if (!groups.some((g: any) => g.id === m.groupId)) out.push(`${m.id}: group ${m.groupId} is unknown`); }
for (const [w, l] of Object.entries<string[]>(words)) for (const i of l) if (!muscles.some((m: any) => m.id === i)) out.push(`${w} stands for ${i}, which is no muscle`);
console.log(out.length ? out.join('\n') : `${groups.length} groups, ${muscles.length} muscles`); process.exitCode = out.length ? 1 : 0;
