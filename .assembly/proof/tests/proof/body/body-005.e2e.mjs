// BODY-005: the list beside the figure. All names stand in the agreed names of the file. Each row is an <li>; its parts are joined by " · ", as in "Latissimus dorsi · Primary".
// Muscles of one group with the same value form one row, highest value first, else the order of the catalogue. If the row holds all muscles of a group of two or more, it has the name of the group,
// with `load` only when load.groups has the same number for it; else the names of its muscles, joined by ", ". With fine false: "<group> · whole group · <word>", in Polish "cała grupa".
// With `load`: rows above 0 only, "1 set", "5.5 sets", in Polish "1 seria", "3 serie", "5,5 serii"; unlinked sets last: "Not on the body map: 3 sets", "Poza mapą ciała: 3 serie".
// The first child of each row but the last is a small square, hidden from a screen reader, with the background --load-0 to --load-5: shareStep of the share, or step of the number against the highest.
import { expect, test } from '../../shared/check.mjs';
import { exercises } from '../../shared/catalog.mjs';
import { showScreen } from '../../shared/screen.mjs';

export const PROVES = ['client/src/body/LoadList.tsx'];
const show = (page, props, options) => showScreen(page, { LoadList: '/src/body/LoadList.tsx' }, `h('main', null, h(LoadList, ${JSON.stringify(props)}), ...[0, 1, 2, 3, 4, 5].map((n) => h('i', { style: { color: 'var(--load-' + n + ')' } })))`, options);
const rows = (page, list) => expect(page.getByRole('listitem')).toHaveText(list);
/** The step whose colour each square has. */
const steps = (page) => page.evaluate(() => {
  const colours = [...document.querySelectorAll('main > i')].map((e) => getComputedStyle(e).color);
  return [...document.querySelectorAll('li')].filter((li) => li.firstElementChild?.getAttribute('aria-hidden') === 'true').map((li) => colours.indexOf(getComputedStyle(li.firstElementChild).backgroundColor));
});
const LAT = 'latissimus-dorsi';

test('S-BODY-005-1 lat-pulldown, fine false, latissimus-dorsi 1: "Lats · whole group · Primary"', async ({ page }) => {
  const exercise = { muscles: [{ id: 'biceps-brachii', share: 0.5 }, { id: 'brachialis', share: 0.5 }, { id: LAT, share: 1 }], fine: false };
  await show(page, { exercise });
  await rows(page, ['Lats · whole group · Primary', 'Biceps · whole group · Secondary']);
  await show(page, { exercise }, { language: 'pl' });
  await rows(page, ['Najszerszy grzbietu · cała grupa · Główny', 'Biceps · cała grupa · Pomocniczy']);
});

test('S-BODY-005-1 a graded exercise in rows', async ({ page }) => {
  await show(page, { exercise: exercises.find((e) => e.id === 'barbell-squat') });
  await rows(page, ['Gluteus maximus · Primary', 'Quadriceps · Primary', 'Adductors · Secondary', 'Erector spinae · Light', 'Hamstrings · Light']);
  expect(await steps(page)).toEqual([5, 5, 3, 1, 1]);
  await show(page, { exercise: exercises.find((e) => e.id === 'inverted-row') });
  await rows(page, ['Middle trapezius, Rhomboids · Primary', 'Latissimus dorsi · Secondary']);
});

test('S-BODY-005-2 unlinked 3: "Not on the body map: 3 sets"', async ({ page }) => {
  const load = {
    muscles: { 'upper-chest': 3, 'mid-chest': 3, [LAT]: 5.5, 'rectus-femoris': 4, vasti: 4, 'biceps-brachii': 1, brachialis: 0 },
    groups: { chest: 6, lats: 5.5, quadriceps: 4, biceps: 1 }, unlinked: 3,
  };
  await show(page, { load });
  await rows(page, ['Latissimus dorsi · 5.5 sets', 'Quadriceps · 4 sets', 'Upper chest, Mid chest · 3 sets', 'Biceps · 1 set', 'Not on the body map: 3 sets']);
  expect(await steps(page)).toEqual([5, 4, 3, 1]);
  await show(page, { load }, { language: 'pl' });
  await rows(page, ['Najszerszy grzbietu · 5,5 serii', 'Czworogłowe uda · 4 serie', 'Upper chest (pl), Środek klatki piersiowej · 3 serie', 'Dwugłowy ramienia · 1 seria', 'Poza mapą ciała: 3 serie']);
  await show(page, { load: { muscles: { [LAT]: 2 }, groups: { lats: 2 }, unlinked: 0 } });
  await rows(page, ['Latissimus dorsi · 2 sets']);
});
