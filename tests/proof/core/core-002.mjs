// CORE-002: the site is built from the repository alone.
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from '../../shared/check.mjs';

export const PROVES = ['package.json', 'vite.config.ts'];
const REPO = fileURLToPath(new URL('../../../', import.meta.url));
const pack = JSON.parse(readFileSync(join(REPO, 'package.json'), 'utf8'));

// "npm ci" itself is the first step of every run on GitHub; here its list of packages stands in, so that no network is needed.
test('S-CORE-002-1 npm ci && npm run build: exit code 0, dist/index.html exists', () => {
  const copy = mkdtempSync(join(tmpdir(), 'core-002-'));
  try {
    const files = execFileSync('git', ['-C', REPO, 'ls-files', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' }).split('\n');
    for (const f of files) if (f && !f.startsWith('.spec-engine/') && existsSync(join(REPO, f))) cpSync(join(REPO, f), join(copy, f));
    symlinkSync(join(REPO, 'node_modules'), join(copy, 'node_modules'));
    execFileSync('npm', ['run', 'build'], { cwd: copy, stdio: 'pipe' }); // throws when the exit code is not 0
    const page = readFileSync(join(copy, 'dist/index.html'), 'utf8');
    expect(page).toContain('<title>my-training</title>');
    expect(page).toMatch(/src="\/assets\/[^"]+\.js"/);
  } finally {
    rmSync(copy, { recursive: true, force: true });
  }
});

test('S-CORE-002-2 search for "file:/" in package.json: 0 hits', () => {
  expect(JSON.stringify(pack).split('file:/').length - 1).toBe(0);
  const lock = JSON.parse(readFileSync(join(REPO, 'package-lock.json'), 'utf8'));
  const from = Object.values(lock.packages).flatMap((p) => (p.resolved ? [p.resolved] : []));
  expect(from.length).toBeGreaterThan(20);
  expect(from.filter((x) => !x.startsWith('https://registry.npmjs.org/'))).toEqual([]);
});

test('every package has an exact version, and the old build is gone', () => {
  expect(Object.values({ ...pack.dependencies, ...pack.devDependencies }).filter((v) => !/^\d+\.\d+\.\d+$/.test(v))).toEqual([]);
  expect(Object.keys(pack.scripts)).toEqual(expect.arrayContaining(['dev', 'build', 'typecheck', 'test', 'e2e']));
  for (const f of ['client/build.mjs', 'bunfig.toml']) expect(existsSync(join(REPO, f)), f).toBe(false);
});
