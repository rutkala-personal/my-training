// CORE-010: the form of data version 2. All names and types stand in the agreed names of the file.
import { spawnSync } from 'node:child_process';
import { rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, test } from '../../shared/check.mjs';

export const PROVES = ['client/src/core/db/model.ts'];
const REPO = fileURLToPath(new URL('../../../', import.meta.url));
const NOW = '2026-12-29T08:00:00.000Z';
const LISTS = ['sessionPlans', 'planItems', 'blocks', 'cycles', 'sessions', 'setRecords', 'notes', 'ownExercises', 'exerciseEdits', 'places', 'suggestions', 'swaps'];
const make = async () => (await import('../../../client/src/core/db/model.ts')).emptyAppData;

test('S-CORE-010-1 emptyAppData("2026-12-29T08:00:00.000Z"): version 2, minReader 2, 12 empty lists, settings.language null', async () => {
  const emptyAppData = await make();
  const { user, ...rest } = emptyAppData(NOW);
  expect(rest).toEqual({
    version: 2, minReader: 2, ...Object.fromEntries(LISTS.map((l) => [l, []])),
    settings: { language: null, placeId: null, lastExportAt: null, startedAt: null, groupLines: {} },
  });
  expect(user).toEqual({ id: expect.stringMatching(/.+/), displayName: null, email: null, createdAt: NOW, updatedAt: NOW });
  const other = emptyAppData(NOW);
  expect(other.user.id).not.toBe(user.id);
  other.planItems.push({});
  expect(emptyAppData(NOW).planItems).toEqual([]); // each call gives its own lists
});

test('S-CORE-010-1 the types take these records and refuse wrong ones', () => {
  const probe = `${REPO}client/src/core/db/probe-010.ts`;
  writeFileSync(probe, `import type { AppData, Block, Cycle, PlanItem, Session, SetRecord, SetTarget } from './model';
const at = '${NOW}';
const target: SetTarget = { id: 't1', dropOf: null, kind: 'work', repsMin: 8, repsMax: 12, sec: null, kg: 80, rir: 2, tempo: '3-1-1-0', skipped: false };
const item: PlanItem = { id: 'i1', planId: 'p1', order: 0, name: 'Squat', exerciseId: null, keepUnlinked: false, targets: [target], setsGiven: true, loadKind: 'total', perSide: false, restSec: 120, group: null, roundRestSec: null, rule: { kind: 'double', stepKg: 2.5 }, archivedAt: null, createdAt: at, updatedAt: at };
const block: Block = { id: 'b1', name: 'Block', aim: 'growth', startDay: '2027-01-04', archivedAt: null };
const cycle: Cycle = { id: 'c1', blockId: 'b1', order: 0, days: 7, deload: true, slots: [{ day: 1, planId: 'p1', items: [{ ...item, id: 'i2', fromItemId: 'i1' }] }, { day: 3, planId: 'p1', items: null }] };
const session: Session = { id: 's1', planId: 'p1', status: 'in-progress', plannedFor: null, startedAt: at, finishedAt: null, createdAt: at, updatedAt: at, cycleId: 'c1', placeId: null, restEndsAt: null, planCopy: [item], ownItems: null };
const record: SetRecord = { id: 'r1', sessionId: 's1', itemId: 'i1', exerciseId: null, name: 'Squat', order: 0, setNo: 1, kind: 'work', dropOf: null, target, reps: 8, sec: null, kg: 80, rir: null, loadKind: 'total', perSide: false, restSec: 120, day: '2026-12-29', doneAt: at, fromLog: null, setsGiven: true, origin: 'plan' };
export const some: Pick<AppData, 'planItems' | 'blocks' | 'cycles' | 'sessions' | 'setRecords'> = { planItems: [item], blocks: [block], cycles: [cycle], sessions: [session], setRecords: [record] };
// @ts-expect-error a kind of set that does not exist
export const wrongKind: SetTarget = { ...target, kind: 'easy' };
// @ts-expect-error an aim that does not exist
export const wrongAim: Block = { ...block, aim: 'speed' };
// @ts-expect-error an origin that does not exist
export const wrongOrigin: SetRecord = { ...record, origin: 'v1' };
// @ts-expect-error data of version 1 is not this data
export const wrongVersion: AppData['version'] = 1;
`);
  try {
    expect(spawnSync('npx', ['--no-install', 'tsc', '--noEmit', '--pretty', 'false'], { cwd: REPO, encoding: 'utf8' }).stdout).toBe('');
  } finally {
    rmSync(probe);
  }
});
