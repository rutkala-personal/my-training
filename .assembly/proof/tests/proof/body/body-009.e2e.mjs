// BODY-009: the page of a muscle. It takes no props: route.id is the muscle, by useRoute. Heading (h1): its name. The figure has this muscle at step 5 and chosen. Two buttons with aria-pressed, "Body" and
// "List of muscles" ("Ciało", "Lista mięśni"), show the figure or MuscleList. A muscle picked in either opens the route { screen: "muscle", id }. "Back" ("Wstecz") calls back().
// Below: the exercises that name this muscle, those of the catalogue and own ones, each through resolve() and without retired ones, under the headings "Primary", "Secondary", "Light" (shareWord), a heading
// only when it has some; inside in the order of the catalogue. Each is an <li> with a button that holds its name and its equipment and opens { screen: "exercise", id, from: "muscle" }.
// "Show all" ("Pokaż wszystkie") is there only while the place hides some; if it hides all, also "No exercise with your equipment" ("Brak ćwiczeń z Twoim sprzętem").
// Names of equipment: import names from "../core/names.json"; names.equipment is a Record from the name of the catalogue to { en, pl }.
import { expect, test } from '../../shared/check.mjs';
import { exercise } from '../../shared/catalog.mjs';
import { routeOf, showRoute } from '../../shared/screen.mjs';

export const PROVES = ['client/src/body/MuscleScreen.tsx'];
const LAT = 'latissimus-dorsi';
const show = (page, id, options) => showRoute(page, 'MuscleScreen', '/src/body/MuscleScreen.tsx', { route: { screen: 'muscle', id }, ...options });
const HOME = { rows: { put: { places: [{ id: 'h', name: 'Home', equipment: ['dumbbell'] }] } }, settings: { placeId: 'h' } };
const rows = (page) => page.getByRole('listitem').getByRole('button');

test('S-BODY-009-1 open muscle latissimus-dorsi: "Pullups" stands above "Inverted Row"', async ({ page }) => {
  await show(page, LAT);
  await expect(page.getByRole('heading', { level: 1, name: 'Latissimus dorsi' })).toBeVisible();
  await expect(rows(page)).toContainText(['Pullups', 'Seated Cable Rows', 'One-Arm Dumbbell Row', 'Inverted Row']);
  await expect(rows(page).first()).toContainText('Body weight');
  await expect(rows(page).nth(1)).toContainText('Cable machine');
  await expect(page.getByRole('heading', { name: 'Primary' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Secondary' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Light' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Show all' })).toHaveCount(0);
  await expect(page.getByRole('img', { name: 'latissimus dorsi' })).toBeVisible();
  await rows(page).first().click();
  expect(await routeOf(page)).toEqual({ screen: 'exercise', id: 'pullups', from: 'muscle' });
});

test('S-BODY-009-1 another muscle at once, own exercises and changed muscles', async ({ page }) => {
  const own = { id: 'own-1', name: 'Ring row', muscles: [{ id: 'mid-chest', share: 0 }], equipment: [], laterality: 'bilateral', measure: 'reps', archivedAt: null };
  await show(page, LAT, { rows: { put: { ownExercises: [own], exerciseEdits: [{ exerciseId: 'pullups', muscles: [{ id: 'mid-chest', share: 0.5 }], checkedAt: null }] } } });
  await expect(rows(page)).toContainText(['Seated Cable Rows', 'One-Arm Dumbbell Row', 'Inverted Row']);
  await page.getByRole('button', { name: 'List of muscles' }).click();
  await expect(page.getByRole('button', { name: 'List of muscles' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: 'Body', exact: true })).toHaveAttribute('aria-pressed', 'false');
  await page.getByRole('button', { name: 'Mid chest', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Mid chest' })).toBeVisible();
  expect(await routeOf(page)).toEqual({ screen: 'muscle', id: 'mid-chest' });
  await expect(rows(page)).toContainText(['Dumbbell Bench Press', 'Pullups', 'Ring row']);
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Latissimus dorsi' })).toBeVisible();
});

test('S-BODY-009-2 place Home: dumbbell: no "Seated Cable Rows", but "Pullups"; after "Show all" it is there', async ({ page }) => {
  await show(page, LAT, HOME);
  await expect(rows(page)).toContainText(['Pullups', 'One-Arm Dumbbell Row', 'Inverted Row']);
  await expect(page.getByText('Seated Cable Rows')).toHaveCount(0);
  await page.getByRole('button', { name: 'Show all' }).click();
  await expect(page.getByText('Seated Cable Rows')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Show all' })).toHaveCount(0);
});

test('S-BODY-009-2 nothing can be done in the place, in Polish', async ({ page }) => {
  const change = { exercises: [exercise('neck-machine', 'Neck Machine', 'leverage machine', { neck: 1 })] };
  await show(page, 'neck', { ...HOME, change, language: 'pl' });
  await expect(page.getByText('Brak ćwiczeń z Twoim sprzętem')).toBeVisible();
  await page.getByRole('button', { name: 'Pokaż wszystkie' }).click();
  await expect(rows(page)).toContainText(['Maszyna dźwigniowa']);
  await expect(page.getByText('Brak ćwiczeń z Twoim sprzętem')).toHaveCount(0);
});
