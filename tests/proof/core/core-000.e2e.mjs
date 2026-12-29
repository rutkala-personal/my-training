// CORE-000: the trial page opens without a connection and after the sign-in has ended.
// The host is a small server of this check; "signedIn = false" sends every request on to another address, as the sign-in does.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { expect, test } from '../../shared/check.mjs';

export const PROVES = ['tests/shared/offline-trial/index.html', 'tests/shared/offline-trial/sw.js'];
const FILES = { '/': ['index.html', 'text/html'], '/sw.js': ['sw.js', 'text/javascript'] };
const listen = (server) => new Promise((done) => server.listen(0, '127.0.0.1', () => done(server.address().port)));

let host, login, address, signedIn, down;
test.beforeEach(async () => {
  signedIn = true;
  down = false;
  login = createServer((_, res) => res.writeHead(200, { 'Content-Type': 'text/html' }).end('<h1>sign-in page</h1>'));
  const loginPort = await listen(login);
  host = createServer(async (req, res) => {
    if (down) return req.socket.destroy();
    const path = new URL(req.url, 'http://x').pathname;
    if (!signedIn) return res.writeHead(302, { Location: `http://127.0.0.1:${loginPort}/` }).end();
    const file = FILES[path];
    if (!file) return res.writeHead(404).end();
    const text = await readFile(new URL(`../../shared/offline-trial/${file[0]}`, import.meta.url), 'utf8');
    res.writeHead(200, { 'Content-Type': file[1] }).end(text);
  });
  address = `http://127.0.0.1:${await listen(host)}/`;
});
test.afterEach(() => { for (const s of [host, login]) { s.closeAllConnections(); s.close(); } });

const openOnce = async (page) => {
  await page.goto(address);
  await expect(page.locator('#from')).toHaveText('from the host');
  await expect(page.locator('#ready')).toHaveText('yes');
  await expect(page.locator('#host')).toHaveText('answers');
};
const stored = async (page) => {
  await expect(page.locator('#version')).toHaveText('version 1');
  await expect(page.locator('#from')).toHaveText('stored');
};

test('S-CORE-000-1 network off: "version 1" and "stored"', async ({ page, context }) => {
  await openOnce(page);
  down = true; // the browser's own switch lets a request through now and then while it changes over
  const before = await page.locator('#last').textContent();
  await context.setOffline(true);
  await page.goto(address);
  await stored(page);
  await expect(page.locator('#host')).toHaveText('no connection');
  await expect(page.locator('#last')).toHaveText(before);
});

test('S-CORE-000-2 the host sends every request on to another address: "version 1", "stored" and "Sign in to get updates"', async ({ page }) => {
  await openOnce(page);
  signedIn = false;
  for (let i = 0; i < 3; i++) { // the sign-in page must not get into the store, however often it opens
    await page.goto(address);
    await stored(page);
    await expect(page.locator('#host')).toHaveText('Sign in to get updates');
  }
  await page.locator('#signin').click(); // the way to the sign-in is not blocked by the stored page
  await expect(page.locator('h1')).toHaveText('sign-in page');
  signedIn = true;
  await page.goto(`${address}?signin`);
  await expect(page.locator('#from')).toHaveText('from the host');
  await page.goto(address);
  await stored(page);
  await expect(page.locator('#host')).toHaveText('answers');
});

test('a first visit without a sign-in stores nothing', async ({ page }) => {
  signedIn = false;
  await page.goto(address);
  await expect(page.locator('h1')).toHaveText('sign-in page');
  signedIn = true;
  await openOnce(page);
});
