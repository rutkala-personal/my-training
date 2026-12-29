import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const [word] = process.argv.slice(2), stop = (say: string, code = 1): never => { console.log(say); process.exit(code); };
if (!word || !['first', 'release', 'back'].includes(word)) stop('use: first, release or back');
for (const n of ['APP_ADDRESS', 'CLOUDFLARE_API_TOKEN']) if (!process.env[n]) stop(`${n} is missing`);
const key = process.env.CLOUDFLARE_API_TOKEN ?? '';
function wrangler(...args: string[]): string { const d = spawnSync('npx', ['--no-install', 'wrangler', ...args], { encoding: 'utf8' }); const out = `${d.stdout}${d.stderr}`.replaceAll(key, '***'); console.log(out); if (d.status) process.exit(d.status); return out; }
async function door() { try { const r = await fetch(process.env.APP_ADDRESS ?? '', { redirect: 'manual' }); if (r.status === 200) return 'open'; const to = r.headers.get('location'); return r.status === 302 && to && new URL(to).hostname.endsWith('.cloudflareaccess.com') ? 'sign-in' : 'other'; } catch { return 'other'; } }
const send = (...a: string[]) => { const v = /Current Version ID: (\S+)/.exec(wrangler('deploy', ...a)); console.log(`version ${v?.[1]}`); };
if (word === 'back') wrangler('rollback', '--yes');
else if (word === 'first') { if (await door() === 'sign-in') stop('The sign-in is there already. Nothing was sent.'); const f = mkdtempSync(join(tmpdir(), 'first-')); writeFileSync(join(f, 'index.html'), '<!doctype html><title>my-training</title><h1>my-training</h1>'); send('--assets', f); }
else { const c = spawnSync('node', ['scripts/check-all.ts'], { encoding: 'utf8' }); console.log(c.stdout.trim()); if (c.status) process.exit(1); const d = await door(); if (d === 'open') stop('The address is open to everyone. Set up the sign-in first.'); if (d !== 'sign-in') stop('The address does not answer with the sign-in.'); send(); }
