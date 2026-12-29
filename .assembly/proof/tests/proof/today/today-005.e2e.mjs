// TODAY-005: Today. From top to bottom: the next step as it is; SessionBody of the plan exercises of its session (kinds with a session whose plan still has exercises; not archived ones only), from the store; LinkNote; ExportLine; SignInNote; the heading
// "Files" (h2, "Pliki") with FilesPanel, KeepNote, BringBack, EraseAll; AccountCard of client/src/account; two buttons "Places" and "Sources and licences" ("Miejsca", "Źródła i licencje"), which open { screen: "places" | "credits", from: "today" };
// "Saved on this phone. Works offline." Each part but the next step stands in a PartBoundary of its own with a name ("Body", "Files" ...), so a broken one takes nothing else away.
import { expect, test } from '../../shared/check.mjs';
import { planItem, session, sessionPlan, target } from '../../shared/rows.mjs';
import { showApp } from '../../shared/screen.mjs';

export const PROVES = ['client/src/today/TodayScreen.tsx'];
const four = [1, 2, 3, 4].map((n) => target(`t${n}`));
const planned = session('s1', '2026-12-29', { status: 'planned', plannedFor: '2026-12-29', startedAt: null, finishedAt: null });
const rows = { sessionPlans: [sessionPlan('plan-a', 'Lower'), sessionPlan('plan-b', 'Upper')], sessions: [planned],
  planItems: [planItem('i1', 'Squat', 'barbell-squat', { targets: four }), planItem('i2', 'One', null, { order: 1 }), planItem('i3', 'Two', null, { order: 2 }), planItem('i4', 'Pull', 'pullups', { planId: 'plan-b' }), planItem('i5', 'Gone', 'dumbbell-bench-press', { order: 3, archivedAt: '2026-12-02T10:00:00.000Z' })] };
const line = (page, text) => page.getByRole('listitem').filter({ hasText: text }).last();
const button = (page, name) => page.getByRole('button', { name, exact: true });
const top = async (locator) => (await locator.boundingBox()).y;

test('S-TODAY-005-1 plan with squat 4 sets: "Quadriceps 4" below the next step', async ({ page }) => {
  await showApp(page, { rows });
  await expect(line(page, 'Quadriceps · 4 sets')).toBeVisible();
  await expect(line(page, 'Lats')).toHaveCount(0);
  await expect(page.getByText('Mid chest')).toHaveCount(0);
  const [step, body] = [await top(button(page, 'Start session')), await top(line(page, 'Quadriceps · 4 sets'))];
  expect(step).toBeLessThan(body);
});

test('S-TODAY-005-2 2 with exerciseId null: "2 exercises are not on the body map"', async ({ page }) => {
  await showApp(page, { rows });
  const note = page.getByText('2 exercises are not on the body map', { exact: true });
  await expect(note).toBeVisible();
  const order = [line(page, 'Quadriceps · 4 sets'), note, page.getByRole('heading', { name: 'Files', level: 2 }), button(page, 'Export'), button(page, 'Erase everything'), page.getByText('Not signed in'), button(page, 'Places'), button(page, 'Sources and licences')];
  const at = [];
  for (const part of order) { await expect(part).toBeVisible(); at.push(await top(part)); }
  expect(at).toEqual([...at].sort((a, b) => a - b));
  await button(page, 'Places').click();
  await expect(page.getByRole('heading', { name: 'Places', level: 1 })).toBeVisible();
  await button(page, 'Back').click();
  await button(page, 'Sources and licences').click();
  await expect(page.getByRole('heading', { name: 'Sources and licences' })).toBeVisible();
});

test('S-TODAY-005-1 without a next session there is no body', async ({ page }) => {
  await showApp(page, { rows: { ...rows, sessions: [] } });
  await expect(page.getByRole('heading', { name: 'No session planned' })).toBeVisible();
  await expect(page.getByText('2 exercises are not on the body map')).toBeVisible();
  await expect(page.locator('path[data-muscle]')).toHaveCount(0);
});

test('S-TODAY-005-2 a part that breaks', async ({ page }) => {
  await page.route('**/src/atlas/LinkNote.tsx*', (route) => route.fulfill({ contentType: 'text/javascript', body: `export function LinkNote() { throw new Error('broken'); }` }));
  await showApp(page, { rows, settings: { language: 'pl' } });
  await expect(page.getByText('Nie można pokazać tej części.')).toBeVisible();
  await expect(button(page, 'Start session')).toBeVisible();
  await expect(line(page, 'Czworogłowe uda · 4 serie')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Pliki', level: 2 })).toBeVisible();
  await expect(button(page, 'Miejsca')).toBeVisible();
});
