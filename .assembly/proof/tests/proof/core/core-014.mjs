// CORE-014: reading (agreed names of client/src/core/db/open.ts and model.ts). Days are YYYY-MM-DD; both ends of readSets are in it.
// Set records come sorted by day, within a day by id; other lists by their key. readBase takes the records from 56 days before today on, later days too.
// readOlder(db, today, year) gives the records of that year from before those days. user, settings and version come from the store meta;
// what is missing there comes from emptyAppData. readAll(db) is AppData with every record. All take the open database and give a promise.
import 'fake-indexeddb/auto';
import { expect, test } from '../../shared/check.mjs';

export const PROVES = ['client/src/core/db/read.ts'];
const TODAY = '2026-12-29';
const PER_DAY = 16;
const DAYS = 3640; // ten years of 52 weeks: 58,240 sets
const dayBefore = (n) => new Date(Date.UTC(2026, 11, 29 - n)).toISOString().slice(0, 10);
const record = (n) => ({ id: `r${String(n).padStart(6, '0')}`, sessionId: 's', itemId: n % 2 ? 'plan-a-squat' : 'plan-b-squat', exerciseId: n % 8 < 2 ? 'barbell-squat' : n % 8 < 7 ? `e${n % 8}` : null, day: dayBefore(Math.floor(n / PER_DAY)) });
let made;
/** The database with ten years of sets, made once. */
const ready = () => (made ??= (async () => {
  const read = await import('../../../client/src/core/db/read.ts');
  const db = await (await import('../../../client/src/core/db/open.ts')).openDatabase();
  const tx = db.transaction(['setRecords', 'weekSums', 'places', 'meta'], 'readwrite');
  const store = tx.objectStore('setRecords');
  for (let n = 0; n < DAYS * PER_DAY; n += 1) void store.put(record(n));
  for (const week of ['2016-01-04', '2026-12-28']) void tx.objectStore('weekSums').put({ key: `${week}/e2`, week, exerciseId: 'e2', hardSets: 3, kg: 100 });
  void tx.objectStore('places').put({ id: 'h1', name: 'Room', equipment: [] });
  void tx.objectStore('meta').put({ key: 'version', value: { version: 2, minReader: 2 } });
  void tx.objectStore('meta').put({ key: 'settings', value: { language: 'pl', placeId: 'h1', lastExportAt: null, startedAt: null, groupLines: { lats: 12 } } });
  await tx.done;
  return { db, read };
})());
const days = (rows) => [rows[0]?.day, rows.at(-1)?.day, rows.length];
const sorted = (rows) => rows.every((r, i) => i === 0 || `${rows[i - 1].day} ${rows[i - 1].id}` < `${r.day} ${r.id}`);

test('S-CORE-014-1 readSets(db, "2026-11-25", "2026-12-29"): every row has a day from 2026-11-25 to 2026-12-29', async () => {
  const { db, read } = await ready();
  const rows = await read.readSets(db, '2026-11-25', TODAY);
  expect(days(rows)).toEqual(['2026-11-25', TODAY, 35 * PER_DAY]);
  expect(sorted(rows)).toBe(true);
  expect(await read.readSets(db, '2027-01-01', '2027-01-31')).toEqual([]);
});

test('S-CORE-014-2 readBase(db, "2026-12-29"): no row before 2026-11-03', async () => {
  const { db, read } = await ready();
  const { data, weekSums } = await read.readBase(db, TODAY);
  expect(days(data.setRecords)).toEqual(['2026-11-03', TODAY, 57 * PER_DAY]);
  expect(weekSums.map((w) => w.week)).toEqual(['2016-01-04', '2026-12-28']);
  expect([data.version, data.minReader, data.settings.language, data.settings.groupLines, data.places.length]).toEqual([2, 2, 'pl', { lats: 12 }, 1]);
  expect([data.user.displayName, data.sessionPlans, data.swaps]).toEqual([null, [], []]);
});

test('S-CORE-014-2 the older sets, one year at a time, and all for the export', async () => {
  const { db, read } = await ready();
  const older = await read.readOlder(db, TODAY, 2026);
  expect(days(older)).toEqual(['2026-01-01', '2026-11-02', 306 * PER_DAY]);
  expect(days(await read.readOlder(db, TODAY, 2025))).toEqual(['2025-01-01', '2025-12-31', 365 * PER_DAY]);
  expect(await read.readOlder(db, TODAY, 2000)).toEqual([]);
  expect(await read.readOlder(db, '2026-01-10', 2026), 'the 56 days reach into the year before').toEqual([]);
  const all = await read.readAll(db);
  expect([all.setRecords.length, all.version, all.settings.placeId, all.notes]).toEqual([DAYS * PER_DAY, 2, 'h1', []]);
});

test('S-CORE-014-3 readSetsOf(db, "barbell-squat"): rows of plan A and plan B, oldest first', async () => {
  const { db, read } = await ready();
  const rows = await read.readSetsOf(db, 'barbell-squat');
  expect(rows.length).toBe((DAYS * PER_DAY) / 4);
  expect([...new Set(rows.map((r) => r.exerciseId))]).toEqual(['barbell-squat']);
  expect(new Set(rows.map((r) => r.itemId))).toEqual(new Set(['plan-a-squat', 'plan-b-squat']));
  expect(sorted(rows)).toBe(true);
});
