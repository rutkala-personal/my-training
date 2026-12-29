// ATLAS-017: own exercises in the atlas, through resolve(), without removed ones; aliases of an own exercise are empty lists. Such a result says "Yours" ("Twoje"). At the end of the results, also when nothing is found, stands the button
// "Add your own" ("Dodaj własne"), which opens { screen: "own-exercise", from: "atlas", with: { name } }, name being the typed text without spaces around it. With onChoose the button is there, too.
import { expect, test } from '../../shared/check.mjs';
import { routeOf, showRoute } from '../../shared/screen.mjs';

export const PROVES = ['client/src/atlas/AtlasScreen.tsx'];
const own = (id, name, more = {}) => ({ id, name, muscles: [{ id: 'latissimus-dorsi', share: 1 }], equipment: ['cable'], laterality: 'unilateral', measure: 'reps', archivedAt: null, ...more });
const OWN = { put: { ownExercises: [own('own-1', 'Towel pull'), own('own-2', 'Old pull', { archivedAt: '2026-12-02T10:00:00.000Z' })], places: [{ id: 'h', name: 'Home', equipment: [] }] } };
const show = (page, options) => showRoute(page, 'AtlasScreen', '/src/atlas/AtlasScreen.tsx', { route: { screen: 'atlas' }, ...options });
const rows = (page) => page.getByRole('listitem').getByRole('button');
const button = (page, name) => page.getByRole('button', { name, exact: true });

test('S-ATLAS-017-1 "Ring row": the route own-exercise with the name "Ring row"', async ({ page }) => {
  await show(page);
  await page.getByRole('searchbox').fill(' Ring row ');
  await expect(page.getByText('Nothing found')).toBeVisible();
  await button(page, 'Add your own').click();
  expect(await routeOf(page)).toEqual({ screen: 'own-exercise', from: 'atlas', with: { name: 'Ring row' } });
});

test('S-ATLAS-017-1 own exercises are found, marked and narrowed', async ({ page }) => {
  await show(page, { rows: OWN });
  await expect(rows(page)).toHaveCount(8);
  await expect(rows(page).filter({ hasText: 'Yours' })).toHaveCount(1);
  await page.getByRole('searchbox').fill('pull');
  await expect(rows(page)).toContainText(['Pullups', 'Towel pull']);
  await button(page, 'Filters').click();
  await button(page, 'One side').click();
  await expect(rows(page)).toContainText(['Towel pull']);
  await expect(rows(page)).toHaveCount(1);
  await rows(page).first().click();
  expect(await routeOf(page)).toEqual({ screen: 'exercise', id: 'own-1', from: 'atlas' });
  await show(page, { settings: { placeId: 'h' }, language: 'pl' });
  await expect(rows(page).filter({ hasText: 'Pullups' })).toBeVisible();
  await expect(rows(page).filter({ hasText: 'Towel pull' }), 'its equipment is not at home').toHaveCount(0);
  await expect(button(page, 'Dodaj własne')).toBeVisible();
});
