// ATLAS-010: Checked, beside the name of the exercise page. Names stand in the agreed names of ExerciseScreen.tsx. Not checked: the mark "Not checked" ("Niesprawdzone"), the line "Its muscles and texts come from
// free sources and nobody has compared them yet." ("Mięśnie i teksty pochodzą z wolnych źródeł i nikt ich jeszcze nie porównał.") and the button "I have checked it" ("Potwierdzam zgodność").
// After it: "Checked by you on 29 December 2026" ("Sprawdzone przez Ciebie 29 grudnia 2026"), always with the year, and "Take it back" ("Cofnij"). Checked by the project (entry.checked): only "Checked" ("Sprawdzone").
// An own exercise shows nothing. The time goes to exerciseEdits.checkedAt; muscles of the same row stay as they are, null in a new row. A failed save shows "Could not be saved on this phone. Try again."
import { expect, test } from '../../shared/check.mjs';
import { showRoute, stored } from '../../shared/screen.mjs';

export const PROVES = ['client/src/atlas/Checked.tsx', 'client/src/atlas/ExerciseScreen.tsx'];
const show = (page, id, options) => showRoute(page, 'ExerciseScreen', '/src/atlas/ExerciseScreen.tsx', { route: { screen: 'exercise', id }, ...options });
const mark = (page, text) => page.getByText(text, { exact: true });
const button = (page, name) => page.getByRole('button', { name, exact: true });

test('S-ATLAS-010-1 checked false, no edit: "Not checked"', async ({ page }) => {
  await show(page, 'pullups');
  await expect(mark(page, 'Not checked')).toBeVisible();
  await expect(page.getByText('Its muscles and texts come from free sources and nobody has compared them yet.')).toBeVisible();
  await show(page, 'barbell-squat');
  await expect(mark(page, 'Checked')).toBeVisible();
  await expect(button(page, 'I have checked it')).toHaveCount(0);
});

test('S-ATLAS-010-2 tap "I have checked it", open the app again: "Checked by you on 29 December 2026"', async ({ page }) => {
  const muscles = [{ id: 'neck', share: 1 }];
  await show(page, 'pullups', { rows: { put: { exerciseEdits: [{ exerciseId: 'pullups', muscles, checkedAt: null }] } } });
  await button(page, 'I have checked it').click();
  await expect(mark(page, 'Checked by you on 29 December 2026')).toBeVisible();
  await show(page, 'pullups');
  await expect(mark(page, 'Checked by you on 29 December 2026')).toBeVisible();
  await expect(mark(page, 'Not checked')).toHaveCount(0);
  const [edit] = await stored(page, 'exerciseEdits');
  expect(edit.muscles).toEqual(muscles);
  expect(edit.checkedAt).toMatch(/^2026-12-29T/);
  await button(page, 'Take it back').click();
  await expect(mark(page, 'Not checked')).toBeVisible();
  expect(await stored(page, 'exerciseEdits')).toEqual([{ exerciseId: 'pullups', muscles, checkedAt: null }]);
});

test('S-ATLAS-010-2 a save that fails, and Polish', async ({ page }) => {
  await show(page, 'pullups', { language: 'pl' });
  await button(page, 'Potwierdzam zgodność').click();
  await expect(mark(page, 'Sprawdzone przez Ciebie 29 grudnia 2026')).toBeVisible();
  await button(page, 'Cofnij').click();
  await expect(mark(page, 'Niesprawdzone')).toBeVisible();
  await show(page, 'inverted-row');
  await page.evaluate(() => { IDBObjectStore.prototype.put = () => { throw new DOMException('full', 'QuotaExceededError'); }; });
  await button(page, 'I have checked it').click();
  await expect(page.getByText('Could not be saved on this phone. Try again.')).toBeVisible();
  await expect(mark(page, 'Not checked')).toBeVisible();
});
