// A small catalogue for checks in the browser: all 16 groups and 35 muscles of 02_ARCH.md, a figure of squares, a few exercises, and a clip of one second.
import { DEV } from './part.mjs';

/** Group: its names, its muscles. A muscle whose name matters to a check has it here; every other is named by its id. */
const GROUPS = {
  chest: ['Chest', 'Klatka piersiowa', 'upper-chest mid-chest'], shoulders: ['Shoulders', 'Barki', 'front-deltoid side-deltoid rear-deltoid'], lats: ['Lats', 'Najszerszy grzbietu', 'latissimus-dorsi'],
  'upper-back': ['Upper back', 'Górna część pleców', 'middle-trapezius lower-trapezius rhomboids rear-rotator-cuff'], neck: ['Neck', 'Szyja', 'upper-trapezius neck'], 'lower-back': ['Lower back', 'Dolna część pleców', 'erector-spinae'],
  biceps: ['Biceps', 'Biceps', 'biceps-brachii brachialis'], triceps: ['Triceps', 'Triceps', 'triceps-long-head triceps-outer'], forearms: ['Forearms', 'Przedramiona', 'brachioradialis wrist-flexors wrist-extensors'], abs: ['Abs', 'Brzuch', 'upper-abs lower-abs'],
  obliques: ['Obliques', 'Skośne brzucha', 'obliques serratus-anterior'], glutes: ['Glutes', 'Pośladki', 'gluteus-maximus gluteus-medius'], quadriceps: ['Quadriceps', 'Czworogłowe uda', 'rectus-femoris vasti'],
  hamstrings: ['Hamstrings', 'Tylna część uda', 'biceps-femoris inner-hamstrings'], hip: ['Hip', 'Biodro', 'adductors hip-flexors'], 'lower-leg': ['Lower leg', 'Podudzie', 'gastrocnemius soleus tibialis-anterior'],
};
const NAMES = { rhomboids: ['Rhomboids', 'Równoległoboczne'], 'biceps-brachii': ['Biceps', 'Dwugłowy ramienia'], 'latissimus-dorsi': ['Latissimus dorsi', 'Najszerszy grzbietu'], 'rectus-femoris': ['Rectus femoris', 'Prosty uda'], 'mid-chest': ['Mid chest', 'Środek klatki piersiowej'] };
const two = ([en, pl]) => ({ en, pl });
const plain = (id) => { const words = id[0].toUpperCase() + id.slice(1).replaceAll('-', ' '); return [words, `${words} (pl)`]; };
const FRONT = 'upper-chest mid-chest front-deltoid side-deltoid biceps-brachii brachialis brachioradialis wrist-flexors upper-abs lower-abs obliques serratus-anterior rectus-femoris vasti adductors hip-flexors tibialis-anterior neck'.split(' ');

export const groups = Object.entries(GROUPS).map(([id, names]) => ({ id, name: two(names) }));
export const muscles = Object.entries(GROUPS).flatMap(([groupId, [, , ids]]) => ids.split(' ').map((id) => ({ id, name: two(NAMES[id] ?? plain(id)), groupId, hidden: id === 'rhomboids' })));
/** Each view is 200 wide and 400 high; its muscles are squares of 20 in the left half, 25 apart from corner to corner. The rhomboids lie over the middle trapezius. */
const view = (ids) => {
  const corner = Object.fromEntries(ids.map((id, i) => [id, [5 + (i % 4) * 25, 40 + Math.floor(i / 4) * 40]]));
  if (corner['middle-trapezius']) corner.rhomboids = corner['middle-trapezius'].map((n) => n + 5);
  return { width: 200, height: 400, outline: 'M0 0c60 0 140 0 200 0c0 100 0 300 0 400c-60 0-140 0-200 0z', regions: Object.entries(corner).map(([id, [x, y]]) => ({ id, d: `M${x} ${y}c5 0 15 0 20 0c0 5 0 15 0 20c-5 0-15 0-20 0z` })) };
};
export const figure = { front: view(FRONT), back: view(muscles.map((m) => m.id).filter((id) => !FRONT.includes(id) && id !== 'rhomboids')) };

/** An exercise: shares is { muscle id: 1, 0.5 or 0 }; `more` changes any field. */
export const exercise = (id, en, equipment, shares, more = {}) => ({
  id, name: { en }, aliases: { en: [], pl: [] }, family: null, modality: 'strength', force: 'pull', mechanic: 'compound', equipment, laterality: 'bilateral', measure: 'weight_reps',
  sources: ['open-exercise-db'], muscles: Object.entries(shares).map(([muscle, share]) => ({ id: muscle, share })), fine: true, instructions: { en: ['Do it.'] }, clip: true, checked: false, ...more,
});
const LAT = 'latissimus-dorsi';
export const exercises = [
  exercise('barbell-squat', 'Barbell Squat', 'barbell', { 'rectus-femoris': 1, vasti: 1, 'gluteus-maximus': 1, adductors: 0.5, 'biceps-femoris': 0, 'inner-hamstrings': 0, 'erector-spinae': 0 }, { name: { en: 'Barbell Squat', pl: 'Przysiad ze sztangą' }, force: 'push', family: 'squat', checked: true }),
  exercise('inverted-row', 'Inverted Row', 'body only', { 'middle-trapezius': 1, rhomboids: 1, [LAT]: 0.5 }),
  exercise('pullups', 'Pullups', 'body only', { [LAT]: 1, 'biceps-brachii': 0.5, brachialis: 0.5 }, { measure: 'reps' }),
  exercise('seated-cable-rows', 'Seated Cable Rows', 'cable', { [LAT]: 1, 'middle-trapezius': 1, 'biceps-brachii': 0.5 }),
  exercise('one-arm-dumbbell-row', 'One-Arm Dumbbell Row', 'dumbbell', { [LAT]: 1, 'biceps-brachii': 0.5 }, { laterality: 'unilateral' }),
  exercise('dumbbell-bench-press', 'Dumbbell Bench Press', 'dumbbell', { 'mid-chest': 1, 'front-deltoid': 0.5, 'triceps-outer': 0.5 }, { force: 'push' }),
  exercise('prying-goblet-squat', 'Prying Goblet Squat', 'dumbbell', { adductors: 1 }, { clip: false, family: 'squat', modality: 'mobility' }),
];
export const CATALOG = { exercises, muscles, groups, figure };

/** Answers the three files of the catalogue; `change` replaces parts of CATALOG. With `change.failAfter`, a promise, the first answer for the figure waits for it and is a failure. */
export async function serveCatalog(page, change = {}) {
  const all = { ...CATALOG, ...change };
  const files = { exercises: all.exercises, muscles: { muscles: all.muscles, groups: all.groups }, figure: all.figure };
  let { failAfter } = change;
  await page.route(`${DEV}/catalog/*.json`, async (route) => {
    const name = route.request().url().match(/catalog\/(.+)\.json/)[1];
    if (failAfter && name === 'figure') {
      const wait = failAfter;
      failAfter = undefined;
      await wait;
      return route.fulfill({ status: 500, body: '' });
    }
    return route.fulfill({ json: files[name] });
  });
}

/** One second of red, 32 by 32 pixels. It is WebM, because the browser of the checks has no H.264; the browser looks at the content, not at the name. */
export const CLIP = Buffer.from('GkXfo59ChoEBQveBAULygQRC84EIQoKEd2VibUKHgQJChYECGFOAZwH/////////EU2bdKtNu4tTq4QVSalmU6yBoU27i1OrhBZUrmtTrIHNTbuMU6uEElTDZ1OsggET7AEAAAAAAABoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVSalmpyrXsYMPQkBNgI1MYXZmNjAuMTYuMTAxV0GNTGF2ZjYwLjE2LjEwMRZUrmvBrgEAAAAAAAA414EBc8WIu88gpiBKvjicgQAitZyDdW5kiIEAhoVWX1ZQOIOBASPjg4QL68IA4ImwgSC6gSCagQISVMNn2HNzoGPAgGfImkWjh0VOQ09ERVJEh41MYXZmNjAuMTYuMTAxc3OyY8CLY8WIu88gpiBKvjhnyKFFo4dFTkNPREVSRIeUTGF2YzYwLjMxLjEwMiBsaWJ2cHgfQ7Z1QJ/ngQCjvoEAAIAQAwCdASogACAAAEcIhYWIhYSIAgICdaoD+AP6AghZDL0A/v1u8//jmTcwxP+Obf/xYTwOKMj/8VEAo5WBAMgAsQEAARAQABgAGFgv9AAIcACjlYEBkACxAQABEBAAGAAYWC/0AAhwAKOVgQJYALEBAAEQEAAYABhYL/QACHAAo5WBAyAAsQEAARAQABgAGFgv9AAIcAA=', 'base64');
/** A still picture of one pixel. */
export const STILL = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
