// FILE-002: reading a file. readFile(text) returns { ok: true, data, beforeUpgrade, exportedAt, counts, from } or { ok: false, where }. exportedAt is that of the file, null where it has none. counts are { plans, exercises, sessions, logs, sets, notes }.
// v1 file: data is AppData made with the steps of client/src/core/upgrade (settings of emptyAppData), beforeUpgrade is the text of the file, counts are as in CORE-020: sets is the
// sum of the sets of its logs. v2 file: the wrapped file of FILE-001; exercises is the number of planItems, logs the number of different fromLog, or session and exercise where that is null;
// sets are the rows with setsGiven. where: "newer" for a v1 or v2 file this app is too old for, "damaged" for a v1 file with a fault, "too-big" above 60 MB (60 * 1024 * 1024
// characters), "file" for anything that is no file of my-training, or the place checkAppData names. compareUpgrade must find nothing, else where is its first difference.
import { expect, test } from '../../shared/check.mjs';

export const PROVES = ['client/src/files/import.ts'];
const AT = '2026-12-29T08:00:00.000Z';
const read = async (value) => (await import('../../../client/src/files/import.ts')).readFile(typeof value === 'string' ? value : JSON.stringify(value));
const v1 = async () => ({ app: 'my-training', kind: 'training-data', exportedAt: AT, data: (await import('../../shared/v1-data.ts')).makeV1() });
/** The same data as a file of this app, after one change. */
async function v2(change = () => {}) {
  const { data, beforeUpgrade } = await read(await v1());
  const file = { app: 'my-training', version: 2, minReader: 2, exportedAt: AT, data, beforeUpgrade };
  change(file);
  return file;
}
const COUNTS = { plans: 3, exercises: 7, sessions: 7, logs: 9, sets: 24, notes: 4 };
const no = (where) => ({ ok: false, where });

test('S-FILE-002-1 wrapped makeV1(): from "v1"; plans 3, exercises 7, sessions 7, logs 9, notes 4', async () => {
  const text = JSON.stringify(await v1());
  const answer = await read(text);
  expect(answer).toMatchObject({ ok: true, from: 'v1', counts: COUNTS, beforeUpgrade: text, exportedAt: AT });
  expect([answer.data.version, answer.data.sessionPlans.length, answer.data.setRecords.length, answer.data.places]).toEqual([2, 3, 25, []]);
  expect(await read((await v1()).data), 'the bare document').toMatchObject({ from: 'v1', exportedAt: null });
});

test('S-FILE-002-1 a file of this app', async () => {
  const file = await v2();
  expect(await read(file)).toEqual({ ok: true, from: 'v2', data: file.data, beforeUpgrade: file.beforeUpgrade, exportedAt: AT, counts: COUNTS });
  expect((await read(await v2((f) => { f.beforeUpgrade = null; }))).beforeUpgrade).toBe(null);
  const more = await read(await v2((f) => { for (const n of [1, 2]) f.data.setRecords.push({ ...f.data.setRecords[0], id: `new-${n}`, setNo: n, fromLog: null, setsGiven: true }); }));
  expect([more.counts.logs, more.counts.sets]).toEqual([10, 26]);
});

test('S-FILE-002-2 setRecords[3].kg = "80": {ok: false, where: "setRecords 3 kg"}', async () => {
  expect(await read(await v2((f) => { f.data.setRecords[3].kg = '80'; }))).toEqual(no('setRecords 3 kg'));
  const broken = await v1();
  broken.data.logs[0].itemId = 'x';
  expect(await read(broken)).toEqual(no('damaged'));
});

test('S-FILE-002-2 newer, foreign and too big files', async () => {
  const newer = (minReader) => (f) => { Object.assign(f, { version: 3, minReader }); Object.assign(f.data, { version: 3, minReader }); };
  expect(await read(await v2(newer(3)))).toEqual(no('newer'));
  expect((await read(await v2(newer(2)))).ok, 'a newer file that this app may read').toBe(true);
  for (const other of ['', 'no json', '[]', 'null', '{}', { app: 'other', version: 2, data: {} }]) expect(await read(other), JSON.stringify(other)).toEqual(no('file'));
  expect(await read(' '.repeat(60 * 1024 * 1024 + 1))).toEqual(no('too-big'));
});
