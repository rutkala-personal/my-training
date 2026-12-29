// CORE-039: client/public/_headers in the form of Cloudflare: a line with the address pattern `/*`, below it, set in by two spaces, one line for
// each header, `Name: value`. Content-Security-Policy: default-src 'self'; script-src, style-src, frame-src and connect-src 'self' and
// https://accounts.google.com; style-src also 'unsafe-inline', because React writes style attributes; img-src and media-src 'self' data: blob:;
// frame-ancestors, object-src and base-uri 'none'. Also X-Content-Type-Options: nosniff and Referrer-Policy: no-referrer.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { expect, test } from '../../shared/check.mjs';

export const PROVES = ['client/public/_headers', 'client/index.html'];
const file = (path) => readFile(new URL(`../../../${path}`, import.meta.url));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
let host, home;

/** The headers for every file, as Cloudflare reads them. */
async function headers() {
  const [first, ...lines] = (await file('client/public/_headers')).toString().split('\n').filter((l) => l.trim() && !l.startsWith('#'));
  expect(first).toBe('/*');
  return Object.fromEntries(lines.map((l) => [l.slice(0, l.indexOf(':')).trim(), l.slice(l.indexOf(':') + 1).trim()]));
}

test.beforeAll(async () => {
  const set = await headers().catch(() => ({}));
  host = createServer(async (req, res) => {
    const path = req.url === '/' ? '/index.html' : req.url.split('?')[0];
    try {
      const body = await file(`dist${path}`);
      res.writeHead(200, { ...set, 'content-type': TYPES[extname(path)] ?? 'application/octet-stream' }).end(body);
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise((done) => host.listen(0, '127.0.0.1', done));
  home = `http://127.0.0.1:${host.address().port}/`;
});
test.afterAll(() => host.close());

test('S-CORE-039-1 fetch("https://example.com"): refused by the policy; no request leaves', async ({ page }) => {
  const left = [];
  await page.route('https://example.com/**', (route) => { left.push(route.request().url()); return route.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*' }, body: 'in' }); });
  await page.goto(home);
  const answer = await page.evaluate(() => new Promise((done) => {
    document.addEventListener('securitypolicyviolation', (e) => done(`${e.effectiveDirective} stops ${e.blockedURI}`));
    fetch('https://example.com').then(() => done('it left'), () => setTimeout(() => done('failed for another reason'), 500));
  }));
  expect(answer).toMatch(/^connect-src stops https:\/\/example\.com/);
  expect(left).toEqual([]);
});

test('S-CORE-039-1 the policy word by word', async () => {
  const set = await headers();
  const policy = Object.fromEntries(set['Content-Security-Policy'].split(';').map((p) => p.trim()).filter(Boolean).map((p) => [p.split(' ')[0], p.split(' ').slice(1).sort().join(' ')]));
  const google = "'self' https://accounts.google.com";
  expect(policy).toEqual({ 'default-src': "'self'", 'script-src': google, 'style-src': `'self' 'unsafe-inline' https://accounts.google.com`, 'frame-src': google, 'connect-src': google, 'img-src': "'self' blob: data:", 'media-src': "'self' blob: data:", 'frame-ancestors': "'none'", 'object-src': "'none'", 'base-uri': "'none'" });
  expect([set['X-Content-Type-Options'], set['Referrer-Policy']]).toEqual(['nosniff', 'no-referrer']);
});

test('S-CORE-039-2 log three sets, export: 0 requests to other addresses', async ({ page }) => {
  const other = [], faults = [];
  page.on('request', (r) => { if (!r.url().startsWith(home) && !/^(blob|data):/.test(r.url())) other.push(r.url()); });
  page.on('console', (m) => { if (m.type() === 'error') faults.push(m.text()); });
  await page.addInitScript(() => {
    const at = '2026-12-01T10:00:00.000Z', made = { createdAt: at, updatedAt: at };
    const item = (n) => ({ id: `i${n}`, planId: 'p', name: `Exercise ${n}`, order: n, sets: 3, reps: 8, weightKg: 20, timeSec: null, restSec: 60, ...made });
    localStorage.setItem('my-training:data:v1', JSON.stringify({ version: 1, user: { id: 'u', displayName: null, email: null, ...made }, plans: [{ id: 'p', name: 'Plan', ...made }], items: [item(0), item(1), item(2)],
      sessions: [{ id: 's', planId: 'p', status: 'in-progress', plannedFor: null, startedAt: at, finishedAt: null, ...made }], logs: [], notes: [] }));
  });
  await page.goto(home);
  await page.getByRole('button', { name: 'Continue session' }).click();
  for (const n of [0, 1, 2]) {
    await page.getByRole('button', { name: `Go to exercise ${n + 1}`, exact: false }).click();
    await page.getByRole('button', { name: `Done, log Exercise ${n}` }).click();
  }
  await expect(page.getByLabel('3 of 3 exercises logged')).toBeVisible();
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  const saved = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export plans and history to a file' }).click();
  expect(JSON.parse(await readFile(await (await saved).path())).data.logs.length).toBe(3);
  expect(other).toEqual([]);
  expect(faults).toEqual([]);
  expect((await headers())['Content-Security-Policy']).toBeTruthy();
});
