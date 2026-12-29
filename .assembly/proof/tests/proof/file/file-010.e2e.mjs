// FILE-010: ExportLine has no props. Days are those of the phone (localDay). It offers an export when both hold: 14 days or more since the last export, or since the first session that was started when there was none; and a session with a startedAt
// later than the last export. Then it shows "Last export 15 days ago" or "Never exported", and the button "Export now", which calls exportAll of ./export and stores settings.lastExportAt. Else it shows only "Last export: 14 December"
// (dayLabel, "Last export: today") or, when nothing was ever exported, nothing. Polish: "Ostatni eksport 15 dni temu", "Jeszcze nie eksportowano", "Eksportuj teraz", "Ostatni eksport: 14 grudnia".
import { expect, test } from '../../shared/check.mjs';
import { savedBy } from '../../shared/files.mjs';
import { session } from '../../shared/rows.mjs';
import { showRoute } from '../../shared/screen.mjs';

export const PROVES = ['client/src/files/ExportLine.tsx'];
/** `last`: the day of the last export or null; `days`: days with a session. */
const show = (page, last, days, options) => showRoute(page, 'ExportLine', '/src/files/ExportLine.tsx', {
  route: { screen: 'today' }, settings: { lastExportAt: last && new Date(`${last}T18:00:00`).toISOString() }, rows: { put: { sessions: [...days.map((d) => session(`s-${d}`, d)), session('next', '2026-12-30', { status: 'planned', startedAt: null, finishedAt: null })] } }, ...options });
const says = (page, text) => expect(page.getByText(text, { exact: true })).toBeVisible();
const now = (page) => page.getByRole('button', { name: 'Export now', exact: true });

test('S-FILE-010-1 lastExportAt 2026-12-14, today 2026-12-29: "Last export 15 days ago" and "Export now"', async ({ page }) => {
  await show(page, '2026-12-14', ['2026-12-10', '2026-12-20']);
  await says(page, 'Last export 15 days ago');
  expect((await savedBy(page, now(page))).name).toBe('my-training-2026-12-29.json');
  await says(page, 'Last export: today');
  await expect(now(page)).toHaveCount(0);
});

test('S-FILE-010-1 the 14th day, and in Polish', async ({ page }) => {
  await show(page, '2026-12-15', ['2026-12-20'], { language: 'pl' });
  await says(page, 'Ostatni eksport 14 dni temu');
  await expect(page.getByRole('button', { name: 'Eksportuj teraz' })).toBeVisible();
});

test('S-FILE-010-2 lastExportAt null: "Never exported" and "Export now"', async ({ page }) => {
  await show(page, null, ['2026-12-01', '2026-12-04', '2026-12-07', '2026-12-10', '2026-12-13', '2026-12-16', '2026-12-19', '2026-12-22', '2026-12-25', '2026-12-28']);
  await says(page, 'Never exported');
  await expect(now(page)).toBeVisible();
});

test('S-FILE-010-2 a first session a few days ago: nothing yet', async ({ page }) => {
  await show(page, null, ['2026-12-20']);
  await page.waitForTimeout(300);
  await expect(page.locator('[data-status] > *')).toHaveCount(0);
});

test('S-FILE-010-3 no session since 2026-12-14: only the day of the last export', async ({ page }) => {
  await show(page, '2026-12-14', ['2026-12-10']);
  await says(page, 'Last export: 14 December');
  await expect(now(page)).toHaveCount(0);
});

test('S-FILE-010-3 an export a short time ago', async ({ page }) => {
  await show(page, '2026-12-24', ['2026-12-26'], { language: 'pl' });
  await says(page, 'Ostatni eksport: 24 grudnia');
  await expect(page.getByRole('button')).toHaveCount(0);
});
