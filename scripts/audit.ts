import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
const out = spawnSync('npm', ['audit', '--json'], { encoding: 'utf8' }).stdout; let all: any; try { all = JSON.parse(out).vulnerabilities; } catch { /* below */ }
if (!all) { console.log('npm audit gave no answer'); process.exit(2); }
const lock = JSON.parse(readFileSync('package-lock.json', 'utf8')).packages, seen = new Set<string>(), day = (t: number) => Math.floor(t / 864e5);
for (const v of Object.values<any>(all)) for (const x of v.via) {
  if (typeof x === 'string' || !['high', 'critical'].includes(x.severity) || seen.has(x.url)) continue; seen.add(x.url);
  const n = x.url.split('/').at(-1); let known = ''; try { const r = await fetch(`https://api.github.com/advisories/${n}`); if (r.ok) known = ((await r.json()) as any).published_at.slice(0, 10); } catch { /* unknown */ }
  const left = known ? 14 - (day(Date.now()) - day(Date.parse(known))) : 0, s = (k: number) => `${k} day${k === 1 ? '' : 's'}`;
  console.log(`${v.name} ${lock[v.nodes[0]]?.version}: ${x.severity}, ${known ? `${left < 0 ? `${s(-left)} late` : `${s(left)} left`} (known since ${known}, ${n})` : `day unknown (${n})`}`);
}
console.log(`${seen.size} serious fault${seen.size === 1 ? '' : 's'}`); process.exit(seen.size ? 1 : 0);
