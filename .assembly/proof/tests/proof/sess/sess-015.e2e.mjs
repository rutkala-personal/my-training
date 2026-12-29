// SESS-015: SessionScreen waits for the save. onSaveLog, onFinish and onInterrupt answer true, false or a promise of one of them. While a promise is open, the button that was tapped is disabled;
// a rejected promise counts as false. All words stay as they are. Later issues let the screen read the store, too; it then still shows a plan that is only in its props.
import { expect, test } from '../../shared/check.mjs';
import { showOldScreen } from '../../shared/screen.mjs';

export const PROVES = ['client/src/session/SessionScreen.tsx'];
const times = { createdAt: '2026-12-29T09:30:00.000Z', updatedAt: '2026-12-29T09:30:00.000Z' };
const numbers = { sets: 4, reps: 8, weightKg: 80, timeSec: null, restSec: null };
const SESSION = { id: 's', planId: 'p', status: 'in-progress', plannedFor: null, startedAt: times.createdAt, finishedAt: null, ...times };
const DATA = { version: 1, user: { id: 'u', displayName: null, email: null, ...times }, plans: [{ id: 'p', name: 'Lower', ...times }], items: ['Squat', 'Row'].map((name, order) => ({ id: name, planId: 'p', name, order, ...numbers, ...times })), sessions: [SESSION], logs: [], notes: [] };
/** Shows the screen; `answer` is the text of what every callback returns. */
async function show(page, answer) {
  await showOldScreen(page, { SessionScreen: '/src/session/SessionScreen.tsx' }, `(() => {
    window.calls = [];
    const say = (name) => (...args) => { window.calls.push(name); return ${answer}; };
    return h(SessionScreen, { data: ${JSON.stringify(DATA)}, session: ${JSON.stringify(SESSION)}, onSaveLog: say('log'), onFinish: say('finish'), onInterrupt: say('interrupt'), onBack() {} });
  })()`);
}
const LATER = (value) => `new Promise((done) => setTimeout(() => done(${value}), 1000))`;
const calls = (page) => page.evaluate(() => window.calls);
const button = (page, name) => page.getByRole('button', { name, exact: true });
const FAILED = 'The log could not be saved on this phone. What you typed is still here — try again.';

test('S-SESS-015-1 Promise of false: the values in the fields and the message of today', async ({ page }) => {
  for (const answer of [LATER(false), 'Promise.reject(new Error("full"))', 'false']) {
    await show(page, answer);
    const reps = page.getByRole('textbox', { name: 'Reps done' });
    await reps.fill('7');
    await button(page, 'Done, log Squat').click();
    await expect(page.getByText(FAILED)).toBeVisible();
    await expect(reps).toHaveValue('7');
    await expect(page.getByRole('heading', { name: 'Squat' })).toBeVisible();
    await expect(page.getByText('“Squat” logged.')).toHaveCount(0);
    await expect(button(page, 'Done, log Squat'), 'it can be tried again').toBeEnabled();
  }
});

test('S-SESS-015-2 two taps: onSaveLog called once', async ({ page }) => {
  await show(page, LATER(true));
  await button(page, 'Done, log Squat').dblclick();
  await expect(button(page, 'Done, log Squat')).toBeDisabled();
  await expect(page.getByText('“Squat” logged.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Row', level: 1 })).toBeVisible();
  expect(await calls(page)).toEqual(['log']);
  await show(page, 'true');
  await button(page, 'Done, log Squat').click();
  await expect(page.getByText('“Squat” logged.')).toBeVisible();
});

test('S-SESS-015-2 the end of a session waits too', async ({ page }) => {
  for (const [first, yes, name] of [['Finish session', 'Yes, finish session', 'finish'], ['Interrupt session', 'Yes, interrupt session', 'interrupt']]) {
    await show(page, LATER(false));
    await button(page, first).click();
    await button(page, yes).dblclick();
    await expect(button(page, yes)).toBeDisabled();
    await expect(page.getByText('That could not be saved on this phone.')).toHaveCount(0);
    await expect(page.getByText('That could not be saved on this phone.')).toBeVisible();
    expect(await calls(page)).toEqual([name]);
  }
});
