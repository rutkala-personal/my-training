// TODAY-002: Screens. Names stand in the agreed names of the file. Each screen is drawn anew when the route changes to another id. PartBoundary gets the name of the screen: "Atlas", "Exercise", "Muscle", "Connect", "Places", "Your exercise",
// "Sources", "Guide" ("Atlas", "Ćwiczenie", "Mięsień", "Łączenie", "Miejsca", "Twoje ćwiczenie", "Źródła", "Przewodnik"). CreditsScreen gets back() of the route as onBack. After a change of the route the page stands at its top.
import { expect, test } from '../../shared/check.mjs';
import { planItem, sessionPlan } from '../../shared/rows.mjs';
import { showScreen } from '../../shared/screen.mjs';

export const PROVES = ['client/src/today/Screens.tsx'];
/** Screens above four tabs, as the app has them. */
const show = (page, options) => showScreen(page, { 'RouteProvider, useRoute': '/src/core/route.tsx', Screens: '/src/today/Screens.tsx' }, `h(RouteProvider, null, h(function Frame() {
  window.nav = useRoute();
  window.store = useStore();
  return h('div', null, h(Screens, null, h('p', null, 'what it is given')), h('nav', null, ...['today', 'plan', 'atlas', 'history'].map((s) => h('button', { key: s, onClick: () => window.nav.open({ screen: s }) }, 'tab ' + s))));
}))`, options);
const open = (page, route) => page.evaluate((r) => window.nav.open(r), route);
const heading = (page, name) => page.getByRole('heading', { name, level: 1, exact: true });
const given = (page) => page.getByText('what it is given');

test('S-TODAY-002-1 open({screen: "exercise", id: "barbell-squat"}): "Barbell Squat"', async ({ page }) => {
  await show(page);
  await expect(given(page)).toBeVisible();
  await open(page, { screen: 'exercise', id: 'barbell-squat' });
  await expect(heading(page, 'Barbell Squat')).toBeVisible();
  await expect(given(page)).toBeHidden();
  await open(page, { screen: 'exercise', id: 'pullups' });
  await expect(heading(page, 'Pullups')).toBeVisible();
});

test('S-TODAY-002-1 every other route', async ({ page }) => {
  await show(page);
  await expect.poll(() => page.evaluate(() => window.store.status)).toBe('ready');
  for (const screen of ['today', 'plan', 'history']) {
    await open(page, { screen });
    await expect(given(page), screen).toBeVisible();
  }
  const shows = [[{ screen: 'atlas' }, page.getByRole('searchbox')], [{ screen: 'muscle', id: 'latissimus-dorsi' }, heading(page, 'Latissimus dorsi')], [{ screen: 'link' }, page.getByText('Everything is connected')],
    [{ screen: 'places' }, heading(page, 'Places')], [{ screen: 'own-exercise', with: { name: 'My row' } }, page.getByRole('textbox', { name: 'Name', exact: true })], [{ screen: 'credits' }, page.getByRole('heading', { name: 'Sources and licences' })], [{ screen: 'guide' }, heading(page, 'Guide')]];
  for (const [route, sign] of shows) {
    await open(page, route);
    await expect(sign, route.screen).toBeVisible();
    await expect(given(page), route.screen).toBeHidden();
  }
  await open(page, { screen: 'credits' });
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(heading(page, 'Guide')).toBeVisible();
});

test('S-TODAY-002-1 a new page begins at its top', async ({ page }) => {
  await show(page);
  await open(page, { screen: 'guide' });
  await expect(heading(page, 'Guide')).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 400));
  await open(page, { screen: 'exercise', id: 'barbell-squat' });
  await expect(heading(page, 'Barbell Squat')).toBeInViewport();
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test('S-TODAY-002-2 MuscleScreen throws: "This part cannot be shown" and four tabs', async ({ page }) => {
  await page.route('**/src/body/MuscleScreen.tsx*', (route) => route.fulfill({ contentType: 'text/javascript', body: `export function MuscleScreen() { throw new Error('broken'); }` }));
  await show(page, { language: 'pl' });
  await open(page, { screen: 'muscle', id: 'vasti' });
  await expect(page.getByRole('alert', { name: 'Mięsień' })).toContainText('Nie można pokazać tej części.');
  await expect(page.getByRole('navigation').getByRole('button')).toHaveCount(4);
  await page.getByRole('button', { name: 'tab atlas' }).click();
  await expect(page.getByRole('searchbox')).toBeVisible();
  await show(page);
  await open(page, { screen: 'muscle', id: 'vasti' });
  await expect(page.getByRole('alert', { name: 'Muscle' })).toContainText('This part cannot be shown');
});
