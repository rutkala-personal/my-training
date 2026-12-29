// CORE-032: LanguageSwitch() takes nothing. The two buttons stand in a group with the name "Language", in Polish "Język". Their own words are the same in both languages.
import { expect, test } from '../../shared/check.mjs';
import { showPart } from '../../shared/part.mjs';

export const PROVES = ['client/src/i18n/LanguageSwitch.tsx'];
test('S-CORE-032-1 tap "Polski": aria-pressed true on "Polski", false on "English"', async ({ page }) => {
  await showPart(page, { 'StoreProvider, useStore': '/src/core/db/store.tsx', LanguageProvider: '/src/i18n/language.tsx', LanguageSwitch: '/src/i18n/LanguageSwitch.tsx', '* as theme': '/src/theme.css' },
    `h(StoreProvider, null, h(LanguageProvider, null, h(function Status() { return h('p', null, useStore().status); }), h(LanguageSwitch)))`);
  await expect(page.locator('#part p')).toHaveText('ready');
  const pressed = async (polish, english) => {
    await expect(page.getByRole('button', { name: 'Polski', exact: true })).toHaveAttribute('aria-pressed', String(polish));
    await expect(page.getByRole('button', { name: 'English', exact: true })).toHaveAttribute('aria-pressed', String(english));
  };
  await pressed(false, true);
  await expect(page.getByRole('group', { name: 'Language', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Polski' }).click();
  await pressed(true, false);
  await expect(page.getByRole('group', { name: 'Język', exact: true })).toBeVisible();
  await expect(page.getByRole('button')).toHaveCount(2);
  for (const button of await page.getByRole('button').all()) {
    const { width, height } = await button.boundingBox();
    expect(Math.min(width, height)).toBeGreaterThanOrEqual(44);
  }
  await page.getByRole('button', { name: 'English' }).click();
  await pressed(false, true);
});
