// CORE-033: states in two languages. ErrorState's actionLabel may be left out: "Try again", "Spróbuj ponownie". ScreenErrorBoundary: "Something went wrong" is "Coś poszło nie tak",
// "Reload app" is "Wczytaj aplikację ponownie"; its long text has a Polish form too. PartBoundary({ name, children }): the message
// "This part cannot be shown. Your training is not affected." is "Nie można pokazać tej części. Twój trening jest bezpieczny."; it stands in a role="alert" with the name of the part as
// aria-label. Trying again draws the part anew. Outside LanguageProvider everything is English, as the screens of v1 need it.
import { expect, test } from '../../shared/check.mjs';
import { showPart } from '../../shared/part.mjs';

export const PROVES = ['client/src/core/states.tsx'];
const IMPORTS = { 'StoreProvider, useStore': '/src/core/db/store.tsx', 'LanguageProvider, useLanguage': '/src/i18n/language.tsx', 'ErrorState, PartBoundary, ScreenErrorBoundary': '/src/core/states.tsx' };
const BREAKS = `h(function BodyMap() { if (!window.repaired) throw new Error('broken'); return h('b', null, 'The body'); })`;
async function show(page, draw, language) {
  await showPart(page, IMPORTS, `h(StoreProvider, null, h(LanguageProvider, null, h(function Set() { window.language = useLanguage(); return h('i', { title: useStore().status }, window.language.language); }), ${draw}))`);
  await expect(page.locator('#part i[title="ready"]')).toBeVisible(); // a choice before that would be replaced by the stored one
  await expect.poll(async () => { await page.evaluate((l) => window.language?.setLanguage(l), language); return page.locator('#part i').textContent(); }).toBe(language);
}

test('S-CORE-033-1 PartBoundary around a component that throws, beside the text "Set 1": "This part cannot be shown" and "Set 1"', async ({ page }) => {
  await show(page, `h('div', null, h(PartBoundary, { name: 'Body map' }, ${BREAKS}), h('p', null, 'Set 1'))`, 'en');
  await expect(page.getByText('Set 1', { exact: true })).toBeVisible();
  const alert = page.getByRole('alert', { name: 'Body map' });
  await expect(alert).toContainText('This part cannot be shown. Your training is not affected.');
  await page.evaluate(() => { window.repaired = true; });
  await alert.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByText('The body')).toBeVisible();
  await expect(alert).toHaveCount(0);
});

test('S-CORE-033-2 ErrorState without its own label: "Spróbuj ponownie"', async ({ page }) => {
  await show(page, `h('div', null, h(ErrorState, { title: 'T', body: 'B', onAction: () => { window.again = true; } }), h(PartBoundary, { name: 'Mapa' }, ${BREAKS}))`, 'pl');
  const button = page.getByRole('button', { name: 'Spróbuj ponownie' }).first();
  await button.click();
  expect(await page.evaluate(() => window.again)).toBe(true);
  await expect(page.getByRole('alert', { name: 'Mapa' })).toContainText('Nie można pokazać tej części. Twój trening jest bezpieczny.');
});

test('S-CORE-033-2 the last boundary, in Polish and without a provider', async ({ page }) => {
  await show(page, `h(ScreenErrorBoundary, null, ${BREAKS})`, 'pl');
  await expect(page.getByRole('heading', { name: 'Coś poszło nie tak' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Wczytaj aplikację ponownie' })).toBeVisible();
  await expect(page.getByText('This screen could not be shown')).toHaveCount(0);
  await showPart(page, IMPORTS, `h(ScreenErrorBoundary, null, ${BREAKS})`);
  await expect(page.getByRole('heading', { name: 'Something went wrong' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Reload app' })).toBeVisible();
});
