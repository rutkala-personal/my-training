// ATLAS-015: MusclePicker. Names stand in the agreed names of ExerciseScreen.tsx. The figure with the steps of shareStep, below it the chosen muscles in the order they were chosen, each an <li> "<name> · <word>" (shareWord),
// below that MuscleList. A tap on a muscle in either gives onChange a new list: not chosen: share 1 at the end; 1 becomes 0.5, 0.5 becomes 0, 0 takes it off. The place in the list stays.
import { expect, test } from '../../shared/check.mjs';
import { showScreen } from '../../shared/screen.mjs';

export const PROVES = ['client/src/atlas/MusclePicker.tsx'];
/** A frame that keeps the list, as the screens do; React's state is not at hand here, so it draws anew by a key of the store. */
const show = (page, muscles, options) => showScreen(page, { MusclePicker: '/src/atlas/MusclePicker.tsx' }, `h(function Frame() {
  const { data, apply } = useStore();
  window.list = data.exerciseEdits[0]?.muscles ?? ${JSON.stringify(muscles)};
  return h(MusclePicker, { muscles: window.list, onChange: (muscles) => apply({ put: { exerciseEdits: [{ exerciseId: 'x', muscles, checkedAt: null }] } }) });
})`, options);
const list = (page) => page.evaluate(() => window.list);
const tap = (page, name) => page.getByRole('button', { name, exact: true }).click();
const chosen = (page, rows) => expect(page.getByRole('listitem').filter({ hasText: ' · ' })).toHaveText(rows);

test('S-ATLAS-015-1 tap, tap: [{id: "biceps-brachii", share: 0.5}], "Secondary"', async ({ page }) => {
  await show(page, []);
  await tap(page, 'Biceps');
  await chosen(page, ['Biceps · Primary']);
  await tap(page, 'Biceps');
  await chosen(page, ['Biceps · Secondary']);
  expect(await list(page)).toEqual([{ id: 'biceps-brachii', share: 0.5 }]);
  const fill = (id) => page.locator(`path[data-muscle="${id}"]`).first().evaluate((e) => getComputedStyle(e).fill);
  expect(await fill('biceps-brachii')).not.toBe(await fill('brachialis'));
  await tap(page, 'Biceps');
  await chosen(page, ['Biceps · Light']);
  await tap(page, 'Biceps');
  await chosen(page, []);
  expect(await list(page)).toEqual([]);
});

test('S-ATLAS-015-1 on the figure, several muscles, in Polish', async ({ page }) => {
  await show(page, [{ id: 'neck', share: 1 }, { id: 'latissimus-dorsi', share: 0.5 }], { language: 'pl' });
  await chosen(page, ['Neck (pl) · Główny', 'Najszerszy grzbietu · Pomocniczy']);
  const box = await page.locator('path[data-muscle="mid-chest"]').first().boundingBox();
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  await chosen(page, ['Neck (pl) · Główny', 'Najszerszy grzbietu · Pomocniczy', 'Środek klatki piersiowej · Główny']);
  await tap(page, 'Neck (pl)');
  await chosen(page, ['Neck (pl) · Pomocniczy', 'Najszerszy grzbietu · Pomocniczy', 'Środek klatki piersiowej · Główny']);
});
