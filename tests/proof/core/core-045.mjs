// CORE-045: days as texts YYYY-MM-DD. localDay(date) takes the day of the phone's own clock, not of UTC. addDays takes a negative n too.
// daysBetween(a, b) is how many days b is after a, negative when it is before. dayLabel(day, today, language) with "pl" or "en":
// "dziś", "wczoraj", "jutro" and "today", "yesterday", "tomorrow"; any other day is its number and month, "24 grudnia" and "24 December",
// with the year behind it when it is not the year of today: "24 grudnia 2025", "24 December 2025".
import { expect, test } from '../../shared/check.mjs';

process.env.TZ = 'Europe/Warsaw';
export const PROVES = ['client/src/core/day.ts'];
const load = () => import('../../../client/src/core/day.ts');

test('S-CORE-045-1 addDays("2027-03-28", 1): "2027-03-29"', async () => {
  const { addDays } = await load();
  expect(addDays('2027-03-28', 1)).toBe('2027-03-29');
  expect([addDays('2027-03-27', 1), addDays('2026-10-25', 1), addDays('2026-12-31', 1), addDays('2027-03-01', -1), addDays('2028-02-28', 1), addDays('2026-12-29', 0)])
    .toEqual(['2027-03-28', '2026-10-26', '2027-01-01', '2027-02-28', '2028-02-29', '2026-12-29']);
});

test('S-CORE-045-1 days between two days, across both changes of the clock', async () => {
  const { daysBetween } = await load();
  expect([daysBetween('2027-03-27', '2027-03-29'), daysBetween('2026-10-24', '2026-10-26'), daysBetween('2026-12-29', '2026-12-28'), daysBetween('2026-12-29', '2026-12-29'), daysBetween('2026-01-01', '2027-01-01')])
    .toEqual([2, 2, -1, 0, 365]);
});

test('S-CORE-045-1 the day of the phone, half an hour after midnight', async () => {
  const { localDay } = await load();
  expect(localDay(new Date('2026-12-28T23:30:00Z'))).toBe('2026-12-29');
  expect(localDay(new Date('2026-07-01T21:59:00Z'))).toBe('2026-07-01');
});

test('S-CORE-045-2 2026-12-28, today 2026-12-29: "wczoraj"', async () => {
  const { dayLabel } = await load();
  const at = (day, language) => dayLabel(day, '2026-12-29', language);
  expect([at('2026-12-28', 'pl'), at('2026-12-29', 'pl'), at('2026-12-30', 'pl')]).toEqual(['wczoraj', 'dziś', 'jutro']);
  expect([at('2026-12-28', 'en'), at('2026-12-29', 'en'), at('2026-12-30', 'en')]).toEqual(['yesterday', 'today', 'tomorrow']);
  expect([at('2026-12-24', 'pl'), at('2026-12-24', 'en'), at('2025-12-24', 'pl'), at('2025-12-24', 'en')]).toEqual(['24 grudnia', '24 December', '24 grudnia 2025', '24 December 2025']);
});
