// CORE-031: a text that may exist in one language only. pick({ en, pl }, language) is a plain function; both may be missing, then text is "" and other false.
// TwoLanguageText({ text }) takes { en, pl } and the language of useLanguage. The text in the other language stands in an element with lang; the mark is an element of its own
// that a screen reader does not read (aria-hidden), because lang says it. A text of spaces counts as empty.
import { expect, test } from '../../shared/check.mjs';
import { showPart } from '../../shared/part.mjs';

export const PROVES = ['client/src/i18n/text.tsx'];
async function show(page, text, language) {
  await showPart(page, { 'StoreProvider, useStore': '/src/core/db/store.tsx', 'LanguageProvider, useLanguage': '/src/i18n/language.tsx', TwoLanguageText: '/src/i18n/text.tsx' }, `h(StoreProvider, null, h(LanguageProvider, null,
    h(function Set() { window.language = useLanguage(); return h('i', { title: useStore().status }, window.language.language); }), h('p', null, h(TwoLanguageText, { text: ${JSON.stringify(text)} }))))`);
  await expect(page.locator('#part i[title="ready"]')).toBeVisible(); // a choice before that would be replaced by the stored one
  await expect.poll(async () => { await page.evaluate((l) => window.language.setLanguage(l), language); return page.locator('#part i').textContent(); }).toBe(language);
  return page.locator('#part p');
}

test('S-CORE-031-1 {en: "Zercher squat"}, language pl: "Zercher squat" and the mark "EN", lang="en"', async ({ page }) => {
  const shown = await show(page, { en: 'Zercher squat' }, 'pl');
  await expect(shown.locator('[lang="en"]').filter({ hasText: 'Zercher squat' }).first()).toBeVisible();
  await expect(shown.getByText('EN', { exact: true })).toBeVisible();
  await expect(shown.getByText('EN', { exact: true })).toHaveAttribute('aria-hidden', 'true');
  const other = await show(page, { en: ' ', pl: 'Przysiad' }, 'en');
  await expect(other.locator('[lang="pl"]').filter({ hasText: 'Przysiad' }).first()).toBeVisible();
  await expect(other.getByText('PL', { exact: true })).toBeVisible();
});

test('S-CORE-031-2 {en: "Squat", pl: "Przysiad"}: "Przysiad"', async ({ page }) => {
  const shown = await show(page, { en: 'Squat', pl: 'Przysiad' }, 'pl');
  await expect(shown).toHaveText('Przysiad');
  await expect(shown.locator('[lang]')).toHaveCount(0);
});

test('S-CORE-031-1 pick', async ({ page }) => {
  await showPart(page, { pick: '/src/i18n/text.tsx' }, `h('p', null, JSON.stringify([pick({ en: 'A', pl: 'B' }, 'pl'), pick({ en: 'A' }, 'pl'), pick({ en: '', pl: 'B' }, 'en'), pick({ en: 'A', pl: 'B' }, 'en'), pick({}, 'en')]))`);
  await expect(page.locator('#part p')).toHaveText(JSON.stringify([{ text: 'B', other: false }, { text: 'A', other: true }, { text: 'B', other: true }, { text: 'A', other: false }, { text: '', other: false }]));
});
