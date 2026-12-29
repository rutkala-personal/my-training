// ATLAS-011: OwnHistory at the end of the exercise page, heading "Your history" ("Twoja historia"). Names stand in the agreed names of ExerciseScreen.tsx. It reads readSetsOf(db, exerciseId), db from useStore(), so old sets
// are in, too. The last five sessions (sessionId), newest first; each an <li>: day by dayLabel, then " · ", then the sets in their order without warm-ups. Sets that follow each other and are alike stand together:
// "4 × 8 × 80 kg", different ones are joined by ", ". Without kg "3 × 8"; seconds "3 × 45 s"; loadKind added "3 × 5 × +10 kg", assisted "3 × 5 × −20 kg" (the sign U+2212); per side "3 × 8 × 20 kg per side" ("na stronę").
// Polish numbers have a comma. Sets with fromLog: " · from v1" ("z v1") at the end. None: "You have not trained this yet" ("Jeszcze nie trenowane").
import { expect, test } from '../../shared/check.mjs';
import { setsOn } from '../../shared/rows.mjs';
import { showRoute } from '../../shared/screen.mjs';

export const PROVES = ['client/src/atlas/OwnHistory.tsx', 'client/src/atlas/ExerciseScreen.tsx'];
const show = (page, id, setRecords, options) => showRoute(page, 'ExerciseScreen', '/src/atlas/ExerciseScreen.tsx', { route: { screen: 'exercise', id }, rows: { put: { setRecords } }, ...options });
const rows = (page) => page.getByRole('listitem').filter({ hasText: / × / });

test('S-ATLAS-011-1 4 sets in plan A on 20 December, 3 sets in plan B on 22 December: two days, 22 December first', async ({ page }) => {
  await show(page, 'barbell-squat', [...setsOn(4, '2026-12-20', 'barbell-squat', { itemId: 'a', name: 'Squat' }), ...setsOn(3, '2026-12-22', 'barbell-squat', { itemId: 'b', name: 'Back squat', kg: 82.5 }), ...setsOn(2, '2026-12-23', 'pullups')]);
  await expect(rows(page)).toHaveText(['22 December · 3 × 8 × 82.5 kg', '20 December · 4 × 8 × 80 kg']);
  await expect(page.getByRole('heading', { name: 'Your history' })).toBeVisible();
});

test('S-ATLAS-011-1 five sessions, old ones too, and sets that differ', async ({ page }) => {
  const days = ['2024-02-01', '2026-01-10', '2026-12-21', '2026-12-24', '2026-12-26', '2026-12-28'];
  const sets = days.slice(1, 5).flatMap((day) => setsOn(1, day, 'pullups', { kg: null }));
  const last = setsOn(4, days[5], 'pullups', { kg: 10, loadKind: 'added', reps: 5 });
  last[0].kind = 'warmup';
  last[3].reps = 4;
  await show(page, 'pullups', [...setsOn(1, days[0], 'pullups', { kg: null }), ...sets, ...last]);
  await expect(rows(page)).toHaveText(['yesterday · 2 × 5 × +10 kg, 1 × 4 × +10 kg', '26 December · 1 × 8', '24 December · 1 × 8', '21 December · 1 × 8', '10 January · 1 × 8']);
});

test('S-ATLAS-011-2 fromLog "L1", 4 sets of 8 × 80 kg: "4 × 8 × 80 kg · from v1"', async ({ page }) => {
  await show(page, 'barbell-squat', setsOn(4, '2026-12-15', 'barbell-squat', { fromLog: 'L1' }));
  await expect(rows(page)).toHaveText(['15 December · 4 × 8 × 80 kg · from v1']);
  await show(page, 'pullups', []);
  await expect(page.getByText('You have not trained this yet')).toBeVisible();
});

test('S-ATLAS-011-1 seconds, help, per side, in Polish', async ({ page }) => {
  await show(page, 'pullups', [
    ...setsOn(3, '2026-12-20', 'pullups', { kg: 20, loadKind: 'assisted', reps: 5 }), ...setsOn(2, '2026-12-21', 'pullups', { kg: null, reps: null, sec: 45 }), ...setsOn(2, '2025-12-21', 'pullups', { kg: 22.5, perSide: true }),
  ], { language: 'pl' });
  await expect(rows(page)).toHaveText(['21 grudnia · 2 × 45 s', '20 grudnia · 3 × 5 × −20 kg', '21 grudnia 2025 · 2 × 8 × 22,5 kg na stronę']);
  await expect(page.getByRole('heading', { name: 'Twoja historia' })).toBeVisible();
});
