// Shows a part of the app inside the store, the language and the catalogue, with the colours of the app.
import { serveCatalog } from './catalog.mjs';
import { showPart } from './part.mjs';

const PROVIDERS = { StoreProvider: '/src/core/db/store.tsx', LanguageProvider: '/src/i18n/language.tsx', '* as theme': '/src/theme.css' };
/** Like showPart; `language` is "en" or "pl", `change` goes to serveCatalog. */
export async function showScreen(page, imports, draw, { language = 'en', change } = {}) {
  await page.addInitScript((l) => Object.defineProperty(navigator, 'language', { get: () => l, configurable: true }), language);
  await serveCatalog(page, change);
  await showPart(page, { ...PROVIDERS, CatalogProvider: '/src/core/catalog.tsx', ...imports }, `h(StoreProvider, null, h(LanguageProvider, null, h(CatalogProvider, null, ${draw})))`);
}
