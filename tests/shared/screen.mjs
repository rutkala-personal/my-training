// Shows a part of the app inside the store, the language and the catalogue, with the colours of the app.
import { existsSync } from 'node:fs';
import { CLIP, serveCatalog, STILL } from './catalog.mjs';
import { expect } from './check.mjs';
import { DEV, showPart } from './part.mjs';

const PROVIDERS = { 'StoreProvider, useStore': '/src/core/db/store.tsx', LanguageProvider: '/src/i18n/language.tsx', '* as theme': '/src/theme.css' };
/** Like showPart; `language` is "en" or "pl", `change` goes to serveCatalog. */
export async function showScreen(page, imports, draw, { language = 'en', change } = {}) {
  await page.addInitScript((l) => Object.defineProperty(navigator, 'language', { get: () => l, configurable: true }), language);
  await serveCatalog(page, change);
  await showPart(page, { ...PROVIDERS, CatalogProvider: '/src/core/catalog.tsx', ...imports }, `h(StoreProvider, null, h(LanguageProvider, null, h(CatalogProvider, null, ${draw})))`);
}

/**
 * Shows the screen `name` of the file `from` at `route`, on 29 December 2026 at noon, after `rows` ({ put, remove } of the store) and `settings` were saved.
 * It is there while the route has the screen `route.screen`; any other route shows an empty page. `props` is the text of its props.
 * `early`: it is drawn from the first moment on, while the data is still being read; then nothing is saved before.
 */
export async function showRoute(page, name, from, { route, rows, settings, props = '{}', early = false, ...options }) {
  await page.clock.setFixedTime(new Date('2026-12-29T12:00:00'));
  await showScreen(page, { 'RouteProvider, useRoute': '/src/core/route.tsx', [name]: from }, `h(RouteProvider, null, h(function Frame() {
    window.nav = useRoute();
    window.store = useStore();
    if (!window.show) {
      window.show = { on: ${early} };
      if (${early}) queueMicrotask(() => window.nav.open(${JSON.stringify(route)}));
    }
    return h('div', { 'data-status': window.store.status + (window.store.allLoaded ? ' all' : '') }, window.show.on && window.nav.route.screen === ${JSON.stringify(route.screen)} ? h(${name}, ${props}) : null);
  }))`, options);
  await expect(page.locator('[data-status="ready all"]')).toHaveCount(1);
  if (early) return;
  await page.evaluate(async ([change, more, to]) => {
    const meta = more ? [{ key: 'settings', value: { ...window.store.data.settings, ...more } }] : [];
    if (change || more) await window.store.apply({ ...change, put: { ...change?.put, ...(more && { meta }) } });
    window.show.on = true;
    window.nav.open(to);
  }, [rows, settings, route]);
}
/** The route that is open now. */
export const routeOf = (page) => page.evaluate(() => window.nav.route);
/** Rows of one list as the phone has stored them. */
export const stored = (page, store) => page.evaluate((s) => window.store.db.getAll(s), store);
export const settingsOf = (page) => page.evaluate(async () => (await window.store.db.get('meta', 'settings')).value);

/** Shows a screen of the first app, which gets its data as props, inside those of store, language, catalogue and route that exist already. */
export async function showOldScreen(page, imports, draw) {
  const around = [['StoreProvider', 'core/db/store.tsx'], ['LanguageProvider', 'i18n/language.tsx'], ['CatalogProvider', 'core/catalog.tsx'], ['RouteProvider', 'core/route.tsx']].filter(([, path]) => existsSync(new URL(`../../client/src/${path}`, import.meta.url)));
  await serveCatalog(page);
  await showPart(page, { ...Object.fromEntries(around.map(([name, path]) => [name, `/src/${path}`])), ...imports }, around.reduceRight((inside, [name]) => `h(${name}, null, ${inside})`, draw));
}

/**
 * Opens the whole app on the development server on 29 December 2026 at noon, as a phone would that has `rows` and `settings` stored. Without `rows` it is a phone where the app was never opened.
 */
export async function showApp(page, { rows, settings, language = 'en', change } = {}) {
  await page.clock.setFixedTime(new Date('2026-12-29T12:00:00'));
  await page.addInitScript((l) => Object.defineProperty(navigator, 'language', { get: () => l, configurable: true }), language);
  await serveCatalog(page, change);
  await page.route(`${DEV}/clips/*`, (route) => (route.request().url().endsWith('.mp4') ? route.fulfill({ contentType: 'video/mp4', body: CLIP }) : route.fulfill({ contentType: 'image/webp', body: STILL })));
  if (rows) {
    await showPart(page, {}, `h('p', null, 'empty')`);
    await expect(page.locator('#part p')).toHaveText('empty');
    await page.evaluate(async ([put, more]) => {
      const { openDatabase } = await import('/src/core/db/open.ts');
      const { write } = await import('/src/core/db/write.ts');
      const { emptyAppData } = await import('/src/core/db/model.ts');
      const { version, minReader, user, settings } = emptyAppData('2026-12-01T10:00:00.000Z');
      const db = await openDatabase();
      await write(db, { put: { ...put, meta: [{ key: 'version', value: { version, minReader } }, { key: 'user', value: user }, { key: 'settings', value: { ...settings, startedAt: '2026-12-01T10:00:00.000Z', ...more } }] } });
      db.close();
    }, [rows, settings]);
  }
  await page.goto(`${DEV}/`);
}
/** Rows of one list as the phone has stored them; it needs nothing of the page but its address. */
export const inPhone = (page, store) => page.evaluate(async (s) => {
  const db = await (await import('/src/core/db/open.ts')).openDatabase();
  try { return await db.getAll(s); } finally { db.close(); }
}, store);
