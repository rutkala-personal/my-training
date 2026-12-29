// CORE-035: loading the catalogue. exercises.json holds Exercise[], muscles.json { muscles, groups }, figure.json Figure (agreed names of
// client/src/core/catalog-types.ts); the three together must pass checkCatalog, else the status is "failed". byId is a Map from id to exercise.
// While loading and after a failure the lists and byId are empty and figure is null. The requests start after the first screen is drawn.
// retry() loads all three again; the status is then "loading" until the answer. useCatalog() outside CatalogProvider throws an error.
import { expect, test } from '../../shared/check.mjs';
import { DEV, showPart } from '../../shared/part.mjs';

export const PROVES = ['client/src/core/catalog.tsx'];
const two = (text) => ({ en: text, pl: text });
const view = (d) => ({ width: 100, height: 200, outline: 'M0 0', regions: [{ id: 'quadriceps', d }] });
const FILES = {
  exercises: [{
    id: 'barbell-squat', name: { en: 'Squat' }, aliases: { en: [], pl: [] }, family: null, modality: 'strength', force: 'push', mechanic: 'compound', equipment: 'barbell', laterality: 'bilateral',
    measure: 'weight_reps', sources: ['open-exercise-db'], muscles: [{ id: 'quadriceps', share: 1 }], fine: true, instructions: { en: ['Squat.'] }, clip: false, checked: false,
  }],
  muscles: { muscles: [{ id: 'quadriceps', name: two('Quadriceps'), groupId: 'legs', hidden: false }], groups: [{ id: 'legs', name: two('Legs') }] },
  figure: { front: view('M1 1'), back: view('M2 2') },
};

const at = '2026-12-29T09:30:00.000Z';
const times = { createdAt: at, updatedAt: at };
const numbers = { sets: 4, reps: 8, weightKg: 80, timeSec: null, restSec: null };
/** A session in progress with one exercise. */
const V1 = {
  version: 1, user: { id: 'u', displayName: null, email: null, ...times }, plans: [{ id: 'p', name: 'Lower', ...times }], items: [{ id: 'i', planId: 'p', name: 'Squat', order: 0, ...numbers, ...times }],
  sessions: [{ id: 's', planId: 'p', status: 'in-progress', plannedFor: null, startedAt: at, finishedAt: null, ...times }], logs: [], notes: [],
};

/** Shows the app and a probe inside CatalogProvider; `answer(name)` gives status and body of a file, or nothing for the right one. */
async function show(page, answer = () => undefined) {
  const asked = [];
  await page.addInitScript((v1) => localStorage.setItem('my-training:data:v1', v1), JSON.stringify(V1));
  await page.route(`${DEV}/catalog/*.json`, async (route) => {
    const name = route.request().url().match(/catalog\/(.+)\.json/)[1];
    asked.push({ name, drawn: await page.evaluate(() => window.drawn === true) });
    await route.fulfill({ status: 200, json: FILES[name], ...answer(name) });
  });
  await showPart(page, { 'CatalogProvider, useCatalog': '/src/core/catalog.tsx', App: '/src/App.tsx' }, `h(CatalogProvider, null,
    h(function Probe() {
      const c = useCatalog();
      window.catalog = c;
      (window.seen ??= []).push(c.status);
      return h('output', null, c.status);
    }),
    h(function Training() {
      requestAnimationFrame(() => { window.drawn = true; });
      return h(App);
    }))`);
  return asked;
}
const status = (page, name) => expect(page.locator('#part output')).toHaveText(name);
const read = (page) => page.evaluate(() => {
  const c = window.catalog;
  return { exercises: c.exercises.length, byId: c.byId.size, squat: c.byId.get('barbell-squat')?.name.en ?? null, muscles: c.muscles.length, groups: c.groups.length, figure: c.figure?.front.width ?? null };
});
const NOTHING = { exercises: 0, byId: 0, squat: null, muscles: 0, groups: 0, figure: null };

test('S-CORE-035-1 /catalog/exercises.json answers 500: status "failed"; Today is shown and a session can be logged', async ({ page }) => {
  let broken = true;
  await show(page, (name) => (broken && name === 'exercises' ? { status: 500, json: {} } : undefined));
  await status(page, 'failed');
  expect(await read(page)).toEqual(NOTHING);
  await expect(page.getByText('In progress', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Continue session' }).click();
  await page.getByRole('button', { name: 'Done, log Squat' }).click();
  await expect(page.getByText('“Squat” logged.')).toBeVisible();
  broken = false;
  await page.evaluate(() => { window.seen = []; window.catalog.retry(); });
  await status(page, 'ready');
  expect(await page.evaluate(() => window.seen[0])).toBe('loading');
  expect((await read(page)).squat).toBe('Squat');
});

test('S-CORE-035-1 a file that is no JSON or not in the form of the catalogue fails too', async ({ page }) => {
  await show(page, (name) => (name === 'figure' ? { json: undefined, body: '<!doctype html>' } : undefined));
  await status(page, 'failed');
  await page.unrouteAll();
  await show(page, (name) => (name === 'exercises' ? { json: [{ ...FILES.exercises[0], muscles: [{ id: 'quadriceps', share: 0.7 }] }] } : undefined));
  await status(page, 'failed');
  expect(await read(page)).toEqual(NOTHING);
});

test('S-CORE-035-2 three files: status "ready", byId.get("barbell-squat") is there', async ({ page }) => {
  const asked = await show(page);
  await status(page, 'ready');
  expect(await read(page)).toEqual({ exercises: 1, byId: 1, squat: 'Squat', muscles: 1, groups: 1, figure: 100 });
  expect(await page.evaluate(() => window.seen[0])).toBe('loading');
  expect(asked.map((a) => a.name).sort()).toEqual(['exercises', 'figure', 'muscles']);
  expect(asked.every((a) => a.drawn), 'after the first screen is drawn').toBe(true);
});
