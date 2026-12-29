// CORE-030: the language. All names stand in the agreed names of the file. Until the data is ready, the language of the phone counts, as with settings.language null.
import { expect, test } from '../../shared/check.mjs';
import { DEV, showPart } from '../../shared/part.mjs';

export const PROVES = ['client/src/i18n/language.tsx'];
const start = (page) => showPart(page, { StoreProvider: '/src/core/db/store.tsx', useStore: '/src/core/db/store.tsx', 'LanguageProvider, useLanguage, useWords': '/src/i18n/language.tsx' }, `h(StoreProvider, null, h(LanguageProvider, null, h(function Probe() {
  const l = useLanguage();
  const words = useWords({ en: { today: 'Today' }, pl: { today: 'Dziś' } });
  window.language = l;
  return h('p', { title: useStore().status }, words.today);
})))`);
const shows = async (page, word, lang) => {
  await expect(page.locator('#part p[title="ready"]')).toHaveText(word);
  await expect(page.locator('html')).toHaveAttribute('lang', lang);
};
const choose = (page, l) => page.evaluate((x) => window.language.setLanguage(x), l);

test('S-CORE-030-1 setLanguage("pl"): "Dziś" stands where "Today" stood; html lang is "pl"', async ({ page }) => {
  await start(page);
  await shows(page, 'Today', 'en');
  await page.evaluate(() => { window.same = true; });
  await choose(page, 'pl');
  await shows(page, 'Dziś', 'pl');
  expect(await page.evaluate(() => [window.same, window.language.language]), 'without loading again').toEqual([true, 'pl']);
});

test('S-CORE-030-2 new start: language is "pl"', async ({ page }) => {
  await start(page);
  await shows(page, 'Today', 'en');
  await choose(page, 'pl');
  await start(page);
  await shows(page, 'Dziś', 'pl');
  await choose(page, 'en');
  await start(page);
  await shows(page, 'Today', 'en');
});

test('S-CORE-030-2 nothing chosen: the language of the phone', async ({ browser }) => {
  for (const [locale, word, lang] of [['pl-PL', 'Dziś', 'pl'], ['de-DE', 'Today', 'en']]) {
    const context = await browser.newContext({ locale });
    const page = await context.newPage();
    await start(page);
    await shows(page, word, lang);
    if (lang === 'pl') {
      await choose(page, 'en');
      await start(page);
      await shows(page, 'Today', 'en');
    }
    await context.close();
  }
});

test('S-CORE-030-1 outside the provider it is English', async ({ page }) => {
  await showPart(page, { 'useLanguage, useWords': '/src/i18n/language.tsx' }, `h(function Probe() { return h('p', null, useLanguage().language, ' ', useWords({ en: 'Today', pl: 'Dziś' })); })`);
  await expect(page.locator('#part p')).toHaveText('en Today');
  expect(page.url()).toContain(DEV);
});
