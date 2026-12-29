// CORE-040: the settings of the host. The site is served as "assets" of a Worker without a program ("main" is left out).
// Unknown addresses get the start page: not_found_handling "single-page-application". compatibility_date is a day of 2026.
// The comments of the file say why previews are off. Account ids and keys do not stand in it.
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from '../../shared/check.mjs';

export const PROVES = ['wrangler.jsonc'];
const REPO = fileURLToPath(new URL('../../../', import.meta.url));
const FILE = join(REPO, 'wrangler.jsonc');
const settings = () => JSON.parse(readFileSync(FILE, 'utf8').replace(/("(?:[^"\\]|\\.)*")|\/\/.*|\/\*[\s\S]*?\*\//g, '$1').replace(/,(\s*[}\]])/g, '$1'));

test('S-CORE-040-1 npx wrangler deploy --dry-run: exit code 0, no bindings', () => {
  expect(existsSync(FILE), 'wrangler.jsonc').toBe(true);
  const folder = mkdtempSync(join(tmpdir(), 'host-'));
  try {
    copyFileSync(FILE, join(folder, 'wrangler.jsonc'));
    mkdirSync(join(folder, 'dist'));
    writeFileSync(join(folder, 'dist/index.html'), '<title>my-training</title>');
    const done = spawnSync(join(REPO, 'node_modules/.bin/wrangler'), ['deploy', '--dry-run'], { cwd: folder, encoding: 'utf8', env: { ...process.env, WRANGLER_SEND_METRICS: 'false', CI: '1' } });
    expect(done.status, done.stderr).toBe(0);
    expect(done.stdout).toMatch(/no bindings/i);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});

test('S-CORE-040-1 the Worker holds only the files of dist', () => {
  const s = settings();
  expect([s.name, s.assets.directory.replace(/^\.\/|\/$/g, ''), s.assets.not_found_handling, s.workers_dev]).toEqual(['my-training', 'dist', 'single-page-application', true]);
  expect(s.compatibility_date).toMatch(/^2026-\d\d-\d\d$/);
  expect(Object.keys(s).filter((k) => !['$schema', 'name', 'compatibility_date', 'assets', 'workers_dev', 'preview_urls'].includes(k))).toEqual([]);
  expect(Object.keys(s.assets).sort()).toEqual(['directory', 'not_found_handling']);
});

test('S-CORE-040-2 preview_urls: false', () => {
  expect(settings().preview_urls).toBe(false);
});
