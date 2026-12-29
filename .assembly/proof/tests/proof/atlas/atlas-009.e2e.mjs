// ATLAS-009: About, below the muscles of the exercise page. Names stand in the agreed names of ExerciseScreen.tsx. Headings: "Why these muscles", "How to do it", "Equipment", "Variants"
// ("Dlaczego te mięśnie", "Jak to zrobić", "Sprzęt", "Warianty"). The sentence `why`, or "No explanation written yet" ("Nie ma jeszcze wyjaśnienia"). The steps of the present language as <ol>; when only the other
// language has them, those in an <ol> with lang and the mark of that language; none: "No steps written yet" ("Nie ma jeszcze opisu wykonania"). Equipment by name, "None" ("Bez sprzętu") for an empty list.
// Variants: the other exercises of the same family, not retired, in the order of the catalogue, each a button that opens { screen: "exercise", id, from: "exercise" }; 6 at first, more behind "Show all <n>"
// ("Pokaż wszystkie: <n>"). Without a family or another one the part is left out. Names of equipment: names.equipment of "../core/names.json", a Record to { en, pl }.
import { expect, test } from '../../shared/check.mjs';
import { exercise, exercises } from '../../shared/catalog.mjs';
import { routeOf, showRoute } from '../../shared/screen.mjs';

export const PROVES = ['client/src/atlas/About.tsx', 'client/src/atlas/ExerciseScreen.tsx'];
const why = { en: 'Standing up straightens the knees and hips.', pl: 'Wstawanie prostuje kolana i biodra.' };
const squat = { ...exercises[0], why, instructions: { en: ['Stand tall.', 'Sit down.', 'Stand up.'] } };
const FAMILY = [squat, ...exercises.slice(1), ...Array.from({ length: 75 }, (_, n) => exercise(`squat-${n}`, `Squat ${100 + n}`, 'barbell', { vasti: 1 }, { family: 'squat' })), exercise('old', 'Old squat', 'barbell', { vasti: 1 }, { family: 'squat', retired: true })];
const show = (page, id, options) => showRoute(page, 'ExerciseScreen', '/src/atlas/ExerciseScreen.tsx', { route: { screen: 'exercise', id }, change: { exercises: FAMILY }, ...options });
const variants = (page) => page.getByRole('button', { name: /squat/i });

test('S-ATLAS-009-1 barbell-squat with why, its steps, equipment barbell, 77 of the family squat: the sentence, its numbered steps, "Barbell", 6 variants and "Show all 76"', async ({ page }) => {
  await show(page, 'barbell-squat');
  await expect(page.getByText(why.en)).toBeVisible();
  await expect(page.locator('ol > li')).toHaveText(squat.instructions.en);
  await expect(page.getByText('Barbell', { exact: true })).toBeVisible();
  await expect(variants(page)).toHaveCount(6);
  await expect(variants(page).first()).toHaveText('Prying Goblet Squat');
  await page.getByRole('button', { name: 'Show all 76', exact: true }).click();
  await expect(variants(page)).toHaveCount(76);
  await expect(page.getByRole('button', { name: /Show all/ })).toHaveCount(0);
  await variants(page).nth(1).click();
  expect(await routeOf(page)).toEqual({ screen: 'exercise', id: 'squat-0', from: 'exercise' });
  await expect(page.getByRole('heading', { level: 1, name: 'Squat 100' })).toBeVisible();
  await expect(variants(page), 'the next page begins with six again').toHaveCount(6);
});

test('S-ATLAS-009-2 why missing: "No explanation written yet"', async ({ page }) => {
  await show(page, 'pullups');
  await expect(page.getByText('No explanation written yet')).toBeVisible();
  await expect(page.getByText('Body weight', { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Variants' })).toHaveCount(0);
});

test('S-ATLAS-009-2 in Polish, and an own exercise', async ({ page }) => {
  const own = { id: 'own-1', name: 'Ring row', muscles: [{ id: 'neck', share: 1 }], equipment: [], laterality: 'bilateral', measure: 'reps', archivedAt: null };
  await show(page, 'barbell-squat', { language: 'pl', rows: { put: { ownExercises: [own] } } });
  await expect(page.getByText(why.pl)).toBeVisible();
  await expect(page.locator('ol[lang="en"] > li')).toHaveText(squat.instructions.en);
  await expect(page.getByText('EN', { exact: true }).first()).toBeVisible();
  for (const name of ['Dlaczego te mięśnie', 'Jak to zrobić', 'Sprzęt', 'Warianty']) await expect(page.getByRole('heading', { name })).toBeVisible();
  await expect(page.getByText('Sztanga', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Pokaż wszystkie: 76' })).toBeVisible();
  await page.evaluate(() => window.nav.open({ screen: 'exercise', id: 'own-1' }));
  for (const text of ['Nie ma jeszcze wyjaśnienia', 'Nie ma jeszcze opisu wykonania', 'Bez sprzętu']) await expect(page.getByText(text)).toBeVisible();
});
