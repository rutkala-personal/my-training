// CORE-008: a made-up v1 document with every kind of record. makeV1() returns a TrainingData of client/src/core/model.ts.
// "Deleted" and "removed" mean the archive fields of that model. A log "without a number of sets" has sets null.
// The two active plans are "Upper" and "Lower"; "Upper" has a finished session with logs. The session in progress is of "Lower", whose first
// exercise is "Squat"; it was started on 2026-12-29 at 09:30 UTC. Nothing else in the data is later.
// The file is also run by programs, so its imports from client/src are types only.
import { expect, test } from '../../shared/check.mjs';

export const PROVES = ['tests/shared/v1-data.ts'];
const load = async () => (await import('../../shared/v1-data.ts')).makeV1;
const read = async () => (await import('../../../client/src/files/transfer.ts')).parseImport;
const active = (x) => x.archivedAt == null;

test('S-CORE-008-1 parseImport(JSON.stringify(makeV1())): ok true; plans 3, items 7, sessions 7, logs 9, notes 4', async () => {
  const [makeV1, parseImport] = [await load(), await read()];
  const answer = parseImport(JSON.stringify(makeV1()));
  expect(answer.ok, answer.error).toBe(true);
  const d = answer.data;
  expect(`plans ${d.plans.length}, items ${d.items.length}, sessions ${d.sessions.length}, logs ${d.logs.length}, notes ${d.notes.length}`).toBe('plans 3, items 7, sessions 7, logs 9, notes 4');
  expect(d).toEqual(makeV1());
});

test('S-CORE-008-1 every kind of record is there', async () => {
  const { plans, items, sessions, logs, notes, user } = (await load())();
  expect([plans.filter(active).length, items.filter(active).length]).toEqual([2, 6]);
  expect(new Set(items.filter((i) => i.name === 'Squat').map((i) => i.planId)).size).toBe(2);
  const targets = (i) => [i.sets, i.reps, i.weightKg, i.timeSec, i.restSec].map((v) => v !== null);
  expect(items.filter((i) => `${targets(i)}` === 'false,false,false,true,false').length, 'only seconds').toBe(1);
  expect(items.filter((i) => !targets(i).includes(true)).length, 'without targets').toBe(1);
  const count = (status) => sessions.filter((s) => s.status === status).length;
  expect(['planned', 'in-progress', 'finished', 'interrupted', 'missed'].map(count)).toEqual([1, 1, 3, 1, 1]);
  const finished = new Set(sessions.filter((s) => s.status === 'finished').map((s) => s.id));
  expect(logs.every((l) => finished.has(l.sessionId))).toBe(true);
  expect(logs.filter((l) => l.sets === null).length, 'a log without a number of sets').toBe(1);
  expect(logs.reduce((sum, l) => sum + (l.sets ?? 0), 0)).toBe(24);
  expect(notes.map((n) => n.targetType).sort()).toEqual(['item', 'log', 'plan', 'session']);
  expect(user.email, 'no address of a person').toBe(null);
  const plan = (name) => plans.find((p) => p.name === name && active(p))?.id;
  expect(sessions.some((s) => s.status === 'finished' && s.planId === plan('Upper') && logs.some((l) => l.sessionId === s.id)), 'Upper has history').toBe(true);
  const now = sessions.find((s) => s.status === 'in-progress');
  expect([now.planId, now.startedAt]).toEqual([plan('Lower'), '2026-12-29T09:30:00.000Z']);
  expect(items.filter((i) => i.planId === now.planId && active(i)).sort((a, b) => a.order - b.order)[0].name).toBe('Squat');
});

test('S-CORE-008-2 makeV1() and makeV1(): deep equal', async () => {
  const makeV1 = await load();
  const [a, b] = [makeV1(), makeV1()];
  expect(a).toEqual(b);
  a.plans.length = 0; // each call gives its own copy
  expect(makeV1()).toEqual(b);
});
