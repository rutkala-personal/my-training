// TODAY-001: App on the new data. It shows toV1(data) and writes with apply(changeFrom(...)). Statuses: loading: LoadingState as today; no-database, too-new, upgrade-failed: RescueScreen alone, without tabs; ready without a plan, a session and
// settings.startedAt: FirstStart alone, without tabs. The answers of createPlan, updatePlan, deletePlan, saveLog, finishSession and interruptSession are promises. A save that fails changes nothing, keeps the screen, and shows role alert
// "Not saved. Try again" ("Nie zapisano. Spróbuj ponownie") above it, until something is saved; it takes the place of StorageError. A notice comes only after the save. TodayScreen has FilesPanel in place of FilesCard and no longer onImportData;
// "Saved on this phone. Works offline." stays. All other words and actions stay as in the first app. The screens may ask for old set records before allLoaded; then they show what is there.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { expect, test } from '../../shared/check.mjs';
import { planItem, session, sessionPlan } from '../../shared/rows.mjs';
import { inPhone, showApp } from '../../shared/screen.mjs';

export const PROVES = ['client/src/App.tsx', 'client/src/today/TodayScreen.tsx'];
const running = { sessionPlans: [sessionPlan('plan-a', 'Lower')], planItems: [planItem('i1', 'Squat', 'barbell-squat')], sessions: [session('s1', '2026-12-29', { status: 'in-progress', finishedAt: null })] };
const button = (page, name) => page.getByRole('button', { name, exact: true });
const tabs = (page) => page.getByRole('navigation', { name: 'Main' });
const refuseOnce = (page) => page.evaluate(() => {
  const real = IDBObjectStore.prototype.put;
  IDBObjectStore.prototype.put = () => { IDBObjectStore.prototype.put = real; throw new DOMException('full', 'QuotaExceededError'); };
});

test('S-TODAY-001-1 tests/proof/core/core-009.e2e.mjs: all passed', () => {
  test.setTimeout(120_000);
  const env = { ...process.env, CI: '' }; // it uses the programs that serve the pages now
  const done = spawnSync('node', ['tests/proof/core/core-009.e2e.mjs'], { cwd: fileURLToPath(new URL('../../../', import.meta.url)), encoding: 'utf8', env });
  expect([done.status, done.stdout.trim().split('\n').at(-1)], done.stdout).toEqual([0, '3 cases, 0 failed']);
});

test('S-TODAY-001-1 a session from start to end is in the new lists', async ({ page }) => {
  await showApp(page, { rows: { ...running, sessions: [] } });
  await tabs(page).getByRole('button', { name: /^Plans?$/ }).click();
  await button(page, 'Start session Lower').click();
  await button(page, 'Done, log Squat').click();
  await expect(page.getByText('“Squat” logged.')).toBeVisible();
  await button(page, 'Finish session').click();
  await button(page, 'Yes, finish session').click();
  await expect(page.getByText('“Lower” finished — 1 of 1 exercise logged.')).toBeVisible();
  const [done] = await inPhone(page, 'sessions');
  expect(done).toMatchObject({ planId: 'plan-a', status: 'finished', placeId: null });
  expect((await inPhone(page, 'setRecords')).map((r) => [r.sessionId, r.exerciseId, r.day])).toEqual([1, 2, 3].map(() => [done.id, 'barbell-squat', '2026-12-29']));
  expect((await inPhone(page, 'weekSums')).length).toBe(1);
});

test('S-TODAY-001-2 the database refuses once: "Not saved. Try again", then the log is stored', async ({ page }) => {
  await showApp(page, { rows: running });
  await button(page, 'Continue session').click();
  const reps = page.getByRole('textbox', { name: 'Reps done', exact: true });
  await reps.fill('7');
  await refuseOnce(page);
  await button(page, 'Done, log Squat').click();
  await expect(page.getByRole('alert').filter({ hasText: 'Not saved. Try again' })).toBeVisible();
  await expect(reps).toHaveValue('7');
  expect(await inPhone(page, 'setRecords')).toEqual([]);
  await button(page, 'Done, log Squat').click();
  await expect(page.getByText('“Squat” logged.')).toBeVisible();
  await expect(page.getByText('Not saved. Try again')).toHaveCount(0);
  expect((await inPhone(page, 'setRecords')).map((r) => r.reps)).toEqual([7, 7, 7]);
});

test('S-TODAY-001-1 a phone without data, and one that cannot open it', async ({ page }) => {
  await showApp(page);
  await expect(button(page, 'Bring my data from the old app')).toBeVisible();
  await expect(tabs(page)).toHaveCount(0);
  await button(page, 'Start new').click();
  await expect(page.getByRole('heading', { name: 'Today', level: 1 })).toBeVisible();
  await expect(button(page, 'Export')).toBeVisible();
  await expect(button(page, 'Import')).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Today', level: 1 }), 'it does not come again').toBeVisible();
  await page.evaluate(async () => { const db = await (await import('/src/core/db/open.ts')).openDatabase(); await db.put('meta', { key: 'version', value: { version: 4, minReader: 4 } }); db.close(); });
  await page.reload();
  await expect(page.getByText('This data comes from a newer version of the app. Nothing was changed.')).toBeVisible();
  await expect(tabs(page)).toHaveCount(0);
});
