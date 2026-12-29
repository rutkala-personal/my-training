// CORE-005: every browser check runs once for each phone.
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { expect, test } from '../../shared/check.mjs';

export const PROVES = ['playwright.config.ts'];
const REPO = fileURLToPath(new URL('../../../', import.meta.url));
// Lists the runs without a browser, so this check needs none. That they pass is shown by "npm run e2e" itself.
const list = (...more) => JSON.parse(execFileSync('npx', ['playwright', 'test', '--list', '--reporter=json', ...more], { cwd: REPO, encoding: 'utf8', env: { ...process.env, VITEST: '' } }));

test('S-CORE-005-1 npm run e2e with one test: 2 runs, android and iphone', () => {
  const { suites, errors } = list('core-003', '-g', 'S-CORE-003-1');
  expect(errors).toEqual([]);
  const specs = (s) => [...(s.specs ?? []), ...(s.suites ?? []).flatMap(specs)];
  expect(suites.flatMap(specs).flatMap((s) => s.tests.map((t) => t.projectName)).sort()).toEqual(['android', 'iphone']);
});

test('the phones, the two servers and no traces', async () => {
  const { default: config } = await import('../../../playwright.config.ts');
  const [android, iphone] = config.projects;
  expect([android.use.defaultBrowserType, android.use.viewport.width, android.use.isMobile]).toEqual(['chromium', 412, true]);
  expect([iphone.use.defaultBrowserType, iphone.use.viewport.width, iphone.use.isMobile]).toEqual(['webkit', 390, true]);
  expect(config.webServer.map((s) => s.command.includes('preview'))).toEqual([true, false]);
  expect(config.use.trace).toBe('off');
});
