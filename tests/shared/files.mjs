// Files of the app for checks: choosing one, saving one, and what the phone has stored.
import { readFileSync } from 'node:fs';

export const V1_KEY = 'my-training:data:v1';
/** The made-up data of the first app as the file it exports: 3 plans, 7 exercises, 7 sessions, 9 logs, 24 sets, 4 notes. */
export async function v1File() {
  const { makeV1 } = await import('./v1-data.ts');
  return JSON.stringify({ app: 'my-training', kind: 'training-data', exportedAt: '2026-12-24T08:00:00.000Z', data: makeV1() });
}
/** Taps `button` (a locator) and chooses a file with this text. */
export async function choose(page, button, text, name = 'data.json') {
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), button.click()]);
  await chooser.setFiles({ name, mimeType: name.endsWith('.jpg') ? 'image/jpeg' : 'application/json', buffer: Buffer.from(text) });
}
/** Taps `button` and gives the file that is saved: { name, text }. */
export async function savedBy(page, button) {
  const [download] = await Promise.all([page.waitForEvent('download'), button.click()]);
  return { name: download.suggestedFilename(), text: readFileSync(await download.path(), 'utf8') };
}
/** Every row of the phone's own database: { <store>: rows }. window.store is that of showRoute. */
export const everything = (page) => page.evaluate(async () => {
  const { db } = window.store;
  return Object.fromEntries(await Promise.all([...db.objectStoreNames].map(async (s) => [s, await db.getAll(s)])));
});
/** A file of this app with these rows ({ <list>: rows }), as FILE-001 makes it. */
export const v2File = (rows, settings = {}) => JSON.stringify({
  app: 'my-training', version: 2, minReader: 2, exportedAt: '2026-12-29T08:00:00.000Z', beforeUpgrade: null,
  data: {
    version: 2, minReader: 2, user: { id: 'u', displayName: null, email: null, createdAt: '2026-12-01T10:00:00.000Z', updatedAt: '2026-12-01T10:00:00.000Z' },
    settings: { language: null, placeId: null, lastExportAt: null, startedAt: '2026-12-01T10:00:00.000Z', groupLines: {}, ...settings },
    ...Object.fromEntries(['sessionPlans', 'planItems', 'blocks', 'cycles', 'sessions', 'setRecords', 'notes', 'ownExercises', 'exerciseEdits', 'places', 'suggestions', 'swaps'].map((l) => [l, []])), ...rows,
  },
});
/** Brings a file into an app that was never opened, on its first page. */
export async function bring(page, text) {
  await page.getByRole('button', { name: 'Bring my data from the old app', exact: true }).click();
  await choose(page, page.getByRole('button', { name: 'Choose the file', exact: true }), text);
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
}
