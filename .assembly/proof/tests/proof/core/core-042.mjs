// CORE-042: node <repository>/scripts/audit.ts works in the folder it is started in. It runs `npm audit --json` (npm ends with code 1 when it finds something) and takes from each entry of `vulnerabilities` the objects in `via` (a text there only points
// to another entry) whose severity is high or critical, each address once. Part: name of the entry; version: that of its first node in `packages` of package-lock.json; day: published_at of https://api.github.com/advisories/<GHSA number>, the
// last part of the address, by fetch. Lines: "vite 8.4.6: high, 10 days left (known since 2026-12-25, GHSA-...)", "1 day left", "0 days left", after that "3 days late"; without an answer "vite 8.4.6: high, day unknown (GHSA-...)".
// Days are those of UTC. Last line "0 serious faults", code 0, or "1 serious fault", "2 serious faults", code 1. An answer of npm that is no list of faults: "npm audit gave no answer", code 2.
import { spawnSync } from 'node:child_process';
import { chmodSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from '../../shared/check.mjs';

export const PROVES = ['scripts/audit.ts'];
const SCRIPT = fileURLToPath(new URL('../../../scripts/audit.ts', import.meta.url));
const fault = (name, severity, number) => ({ name, severity, via: [{ source: 1, name, title: 'x', url: `https://github.com/advisories/${number}`, severity, range: '*' }], nodes: [`node_modules/${name}`] });
/** Runs the script on 29 December 2026 with a made-up npm and a made-up list of advisories: { number: day }. */
function run(faults, days = {}) {
  const folder = mkdtempSync(join(tmpdir(), 'audit-'));
  try {
    mkdirSync(join(folder, 'bin'));
    const answer = typeof faults === 'string' ? faults : JSON.stringify({ auditReportVersion: 2, vulnerabilities: Object.fromEntries(faults.map((f) => [f.name, f])) });
    writeFileSync(join(folder, 'answer'), answer);
    writeFileSync(join(folder, 'bin/npm'), `#!/bin/sh\n[ "$*" = "audit --json" ] || exit 9\ncat "${join(folder, 'answer')}"\nexit 1\n`);
    chmodSync(join(folder, 'bin/npm'), 0o755);
    writeFileSync(join(folder, 'package-lock.json'), JSON.stringify({ lockfileVersion: 3, packages: { '': {}, 'node_modules/vite': { version: '8.4.6' }, 'node_modules/idb': { version: '8.0.4' } } }));
    writeFileSync(join(folder, 'world.mjs'), `const days = ${JSON.stringify(days)}, Real = Date, now = Real.parse('2026-12-29T07:00:00Z');
globalThis.Date = class extends Real { constructor(...a) { super(...(a.length ? a : [now])); } static now() { return now; } };
globalThis.fetch = async (to) => { const [, n] = /^https:\\/\\/api\\.github\\.com\\/advisories\\/(.+)$/.exec(String(to)) ?? []; if (days[n] === 'down') throw new TypeError('fetch failed'); return days[n] ? Response.json({ ghsa_id: n, published_at: days[n] + 'T15:00:00Z' }) : new Response('{}', { status: 404 }); };\n`);
    const done = spawnSync('node', ['--import', join(folder, 'world.mjs'), SCRIPT], { cwd: folder, encoding: 'utf8', env: { ...process.env, PATH: `${join(folder, 'bin')}:${process.env.PATH}` } });
    return [done.stdout.trim().split('\n'), done.status];
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

test('S-CORE-042-1 vite 8.4.6, high, known since 2026-12-25, today 2026-12-29: "vite 8.4.6: high, 10 days left", code 1', () => {
  expect(run([fault('vite', 'high', 'GHSA-aaaa-bbbb-cccc')], { 'GHSA-aaaa-bbbb-cccc': '2026-12-25' })).toEqual([['vite 8.4.6: high, 10 days left (known since 2026-12-25, GHSA-aaaa-bbbb-cccc)', '1 serious fault'], 1]);
});

test('S-CORE-042-1 more faults, late ones, and a day nobody knows', () => {
  const user = { name: 'other', severity: 'critical', via: ['vite'], nodes: ['node_modules/other'] };
  const [lines, code] = run([fault('vite', 'critical', 'GHSA-1'), user, fault('idb', 'high', 'GHSA-2')], { 'GHSA-1': '2026-12-12' });
  expect(lines).toEqual(['vite 8.4.6: critical, 3 days late (known since 2026-12-12, GHSA-1)', 'idb 8.0.4: high, day unknown (GHSA-2)', '2 serious faults']);
  expect(code).toBe(1);
  const left = (day) => run([fault('vite', 'high', 'GHSA-1')], { 'GHSA-1': day })[0][0].split(/, | \(/)[1];
  expect(['2026-12-16', '2026-12-15', '2026-12-14', 'down'].map(left)).toEqual(['1 day left', '0 days left', '1 day late', 'day unknown']);
});

test('S-CORE-042-2 1 low: "0 serious faults", code 0', () => {
  expect(run([fault('vite', 'low', 'GHSA-1')])).toEqual([['0 serious faults'], 0]);
  expect(run([])).toEqual([['0 serious faults'], 0]);
});

test('S-CORE-042-2 no answer is not a good answer', () => {
  for (const answer of ['', '{"message":"request failed","error":{}}']) expect(run(answer)).toEqual([['npm audit gave no answer'], 2]);
});
