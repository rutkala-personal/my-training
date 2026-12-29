// CONT-008: the credits page. The list comes from content/sources.json by import. Heading of the page: "Sources and licences", "Źródła i licencje". Each source is an <li>: a heading with its name, what is
// taken, the credit line word for word, and two links: its name to `address`, its licence to `licenceAddress`; they open in a new tab with rel "noopener noreferrer". What is taken is translated in the
// file itself; credit lines are not. "We mirrored the drawings of the body to a whole body." in Polish: "Rysunki ciała zostały przez nas odbite do całej sylwetki."
// The button "Back" is "Wstecz" in Polish.
import { readFileSync } from 'node:fs';
import { expect, test } from '../../shared/check.mjs';
import { showScreen } from '../../shared/screen.mjs';

export const PROVES = ['client/src/credits/CreditsScreen.tsx'];
const sources = () => JSON.parse(readFileSync(new URL('../../../content/sources.json', import.meta.url), 'utf8'));
const show = (page, options) => showScreen(page, { CreditsScreen: '/src/credits/CreditsScreen.tsx' }, `h(CreditsScreen, { onBack: () => { window.back = true; } })`, options);

test('S-CONT-008-1 open credits: "Exercise clips © Peak Health, CC BY 4.0"', async ({ page }) => {
  await show(page);
  await expect(page.getByText('Exercise clips © Peak Health, CC BY 4.0')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Sources and licences' })).toBeVisible();
  await expect(page.getByRole('listitem')).toHaveCount(sources().length);
  for (const [n, s] of sources().entries()) {
    const row = page.getByRole('listitem').nth(n);
    for (const text of [s.name, s.credit, s.taken]) await expect(row).toContainText(text);
    const links = await row.getByRole('link').evaluateAll((all) => all.map((a) => [a.textContent.trim(), a.getAttribute('href'), a.target, a.rel]));
    expect(links).toEqual([[s.name, s.address, '_blank', 'noopener noreferrer'], [s.licence, s.licenceAddress, '_blank', 'noopener noreferrer']]);
  }
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  expect(await page.evaluate(() => window.back)).toBe(true);
});

test('S-CONT-008-2 open credits: "Muscle map: Humanome (humanome.co), from Z-Anatomy and BodyParts3D, CC BY-SA 4.0"', async ({ page }) => {
  await show(page);
  await expect(page.getByText('Muscle map: Humanome (humanome.co), from Z-Anatomy and BodyParts3D, CC BY-SA 4.0')).toBeVisible();
  await expect(page.getByText('We mirrored the drawings of the body to a whole body.')).toBeVisible();
});

test('S-CONT-008-2 in Polish the credit lines stay', async ({ page }) => {
  await show(page, { language: 'pl' });
  await expect(page.getByRole('heading', { name: 'Źródła i licencje' })).toBeVisible();
  await expect(page.getByText('Rysunki ciała zostały przez nas odbite do całej sylwetki.')).toBeVisible();
  for (const [n, s] of sources().entries()) {
    const row = page.getByRole('listitem').nth(n);
    await expect(row).toContainText(s.credit);
    await expect(row).not.toContainText(s.taken);
  }
  await expect(page.getByRole('button', { name: 'Wstecz', exact: true })).toBeVisible();
});
