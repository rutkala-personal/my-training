import { readFileSync } from 'node:fs';
const l = JSON.parse(readFileSync('content/sources.json', 'utf8')) as Record<string, string>[], out: string[] = [], seen = new Set();
const OK = ['CC BY 4.0', 'CC0 1.0', 'MIT', 'CC BY-SA 4.0', 'Apache-2.0', 'Unlicense', ...[]];
l.forEach((e, i) => { const id = e.id?.trim() || `entry ${i + 1}`; for (const f of ['id', 'name', 'address', 'version', 'licence', 'licenceAddress', 'credit', 'taken']) if (!e[f]?.trim()) out.push(`${id}: ${f} is missing`); if (e.licence?.trim() && !OK.includes(e.licence)) out.push(`${id}: licence ${e.licence} is not allowed`); if (seen.has(id)) out.push(`${id}: stands twice`); seen.add(id); });
console.log(out.length ? out.join('\n') : `${l.length} sources`); if (out.length) process.exitCode = 1;
