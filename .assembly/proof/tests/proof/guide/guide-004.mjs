// GUIDE-004: the overlay of the first app goes. The new guide (guide/GuideScreen.tsx, guide/text.ts) stays.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from '../../shared/check.mjs';

export const PROVES = ['client/src/guide/GuideOverlay.tsx'];
const SRC = fileURLToPath(new URL('../../../client/src/', import.meta.url));

test('S-GUIDE-004-1 search client/src for "GuideOverlay": 0 hits', () => {
  const files = readdirSync(SRC, { recursive: true }).filter((f) => /\.(tsx?|css)$/.test(f));
  expect(files.filter((f) => f.includes('GuideOverlay') || readFileSync(join(SRC, f), 'utf8').includes('GuideOverlay'))).toEqual([]);
  expect(existsSync(join(SRC, 'guide/GuideScreen.tsx')), 'the new guide').toBe(true);
});
