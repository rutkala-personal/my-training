// TODAY-006: an interrupted session steps back. todayView(data, today) gives every kind the field `older`: null, or the newest interrupted session, when a session finished later than it ended (finishedAt of both; startedAt, then createdAt, where that is
// null). Then the kind "interrupted" is skipped and the next one in today's order leads. Without a later one it still leads and older is null; a session in progress leads as before, with older null. TodayScreen shows it below the next step:
// "“Lower” was interrupted on 21 December" (dayLabel of core/day.ts; without "on" for "today" and "yesterday") with the button "Resume", which does what "Resume session" does.
import { expect, test } from '../../shared/check.mjs';
import { planItem, session, sessionPlan } from '../../shared/rows.mjs';
import { inPhone, showApp } from '../../shared/screen.mjs';

export const PROVES = ['client/src/today/nextSession.ts', 'client/src/today/TodayScreen.tsx'];
const monday = session('mon', '2026-12-21', { status: 'interrupted' }), wednesday = session('wed', '2026-12-23', { planId: 'plan-b' });
const thursday = session('thu', '2026-12-24', { status: 'planned', plannedFor: '2026-12-24', startedAt: null, finishedAt: null, planId: 'plan-b' });
const plans = { sessionPlans: [sessionPlan('plan-a', 'Lower'), sessionPlan('plan-b', 'Upper')], planItems: [planItem('i1', 'Squat', 'barbell-squat'), planItem('i2', 'Pull', 'pullups', { planId: 'plan-b' })] };
const view = async (sessions, today = '2026-12-24') => {
  const v1 = { version: 1, user: {}, plans: plans.sessionPlans, items: plans.planItems, sessions, logs: [], notes: [] };
  const { kind, session: leads, older } = (await import('../../../client/src/today/nextSession.ts')).todayView(v1, today);
  return [kind, leads?.id, older?.id ?? older];
};

test('S-TODAY-006-1 planned for Thursday: kind "planned-today", older is Monday\'s session', async () => {
  expect(await view([monday, wednesday, thursday])).toEqual(['planned-today', 'thu', 'mon']);
  expect(await view([monday, wednesday])).toEqual(['repeat-last', 'wed', 'mon']);
  expect(await view([monday, wednesday, { ...thursday, status: 'in-progress', startedAt: '2026-12-24T10:00:00.000Z' }])).toEqual(['in-progress', 'thu', null]);
  expect(await view([session('old', '2026-12-14', { status: 'interrupted' }), monday, wednesday, thursday]), 'the newest of them').toEqual(['planned-today', 'thu', 'mon']);
});

test('S-TODAY-006-2 no newer session: kind "interrupted"', async () => {
  expect(await view([monday, thursday])).toEqual(['interrupted', 'mon', null]);
  expect(await view([monday, session('before', '2026-12-20'), thursday])).toEqual(['interrupted', 'mon', null]);
  expect(await view([thursday])).toEqual(['planned-today', 'thu', null]);
});

test('S-TODAY-006-1 the line on Today', async ({ page }) => {
  await showApp(page, { rows: { ...plans, sessions: [monday, wednesday] } });
  await expect(page.getByRole('button', { name: 'Repeat last session Upper' })).toBeVisible();
  await expect(page.getByText('“Lower” was interrupted on 21 December')).toBeVisible();
  await page.getByRole('button', { name: 'Resume', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Squat', level: 1 })).toBeVisible();
  expect((await inPhone(page, 'sessions')).find((s) => s.id === 'mon').status).toBe('in-progress');
});
