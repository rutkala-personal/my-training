// TODAY-009: node <repository>/tests/today/speed.ts [name=limit ...] works in the folder it is started in. It builds the app (vite build), serves dist on a free port, opens it in Chromium of @playwright/test (Pixel 7) and brings in a file with 58,240
// set records: ten years, 520 weeks, 4 sessions a week, 7 exercises, 4 sets, the last session yesterday, one plan of these 7 exercises. It may import tests/shared/{host,files,rows,catalog}: serve, v2File, bring, CATALOG. The catalogue has 1,170
// exercises: client/public/catalog when it is there, else made from CATALOG with new ids. Then, with the processor slowed to a quarter (Emulation.setCPUThrottlingRate 4), three times each, the best counts:
// open: from the start of the navigation, the host not answering, until "Today" is visible; search: from the last letter typed in the atlas until the new number of results is on the screen; colours: from the tap on "28 days" on the page of a muscle until
// its line has the new number; save: from the tap on "Done" in a session until its note. Lines "open: 812 ms of 2000 ms", "search: ... of 200 ms", "colours: ... of 200 ms", "save: ... of 500 ms", "used: 41 MB of 60 MB" (navigator.storage.estimate, 1 MB = 1,000,000).
// Above a limit the line ends with ", too slow" or ", too much", code 1; else code 0. A name=limit on the command line takes the place of that limit.
import { spawnSync } from 'node:child_process';
import { expect, test } from '../../shared/check.mjs';
import { copy, removeBuilds } from '../../shared/host.mjs';

export const PROVES = ['tests/today/speed.ts'];
function run(...limits) {
  try {
    const done = spawnSync('node', ['tests/today/speed.ts', ...limits], { cwd: copy(), encoding: 'utf8', timeout: 600_000 });
    const numbers = Object.fromEntries([...done.stdout.matchAll(/^(\w+): (\d+) (ms|MB) of (\d+) \3(, too slow|, too much)?$/gm)].map(([, name, n, , limit, bad]) => [name, { n: Number(n), limit: Number(limit), bad: Boolean(bad) }]));
    return { numbers, code: done.status, out: done.stdout + done.stderr };
  } finally {
    removeBuilds();
  }
}

test('S-TODAY-009-1 node tests/today/speed.ts: open under 2000 ms, search and colours under 200 ms, code 0', () => {
  const { numbers, code, out } = run();
  expect(Object.fromEntries(Object.entries(numbers).map(([name, v]) => [name, v.limit])), out).toEqual({ open: 2000, search: 200, colours: 200, save: 500, used: 60 });
  for (const [name, { n, limit }] of Object.entries(numbers)) {
    expect(n, `${name}: ${out}`).toBeGreaterThan(0);
    expect(n, `${name}: ${out}`).toBeLessThan(limit);
  }
  expect(code).toBe(0);
}, 600_000);

test('S-TODAY-009-1 a time above its limit is named', () => {
  const { numbers, code, out } = run('open=1');
  expect(numbers.open, out).toMatchObject({ limit: 1, bad: true });
  expect([numbers.search.bad, code]).toEqual([false, 1]);
}, 600_000);

test('S-TODAY-009-2 58,240 sets: used less than 60 MB', () => {
  const { numbers, code, out } = run('used=1');
  expect(numbers.used, out).toMatchObject({ limit: 1, bad: true });
  expect(numbers.used.n, 'the sets are really in: at least 100 bytes for each').toBeGreaterThan(5);
  expect(numbers.used.n).toBeLessThan(60);
  expect(code).toBe(1);
}, 600_000);
