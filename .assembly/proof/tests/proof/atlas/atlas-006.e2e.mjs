// ATLAS-006: the atlas for the chosen place (settings.placeId). Above the results: the name of the place and the button "Show all" ("Pokaż wszystkie"); after a tap everything is shown and the button is "Only <name>"
// ("Tylko <name>"), which goes back. That is kept only while the screen is open, not stored. "Change place" ("Zmień miejsce") opens { screen: "places", from: "atlas" }; without a place it is the only one of
// these and is called "Choose place" ("Wybierz miejsce"). The place is not among the chips; "Clear search and filters" leaves it.
import { expect, test } from '../../shared/check.mjs';
import { exercise, exercises } from '../../shared/catalog.mjs';
import { routeOf, settingsOf, showRoute } from '../../shared/screen.mjs';

export const PROVES = ['client/src/atlas/AtlasScreen.tsx'];
const MANY = { exercises: [...exercises, ...Array.from({ length: 1163 }, (_, n) => exercise(`variant-${n}`, `Variant ${n}`, 'barbell', { neck: 1 }))] };
const HOME = { rows: { put: { places: [{ id: 'h', name: 'Home', equipment: ['dumbbell'] }] } }, settings: { placeId: 'h' } };
const show = (page, options) => showRoute(page, 'AtlasScreen', '/src/atlas/AtlasScreen.tsx', { route: { screen: 'atlas' }, ...options });
const count = (page, text) => expect(page.getByRole('status').filter({ hasText: /\d/ })).toHaveText(text);
const button = (page, name) => page.getByRole('button', { name, exact: true });

test('S-ATLAS-006-1 tap "Show all": "1170 exercises" and the button "Only Home"', async ({ page }) => {
  await show(page, { ...HOME, change: MANY });
  await count(page, '5 exercises');
  await expect(page.getByText('Home', { exact: true })).toBeVisible();
  await expect(page.getByRole('listitem').filter({ hasText: 'Barbell Squat' })).toHaveCount(0);
  await button(page, 'Show all').click();
  await count(page, '1170 exercises');
  await expect(button(page, 'Show all')).toHaveCount(0);
  await button(page, 'Only Home').click();
  await count(page, '5 exercises');
  await button(page, 'Show all').click();
  expect((await settingsOf(page)).placeId).toBe('h');
  await page.evaluate(() => window.nav.open({ screen: 'today' }));
  await expect(page.getByRole('searchbox')).toHaveCount(0);
  await page.evaluate(() => window.nav.back());
  await count(page, '5 exercises');
});

test('S-ATLAS-006-1 a search in the place, and another place', async ({ page }) => {
  await show(page, HOME);
  await page.getByRole('searchbox').fill('squat');
  await count(page, '1 exercise');
  await expect(button(page, 'Home ×')).toHaveCount(0);
  await page.getByRole('searchbox').fill('barbell');
  await expect(page.getByText('Nothing found')).toBeVisible();
  await button(page, 'Clear search and filters').click();
  await count(page, '5 exercises');
  await button(page, 'Change place').click();
  expect(await routeOf(page)).toEqual({ screen: 'places', from: 'atlas' });
});

test('S-ATLAS-006-1 no place chosen, in Polish', async ({ page }) => {
  await show(page, { language: 'pl' });
  await count(page, '7 ćwiczeń');
  await expect(button(page, 'Pokaż wszystkie')).toHaveCount(0);
  await button(page, 'Wybierz miejsce').click();
  expect((await routeOf(page)).screen).toBe('places');
  await show(page, { ...HOME, language: 'pl' });
  await count(page, '5 ćwiczeń');
  await button(page, 'Pokaż wszystkie').click();
  await expect(button(page, 'Tylko Home')).toBeVisible();
  await expect(button(page, 'Zmień miejsce')).toBeVisible();
});
