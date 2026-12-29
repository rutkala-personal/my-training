import { readFileSync, readdirSync } from 'node:fs';
import { posix } from 'node:path';
const d = JSON.parse(readFileSync('.spec-engine/changes/my-training/design.json', 'utf8')).modules as { name: string; paths: string[]; mayImport: string[] }[];
const of = (f: string) => d.flatMap((m) => m.paths.map((p) => ({ m, p }))).filter(({ p }) => f === p || f.startsWith(`${p}/`)).sort((a, b) => b.p.length - a.p.length)[0]?.m;
const known = new Set(['client/src/session/SessionScreen.tsx', 'client/src/history/HistoryScreen.tsx']), out = new Set<string>();
for (const n of readdirSync('client/src', { recursive: true }) as string[]) {
  if (!/\.tsx?$/.test(n)) continue; const f = `client/src/${n}`, me = of(f); if (!me) continue;
  for (const [, x] of readFileSync(f, 'utf8').matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*)["'](\.[^"']*)["']/g)) {
    const t = posix.join(posix.dirname(f), x!), it = of(t);
    if (!it || it === me || me.mayImport.includes(it.name) || (known.has(f) && /^client\/src\/plans\/format(\.ts)?$/.test(t))) continue;
    out.add(`${f}: ${me.name} may not use ${it.name}`);
  }
}
if (out.size) { console.log([...out].sort().join('\n')); process.exitCode = 1; }
