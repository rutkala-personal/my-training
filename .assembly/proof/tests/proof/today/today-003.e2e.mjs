// TODAY-003: tabs in the nav "Main" ("Główne"): "Today", "Plan", "Atlas", "History" ("Dziś", "Plan", "Atlas", "Historia"); each opens { screen }, aria-current "page" is on the tab of the present route. The button "Guide" ("Przewodnik"), which opens
// { screen: "guide", from }, and LanguageSwitch stand at the top of the four main screens and of a running session, not on others. A running session that was opened stays drawn while another screen covers it, hidden (attribute hidden), and so
// does the plan screen once it was opened: what was typed is there when it is shown again, a session after "Continue session" or after back(). A tab closes the session as today; back() after "Show" goes to the session.
// In Polish, Today, Plan, History and a session have the line "Ten ekran jest na razie tylko po angielsku." on top. GuideOverlay is not imported any more; GoogleProfile comes from client/src/account/auth.ts. After the end of a session
// History opens, after an interruption Today, with today's notices; the app draws Screens around the screens of the first app.
import { expect, test } from '../../shared/check.mjs';
import { planItem, session, sessionPlan } from '../../shared/rows.mjs';
import { showApp } from '../../shared/screen.mjs';

export const PROVES = ['client/src/App.tsx'];
const rows = { sessionPlans: [sessionPlan('plan-a', 'Lower')], planItems: [planItem('i1', 'Squat', 'barbell-squat')], sessions: [session('s1', '2026-12-29', { status: 'in-progress', finishedAt: null })] };
const button = (page, name) => page.getByRole('button', { name, exact: true });
const nav = (page, name = 'Main') => page.getByRole('navigation', { name, exact: true });
const tab = (page, name) => nav(page).getByRole('button', { name, exact: true });
const ENGLISH = 'Ten ekran jest na razie tylko po angielsku.';

test('S-TODAY-003-1 tap "Atlas": the search field; aria-current page on "Atlas"', async ({ page }) => {
  await showApp(page, { rows });
  await expect(nav(page).getByRole('button')).toHaveText(['Today', 'Plan', 'Atlas', 'History']);
  await expect(tab(page, 'Today')).toHaveAttribute('aria-current', 'page');
  await tab(page, 'Atlas').click();
  await expect(page.getByRole('searchbox')).toBeVisible();
  await expect(tab(page, 'Atlas')).toHaveAttribute('aria-current', 'page');
  await expect(nav(page).locator('[aria-current]')).toHaveCount(1);
  await expect(page.getByRole('heading', { name: 'Today', level: 1 })).toHaveCount(0);
  await button(page, 'Guide').click();
  await expect(page.getByRole('heading', { name: 'Guide', level: 1 })).toBeVisible();
  await expect(button(page, 'Guide')).toHaveCount(0);
  await expect(nav(page).getByRole('button')).toHaveCount(4);
  await button(page, 'Back').click();
  await expect(page.getByRole('searchbox')).toBeVisible();
});

test('S-TODAY-003-2 tap "Polski": "Dziś", "Plan", "Atlas", "Historia"', async ({ page }) => {
  await showApp(page, { rows });
  await expect(page.getByText(ENGLISH)).toHaveCount(0);
  for (const name of ['Today', 'Plan', 'Atlas', 'History']) {
    await tab(page, name).click();
    await expect(button(page, 'Polski'), name).toBeVisible();
    await expect(button(page, 'Guide'), name).toBeVisible();
  }
  await button(page, 'Polski').click();
  await expect(nav(page, 'Główne').getByRole('button')).toHaveText(['Dziś', 'Plan', 'Atlas', 'Historia']);
  await expect(page.getByText(ENGLISH)).toBeVisible();
  await expect(button(page, 'Przewodnik')).toBeVisible();
  await nav(page, 'Główne').getByRole('button', { name: 'Atlas' }).click();
  await expect(page.getByRole('searchbox')).toBeVisible();
  await expect(page.getByText(ENGLISH).filter({ visible: true })).toHaveCount(0);
});

test('S-TODAY-003-1 what was typed in a session stays', async ({ page }) => {
  await showApp(page, { rows });
  await button(page, 'Continue session').click();
  const reps = page.getByRole('textbox', { name: 'Reps done', exact: true });
  await reps.fill('7');
  await expect(nav(page).getByRole('button')).toHaveCount(4);
  await tab(page, 'Atlas').click();
  await expect(reps).toHaveCount(0);
  await tab(page, 'Today').click();
  await button(page, 'Continue session').click();
  await expect(reps).toHaveValue('7');
  await button(page, 'Guide').click();
  await button(page, 'Back').click();
  await expect(reps).toHaveValue('7');
  await button(page, 'Finish session').click();
  await button(page, 'Yes, finish session').click();
  await expect(tab(page, 'History')).toHaveAttribute('aria-current', 'page');
  await expect(page.getByText('“Lower” finished — 0 of 1 exercise logged.')).toBeVisible();
});

test('S-TODAY-003-1 what was typed in a plan stays', async ({ page }) => {
  await showApp(page, { rows });
  await tab(page, 'Plan').click();
  await button(page, 'Edit plan Lower').click();
  await page.getByRole('textbox', { name: 'Plan name' }).fill('Legs');
  await tab(page, 'Atlas').click();
  await expect(page.getByRole('textbox', { name: 'Plan name' })).toHaveCount(0);
  await tab(page, 'Plan').click();
  await expect(page.getByRole('textbox', { name: 'Plan name' })).toHaveValue('Legs');
});
