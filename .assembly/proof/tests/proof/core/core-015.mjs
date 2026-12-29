// CORE-015: readV1(text) reads a v1 document, bare or inside an export file {app, data}. Order of the answers:
// no JSON, no object, an `app` other than "my-training", or no number `version`: "not-v1". Version above 1: "newer".
// Version 1 that v1's own import (client/src/files/transfer.ts, parseImport) refuses: "damaged". Any other version: "not-v1".
// core may not import files, so the rules stand here again. The data comes back as parseImport gives it: a missing archivedAt becomes null.
import { expect, test } from '../../shared/check.mjs';

export const PROVES = ['client/src/core/upgrade/read-v1.ts'];
const v1 = async () => (await import('../../shared/v1-data.ts')).makeV1();
const read = async (value) => (await import('../../../client/src/core/upgrade/read-v1.ts')).readV1(typeof value === 'string' ? value : JSON.stringify(value));
const old = async (value) => (await import('../../../client/src/files/transfer.ts')).parseImport(JSON.stringify(value));
const no = (reason) => ({ ok: false, reason });
/** The document after one change. */
const changed = async (change) => {
  const data = await v1();
  change(data);
  return data;
};

test('S-CORE-015-1 {app: "my-training", data: makeV1()}: ok true, 9 logs', async () => {
  const data = await v1();
  const answer = await read({ app: 'my-training', data });
  expect([answer.ok, answer.data.logs.length]).toEqual([true, 9]);
  expect(answer).toEqual({ ok: true, data });
  expect(await read(data), 'the stored document').toEqual({ ok: true, data });
  const bare = await changed((d) => d.plans.concat(d.items).forEach((x) => x.archivedAt ?? delete x.archivedAt));
  expect(await read(bare)).toEqual({ ok: true, data: (await old(bare)).data });
});

test('S-CORE-015-2 logs[0].itemId = "x": {ok: false, reason: "damaged"}', async () => {
  expect(await read(await changed((d) => { d.logs[0].itemId = 'x'; }))).toEqual(no('damaged'));
});

test('S-CORE-015-2 what the import of v1 refuses is refused, what it takes is taken', async () => {
  const changes = {
    'a missing list': (d) => { delete d.notes; },
    'an unknown session': (d) => { d.logs[0].sessionId = 'x'; },
    'an unknown plan of an exercise': (d) => { d.items[0].planId = 'x'; },
    'an unknown plan of a session': (d) => { d.sessions[0].planId = 'x'; },
    'an unknown target of a note': (d) => { d.notes[0].targetId = 'x'; },
    'a session without a plan': (d) => { d.sessions[0].planId = null; },
    'reps 0': (d) => { d.items[0].reps = 0; },
    'reps as text': (d) => { d.logs[0].reps = '8'; },
    'half a set': (d) => { d.logs[0].sets = 1.5; },
    'a load of 82.5': (d) => { d.logs[0].weightKg = 82.5; },
    'a status nobody knows': (d) => { d.sessions[0].status = 'paused'; },
    'a day that does not exist': (d) => { d.sessions[0].plannedFor = '2026-02-30'; },
    'a time that is no time': (d) => { d.plans[0].createdAt = 'yesterday'; },
    'an empty name': (d) => { d.plans[0].name = ' '; },
    'a negative place': (d) => { d.items[0].order = -1; },
    'two plans with one id': (d) => { d.plans[1].id = d.plans[0].id; },
    'two logs with one id': (d) => { d.logs[1].id = d.logs[0].id; },
    'a user without an id': (d) => { d.user.id = ''; },
    'an empty note': (d) => { d.notes[0].text = ''; },
    'a field more': (d) => { d.plans[0].colour = 'red'; },
  };
  for (const [name, change] of Object.entries(changes)) {
    const data = await changed(change);
    const theirs = await old(data);
    expect(await read(data), name).toEqual(theirs.ok ? { ok: true, data: theirs.data } : no('damaged'));
  }
});

test('S-CORE-015-3 version 3: {ok: false, reason: "newer"}', async () => {
  expect(await read({ ...(await v1()), version: 3 })).toEqual(no('newer'));
  expect(await read({ app: 'my-training', data: { version: 2 } })).toEqual(no('newer'));
});

test('S-CORE-015-3 another file is not v1', async () => {
  const data = await v1();
  for (const other of ['', 'no json', '[]', 'null', '{}', '{"version":"1"}', '{"version":0}', { app: 'other', data }]) expect(await read(other), JSON.stringify(other).slice(0, 40)).toEqual(no('not-v1'));
});
