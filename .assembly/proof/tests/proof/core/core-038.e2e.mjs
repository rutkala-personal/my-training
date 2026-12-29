// CORE-038: the sign-in in front of the app has run out. At the start, and each time the app comes back into view, offline.ts asks for "/sw.js" with fetch, redirect "manual" and cache "no-store". An answer that is sent on (type "opaqueredirect") or is
// a page (content-type text/html) means signInNeeded true; a script means false; no answer at all changes nothing. useOffline() follows it. SignInNote() takes nothing and draws only while signInNeeded is true: "Sign in to get updates" with the link
// "Sign in" to "/?signin" ("Zaloguj się, aby dostać aktualizacje", "Zaloguj się"), which the offline store leaves to the host. The stored version keeps running, and nothing of the answer is stored.
// The check builds the product with a page of its own in place of the app: SignInNote below the heading "Today".
import { expect, test } from '../../shared/check.mjs';
import { build, removeBuilds, serve, visit } from '../../shared/host.mjs';

export const PROVES = ['client/src/core/offline.ts', 'client/src/ui/SignInNote.tsx'];
test.describe.configure({ mode: 'default' }); // one build for all
let dist, host;
const MAIN = `import { createRoot } from "react-dom/client";
import { StoreProvider } from "./core/db/store";
import { LanguageProvider } from "./i18n/language";
import { startOffline } from "./core/offline";
import { SignInNote } from "./ui/SignInNote";
startOffline();
createRoot(document.querySelector("[data-generated-space-root]") as HTMLElement).render(<StoreProvider><LanguageProvider><h1>Today</h1><div id="note"><SignInNote /></div></LanguageProvider></StoreProvider>);
`;
test.beforeAll(() => { test.setTimeout(120_000); dist = build({ 'client/src/main.tsx': () => MAIN }); });
test.afterAll(removeBuilds);
test.beforeEach(async () => { host = await serve(dist); });
test.afterEach(() => host.close());
const today = (page) => expect(page.getByRole('heading', { name: 'Today' })).toBeVisible();
const note = (page) => page.getByText('Sign in to get updates');

test('S-CORE-038-1 every request is sent on to another address: "Today" and "Sign in to get updates"', async ({ page }) => {
  await visit(page, host);
  await today(page);
  await expect(note(page)).toHaveCount(0);
  host.mode = 'sign-in';
  await page.goto(host.url);
  await today(page);
  await expect(note(page)).toBeVisible();
  const texts = await page.evaluate(async () => { const out = []; for (const c of await caches.keys()) for (const r of await (await caches.open(c)).matchAll()) out.push(await r.text()); return out; });
  expect(texts.length).toBeGreaterThan(0);
  expect(texts.filter((t) => t.includes('Sign in here'))).toEqual([]);
  await page.getByRole('link', { name: 'Sign in', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Sign in here' }), 'the link goes to the host').toBeVisible();
  host.mode = 'on';
  await page.goto(`${host.url}/?signin`);
  await today(page);
  await page.waitForTimeout(300);
  await expect(note(page)).toHaveCount(0);
});

test('S-CORE-038-1 it is noticed while the app is open, and in Polish', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'language', { get: () => 'pl' }));
  await visit(page, host);
  host.mode = 'sign-in';
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await expect(page.getByText('Zaloguj się, aby dostać aktualizacje')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Zaloguj się', exact: true })).toHaveAttribute('href', /\/\?signin$/);
  host.mode = 'on';
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await expect(page.getByText('Zaloguj się, aby dostać aktualizacje')).toHaveCount(0);
});

test('S-CORE-038-2 network off: "Sign in to get updates" is not on the page', async ({ page }) => {
  await visit(page, host);
  host.mode = 'off';
  await page.goto(host.url);
  await today(page);
  await page.waitForTimeout(500);
  await expect(page.locator('#note > *')).toHaveCount(0);
});
