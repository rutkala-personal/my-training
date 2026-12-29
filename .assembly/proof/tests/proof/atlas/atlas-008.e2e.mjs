// ATLAS-008: the page of an exercise. route.id is its id, taken through resolve(). Name in the present language as heading (h1), "Back" ("Wstecz") calls back(). Clip with this name; an own exercise has clip false.
// The figure has the steps of shareStep for each share; a tap opens { screen: "muscle", id }. LoadList gets the muscles; fine is that of the catalogue entry, but true for own and changed exercises.
// The figure stands in a PartBoundary with the name "Body map" ("Mapa ciała"), so the rest stays when it breaks. An id nobody knows: "This exercise is not in the atlas" ("Tego ćwiczenia nie ma w atlasie").
import { expect, test } from '../../shared/check.mjs';
import { DEV } from '../../shared/part.mjs';
import { routeOf, showRoute } from '../../shared/screen.mjs';

export const PROVES = ['client/src/atlas/ExerciseScreen.tsx'];
const show = (page, id, options) => showRoute(page, 'ExerciseScreen', '/src/atlas/ExerciseScreen.tsx', { route: { screen: 'exercise', id }, ...options });
const row = (page, text) => expect(page.getByRole('listitem').filter({ hasText: text }).first()).toBeVisible();

test('S-ATLAS-008-1 open barbell-squat: "Primary" beside quadriceps, "Secondary" beside adductors, no "%" in the text of the page', async ({ page }) => {
  await show(page, 'barbell-squat');
  await expect(page.getByRole('heading', { level: 1, name: 'Barbell Squat' })).toBeVisible();
  await row(page, 'Quadriceps · Primary');
  await row(page, 'Adductors · Secondary');
  await row(page, 'Hamstrings · Light');
  expect(await page.locator('body').innerText()).not.toContain('%');
  const fill = (id) => page.locator(`path[data-muscle="${id}"]`).first().evaluate((e) => getComputedStyle(e).fill);
  expect(new Set([await fill('vasti'), await fill('adductors'), await fill('biceps-femoris'), await fill('neck')]).size, 'four colours').toBe(4);
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  expect((await routeOf(page)).screen).toBe('today');
});

test('S-ATLAS-008-1 own, changed and unknown exercises, in Polish', async ({ page }) => {
  const own = { id: 'own-1', name: 'Ring row', muscles: [{ id: 'latissimus-dorsi', share: 1 }], equipment: [], laterality: 'bilateral', measure: 'reps', archivedAt: null };
  await show(page, 'own-1', { rows: { put: { ownExercises: [own], exerciseEdits: [{ exerciseId: 'barbell-squat', muscles: [{ id: 'neck', share: 0.5 }], checkedAt: null }] } }, language: 'pl' });
  await expect(page.getByRole('heading', { level: 1, name: 'Ring row' })).toBeVisible();
  await row(page, 'Najszerszy grzbietu · Główny');
  await expect(page.getByText('Brak demonstracji tego ćwiczenia')).toBeVisible();
  await page.evaluate(() => window.nav.open({ screen: 'exercise', id: 'barbell-squat' }));
  await expect(page.getByRole('heading', { level: 1, name: 'Przysiad ze sztangą' })).toBeVisible();
  await row(page, 'Neck (pl) · Pomocniczy');
  await page.evaluate(() => window.nav.open({ screen: 'exercise', id: 'gone' }));
  await expect(page.getByText('Tego ćwiczenia nie ma w atlasie')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Wstecz', exact: true })).toBeVisible();
});

test('S-ATLAS-008-2 tap gluteus maximus: route muscle, id gluteus-maximus', async ({ page }) => {
  await show(page, 'barbell-squat');
  const shape = page.locator('path[data-muscle="gluteus-maximus"]').first();
  await shape.scrollIntoViewIfNeeded();
  const box = await shape.boundingBox();
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  await expect.poll(() => routeOf(page)).toEqual({ screen: 'muscle', id: 'gluteus-maximus' });
});

test('S-ATLAS-008-1 the figure breaks, the rest stays', async ({ page }) => {
  await page.route(`${DEV}/src/body/BodyFigure.tsx*`, (route) => route.fulfill({ contentType: 'text/javascript', body: 'export function BodyFigure() { throw new Error("broken"); }' }));
  await show(page, 'barbell-squat');
  await expect(page.getByRole('alert', { name: 'Body map' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name: 'Barbell Squat' })).toBeVisible();
  await row(page, 'Quadriceps · Primary');
});
