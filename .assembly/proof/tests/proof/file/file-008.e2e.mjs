// FILE-008: askToKeep() is a promise of true or false from navigator.storage.persist(); when the phone already keeps the data (persisted()), it does not ask; without navigator.storage or with an error it is false.
// spaceLeft() is a promise of { usedMB, quotaMB, low } from navigator.storage.estimate() (1 MB = 1,000,000), or null when the phone does not say. KeepNote has no props. It stands inside the store, asks once in its life and only when the store
// is ready and has a session. Then it shows "The phone keeps your data" or "The phone did not promise to keep your data. Export it regularly.", and when low "Little space left on the phone". Without a session it draws nothing.
// Polish: "Telefon zachowa Twoje dane", "Telefon nie obiecał, że zachowa dane. Eksportuj je regularnie.", "Mało miejsca na telefonie".
import { expect, test } from '../../shared/check.mjs';
import { session } from '../../shared/rows.mjs';
import { showRoute } from '../../shared/screen.mjs';

export const PROVES = ['client/src/files/keep.ts', 'client/src/files/KeepNote.tsx'];
const rows = { put: { sessions: [session('s1', '2026-12-28')] } };
/** `phone`: { persisted, persist, usage }; the quota is 1000 MB. */
async function show(page, phone, options) {
  await page.addInitScript(({ persisted = false, persist, usage = 1e6 }) => {
    window.asked = 0;
    Object.defineProperty(navigator, 'storage', { value: { persisted: async () => persisted, persist: async () => { window.asked += 1; return persist; }, estimate: async () => ({ usage, quota: 1e9 }) } });
  }, phone);
  await showRoute(page, 'KeepNote', '/src/files/KeepNote.tsx', { route: { screen: 'today' }, rows, ...options });
}
const text = (page, words) => page.getByText(words, { exact: true });
const REFUSED = 'The phone did not promise to keep your data. Export it regularly.';

test('S-FILE-008-1 persist() gives false: "The phone did not promise to keep your data. Export it regularly."', async ({ page }) => {
  await show(page, { persist: false });
  await expect(text(page, REFUSED)).toBeVisible();
  await expect(text(page, 'Little space left on the phone')).toHaveCount(0);
  await page.evaluate((row) => window.store.apply({ put: { sessions: [row] } }), session('s2', '2026-12-29'));
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => window.asked)).toBe(1);
});

test('S-FILE-008-1 a phone that keeps the data, and one without a session', async ({ page }) => {
  await show(page, { persisted: true }, { rows: undefined });
  await page.waitForTimeout(300);
  await expect(page.locator('[data-status] > *')).toHaveCount(0);
  await page.evaluate((row) => window.store.apply({ put: { sessions: [row] } }), session('s1', '2026-12-28'));
  await expect(text(page, 'The phone keeps your data')).toBeVisible();
  expect(await page.evaluate(() => window.asked), 'it is kept already').toBe(0);
});

test('S-FILE-008-2 used 850 MB of 1000 MB: "Little space left on the phone"', async ({ page }) => {
  await show(page, { persist: true, usage: 850e6 });
  await expect(text(page, 'Little space left on the phone')).toBeVisible();
  await expect(text(page, 'The phone keeps your data')).toBeVisible();
  const ask = () => page.evaluate(async () => { const { askToKeep, spaceLeft } = await import('/src/files/keep.ts'); return [await askToKeep(), await spaceLeft()]; });
  expect(await ask()).toEqual([true, { usedMB: 850, quotaMB: 1000, low: true }]);
  await page.evaluate(() => { navigator.storage.estimate = async () => ({ usage: 800e6, quota: 1e9 }); navigator.storage.persist = () => Promise.reject(new Error('no')); });
  expect(await ask()).toEqual([false, { usedMB: 800, quotaMB: 1000, low: false }]);
  await page.evaluate(() => { navigator.storage.estimate = () => Promise.reject(new Error('no')); });
  expect((await ask())[1]).toBe(null);
});

test('S-FILE-008-2 in Polish', async ({ page }) => {
  await show(page, { persist: false, usage: 900e6 }, { language: 'pl' });
  await expect(text(page, 'Telefon nie obiecał, że zachowa dane. Eksportuj je regularnie.')).toBeVisible();
  await expect(text(page, 'Mało miejsca na telefonie')).toBeVisible();
});
