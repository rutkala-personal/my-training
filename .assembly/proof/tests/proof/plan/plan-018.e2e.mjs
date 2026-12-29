// PLAN-018: PlansScreen waits for the save. onCreatePlan, onUpdatePlan and onDeletePlan answer true, false or a promise of one of them. While a promise is open, the button that was tapped is
// disabled; a rejected promise counts as false. The form closes and its note comes only after true. All words stay as they are. Later issues let the screen read the store, too; it then still shows a plan that is only in its props.
import { expect, test } from '../../shared/check.mjs';
import { showOldScreen } from '../../shared/screen.mjs';

export const PROVES = ['client/src/plans/PlansScreen.tsx'];
const times = { createdAt: '2026-12-29T09:30:00.000Z', updatedAt: '2026-12-29T09:30:00.000Z' };
const DATA = { version: 1, user: { id: 'u', displayName: null, email: null, ...times }, plans: [{ id: 'p', name: 'Lower', ...times }], items: [{ id: 'i', planId: 'p', name: 'Squat', order: 0, sets: 4, reps: 8, weightKg: 80, timeSec: null, restSec: null, ...times }], sessions: [], logs: [], notes: [] };
const show = (page, answer) => showOldScreen(page, { PlansScreen: '/src/plans/PlansScreen.tsx' }, `(() => {
  window.calls = [];
  const say = (name) => () => { window.calls.push(name); return ${answer}; };
  return h(PlansScreen, { data: ${JSON.stringify(DATA)}, onCreatePlan: say('create'), onUpdatePlan: say('update'), onDeletePlan: say('delete'), onStartSession() {}, onContinueSession() {}, onResumeSession() {} });
})()`);
const LATER = (value) => `new Promise((done) => setTimeout(() => done(${value}), 1000))`;
const button = (page, name) => page.getByRole('button', { name, exact: true });
const calls = (page) => page.evaluate(() => window.calls);
const FAILED = 'The plan could not be saved on this phone. What you typed is still here — try saving again.';
async function fill(page) {
  await button(page, 'New plan').click();
  await page.getByRole('textbox', { name: 'Plan name' }).fill('Upper');
  await page.getByRole('textbox', { name: 'Exercise 1 name' }).fill('Press');
}

test('S-PLAN-018-1 Promise of false: the names in the fields and the message of today', async ({ page }) => {
  for (const answer of [LATER(false), 'Promise.reject(new Error("full"))', 'false']) {
    await show(page, answer);
    await fill(page);
    await button(page, 'Save plan').click();
    await expect(page.getByText(FAILED)).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Plan name' })).toHaveValue('Upper');
    await expect(page.getByRole('textbox', { name: 'Exercise 1 name' })).toHaveValue('Press');
    await expect(button(page, 'Save plan'), 'it can be tried again').toBeEnabled();
  }
});

test('S-PLAN-018-1 a save that takes a second and works, tapped twice', async ({ page }) => {
  await show(page, LATER(true));
  await fill(page);
  await button(page, 'Save plan').dblclick();
  await expect(button(page, 'Save plan')).toBeDisabled();
  await expect(page.getByText('“Upper” saved on this phone.')).toBeVisible();
  expect(await calls(page)).toEqual(['create']);
  await button(page, 'Edit plan Lower').click();
  await button(page, 'Save changes').dblclick();
  await expect(page.getByText('“Lower” updated.')).toBeVisible();
  expect(await calls(page)).toEqual(['create', 'update']);
});

test('S-PLAN-018-1 deleting waits too', async ({ page }) => {
  await show(page, LATER(false));
  await button(page, 'Edit plan Lower').click();
  await button(page, 'Delete plan Lower').click();
  await button(page, 'Yes, delete plan').dblclick();
  await expect(button(page, 'Yes, delete plan')).toBeDisabled();
  await expect(page.getByText('The plan could not be deleted on this phone. Try again.')).toBeVisible();
  expect(await calls(page)).toEqual(['delete']);
  await show(page, 'true');
  await button(page, 'Edit plan Lower').click();
  await button(page, 'Delete plan Lower').click();
  await button(page, 'Yes, delete plan').click();
  await expect(page.getByText('“Lower” deleted. Its history is kept.')).toBeVisible();
});
