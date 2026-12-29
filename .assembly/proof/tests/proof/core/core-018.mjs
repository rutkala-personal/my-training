// CORE-018: compareUpgrade(v1, data) returns string[]. The words are "<kind> <id> is missing", "<kind> <id> is too many" for one that v1 does not have,
// and "log <id> differs" when its sums differ. The kinds are plan, exercise, session, note and log, in this order; within a kind the order of v1, then those too many.
// A log is found by fromLog. The sums of a log of v1: sets (none given counts as one row), sets × reps, and sets × weightKg; those of the
// rows: their number, their reps and their kg. null counts as 0. Rows whose fromLog is null are no log and are left alone.
import { expect, test } from '../../shared/check.mjs';

export const PROVES = ['client/src/core/upgrade/compare.ts'];
const compare = async (v1, data) => (await import('../../../client/src/core/upgrade/compare.ts')).compareUpgrade(v1, data);
const row = (log, n) => ({ id: `${log.id}-${n}`, fromLog: log.id, sessionId: log.sessionId, itemId: log.itemId, reps: log.reps, kg: log.weightKg, setsGiven: log.sets !== null });
/** makeV1() with the ids L1 to L9 for its logs, and what of the upgrade is compared. */
async function both() {
  const v1 = (await import('../../shared/v1-data.ts')).makeV1();
  const renamed = new Map(v1.logs.map((l, i) => [l.id, `L${i + 1}`]));
  for (const l of v1.logs) l.id = renamed.get(l.id);
  for (const n of v1.notes) n.targetId = renamed.get(n.targetId) ?? n.targetId;
  const same = (list) => list.map((x) => ({ id: x.id }));
  const data = { sessionPlans: same(v1.plans), planItems: same(v1.items), sessions: same(v1.sessions), notes: same(v1.notes), setRecords: v1.logs.flatMap((l) => Array.from({ length: l.sets ?? 1 }, (_, n) => row(l, n + 1))) };
  return { v1, data };
}
const after = async (change) => {
  const { v1, data } = await both();
  change(data, v1);
  return compare(v1, data);
};

test('S-CORE-018-1 makeV1() and its upgrade: []', async () => {
  expect(await after(() => {})).toEqual([]);
  expect(await after((d) => { d.setRecords.reverse(); d.planItems.reverse(); }), 'the order does not count').toEqual([]);
  expect(await after((d) => { d.setRecords.push({ id: 'new', fromLog: null, reps: 5, kg: 50 }); })).toEqual([]);
});

test('S-CORE-018-2 the rows of log L4 are missing: ["log L4 is missing"]', async () => {
  expect(await after((d) => { d.setRecords = d.setRecords.filter((r) => r.fromLog !== 'L4'); })).toEqual(['log L4 is missing']);
});

test('S-CORE-018-2 every other loss is named', async () => {
  const lost = await after((d, v1) => {
    v1.plans[0].id = 'P'; v1.items[0].id = 'I'; v1.sessions[0].id = 'S'; v1.notes[0].id = 'N';
    d.sessionPlans[0].id = 'P'; d.planItems[0].id = 'I'; d.sessions[0].id = 'S'; d.notes[0].id = 'N';
    for (const list of ['sessionPlans', 'planItems', 'sessions', 'notes']) d[list].shift();
  });
  expect(lost).toEqual(['plan P is missing', 'exercise I is missing', 'session S is missing', 'note N is missing']);
  expect(await after((d) => { d.planItems.push({ id: 'X' }); d.setRecords.push({ id: 'Y-1', fromLog: 'Y', reps: 1, kg: 1 }); })).toEqual(['exercise X is too many', 'log Y is too many']);
});

test('S-CORE-018-2 a log with other sums is named', async () => {
  const set = (more) => (d, v1) => {
    Object.assign(v1.logs[0], { sets: 3, reps: 8, weightKg: 80 });
    d.setRecords = [...[1, 2, 3].map((n) => row(v1.logs[0], n)), ...d.setRecords.filter((r) => r.fromLog !== 'L1')];
    more(d.setRecords);
  };
  expect(await after(set(() => {}))).toEqual([]);
  expect(await after(set((rows) => { rows.shift(); }))).toEqual(['log L1 differs']);
  expect(await after(set((rows) => { rows[1].reps = 7; }))).toEqual(['log L1 differs']);
  expect(await after(set((rows) => { rows[2].kg = null; }))).toEqual(['log L1 differs']);
});
