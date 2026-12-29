// BODY-010: load on the page of a muscle, one line below its name: "<n> hard sets in <7 or 28> days · trained <when>". n is the load of this muscle by loadOf(hardSets(records of the period), ...), with the shares of
// resolve(). The period ends today and holds 7 or 28 days with today. Two buttons with aria-pressed, "7 days" and "28 days"; 7 at the start. <when> is the newest day with a hard set of an exercise
// that has this muscle with a share above 0, also before the period: "today", "yesterday", "2 days ago". Without such a day the whole line is "Not trained yet"; until allLoaded is true, the part behind " · " is left out then.
// Polish: "1 ciężka seria", "3 ciężkie serie", "8 ciężkich serii w 7 dni · trening 2 dni temu" ("dziś", "wczoraj"), "Jeszcze nie trenowane", "7 dni", "28 dni". One set: "1 hard set in 7 days". Parts of sets: "1.5", "1,5".
import { expect, test } from '../../shared/check.mjs';
import { setsOn } from '../../shared/rows.mjs';
import { showRoute } from '../../shared/screen.mjs';

export const PROVES = ['client/src/body/MuscleScreen.tsx'];
const show = (page, id, setRecords = [], options = {}) => showRoute(page, 'MuscleScreen', '/src/body/MuscleScreen.tsx', { route: { screen: 'muscle', id }, rows: { put: { setRecords } }, ...options });
const says = (page, text) => expect(page.getByText(text, { exact: true })).toBeVisible();
const LAT = 'latissimus-dorsi';

test('S-BODY-010-1 sets on 2026-12-27, today 2026-12-29: "8 hard sets in 7 days · trained 2 days ago"', async ({ page }) => {
  const sets = [...setsOn(5, '2026-12-27', 'pullups'), ...setsOn(3, '2026-12-23', 'seated-cable-rows'), ...setsOn(4, '2026-12-22', 'pullups'), ...setsOn(2, '2026-12-02', 'inverted-row'), ...setsOn(6, '2026-12-01', 'pullups'), ...setsOn(2, '2026-12-28', 'pullups', { kind: 'warmup' })];
  await show(page, LAT, sets);
  await says(page, '8 hard sets in 7 days · trained 2 days ago');
  await expect(page.getByRole('button', { name: '7 days', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: '28 days', exact: true }).click();
  await says(page, '13 hard sets in 28 days · trained 2 days ago');
  await expect(page.getByRole('button', { name: '28 days', exact: true })).toHaveAttribute('aria-pressed', 'true');
});

test('S-BODY-010-1 today, yesterday, long ago, and in Polish', async ({ page }) => {
  await show(page, 'biceps-brachii', setsOn(3, '2026-12-28', 'pullups'), { language: 'pl' });
  await says(page, '1,5 ciężkich serii w 7 dni · trening wczoraj');
  await show(page, LAT, setsOn(1, '2026-12-29', 'pullups'));
  await says(page, '4 hard sets in 7 days · trained today');
  await show(page, 'mid-chest', setsOn(1, '2026-10-01', 'dumbbell-bench-press'));
  await says(page, '0 hard sets in 7 days · trained 89 days ago');
  await show(page, 'rectus-femoris', setsOn(1, '2026-12-25', 'barbell-squat'));
  await says(page, '1 hard set in 7 days · trained 4 days ago');
});

test('S-BODY-010-2 open muscle neck: "Not trained yet"', async ({ page }) => {
  await show(page, 'neck', setsOn(4, '2026-12-27', 'pullups'));
  await says(page, 'Not trained yet');
  await show(page, 'biceps-femoris', setsOn(4, '2026-12-27', 'barbell-squat'));
  await says(page, 'Not trained yet');
  await expect(page.getByText('hard set')).toHaveCount(0);
});

test('S-BODY-010-2 it waits for all sets before it says so', async ({ page }) => {
  await show(page, LAT, setsOn(1, '2024-03-01', 'pullups'));
  await page.addInitScript(() => new MutationObserver(() => { (window.said ??= []).push(document.body?.innerText ?? ''); }).observe(document, { childList: true, subtree: true, characterData: true }));
  await showRoute(page, 'MuscleScreen', '/src/body/MuscleScreen.tsx', { route: { screen: 'muscle', id: LAT }, early: true });
  await says(page, '0 hard sets in 7 days · trained 1033 days ago');
  expect(await page.evaluate(() => window.said.some((t) => t.includes('Not trained yet')))).toBe(false);
  expect(await page.evaluate(() => window.said.some((t) => t.includes('Latissimus dorsi'))), 'the page was there early').toBe(true);
});
