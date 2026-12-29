// CORE-019: judge(stored, app): stored is { version, minReader } or null when nothing is stored, app is the data version of the app (2).
// Data of v1 has a version and no minReader. The file exports the type Judgement of the four answers. That unknown fields are kept is the work
// of checkAppData (CORE-011); this function only answers.
import { expect, test } from '../../shared/check.mjs';

export const PROVES = ['client/src/core/upgrade/version.ts'];
const judge = async (stored) => (await import('../../../client/src/core/upgrade/version.ts')).judge(stored, 2);

test('S-CORE-019-1 stored {version 4, minReader 4}, app 2: "too-new"', async () => {
  expect(await judge({ version: 4, minReader: 4 })).toBe('too-new');
  expect(await judge({ version: 3, minReader: 3 })).toBe('too-new');
});

test('S-CORE-019-2 stored {version 3, minReader 2}, app 2: "open"', async () => {
  expect(await judge({ version: 3, minReader: 2 })).toBe('open');
  expect(await judge({ version: 2, minReader: 2 })).toBe('open');
});

test('S-CORE-019-1 older data and no data', async () => {
  expect(await judge({ version: 1 })).toBe('upgrade');
  expect(await judge({ version: 1, minReader: 1 })).toBe('upgrade');
  expect(await judge(null)).toBe('empty');
});
