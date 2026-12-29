// BODY-006: which muscle a finger means. All names and types stand in the agreed names of the file. Inside several shapes the last one of the list wins,
// because it is drawn on top. Beside all shapes the distance counts to the border, to its lines and not only to its corners; exactly 24 screen pixels still count.
import { expect, test } from '../../shared/check.mjs';

export const PROVES = ['client/src/body/nearest.ts'];
const box = (id, x, y, w, h) => ({ id, rings: [[{ x, y }, { x: x + w, y }, { x: x + w, y: y + h }, { x, y: y + h }]] });
// Units of the figure: a small cuff left and right, an arm, a big back that lies under the cuffs.
const SHAPES = [box('latissimus-dorsi', 40, 40, 40, 60), box('rear-rotator-cuff', 30, 30, 6, 6), box('rear-rotator-cuff', 84, 30, 6, 6), box('biceps-brachii', 0, 40, 10, 40)];
const at = async (x, y, scale = 1, shapes = SHAPES) => (await import('../../../client/src/body/nearest.ts')).nearest({ x, y }, shapes, scale);

test('S-BODY-006-1 10 pixels beside the rear rotator cuff: "rear-rotator-cuff"', async () => {
  expect(await at(33, 20)).toBe('rear-rotator-cuff');
  expect(await at(100, 33), 'the right side has the same name').toBe('rear-rotator-cuff');
  expect(await at(33, 33), 'on it').toBe('rear-rotator-cuff');
});

test('S-BODY-006-1 under the finger comes before near', async () => {
  expect(await at(41, 41)).toBe('latissimus-dorsi');
  expect(await at(60, 70)).toBe('latissimus-dorsi');
  expect(await at(50, 50, 1, [...SHAPES, box('spinal-erectors', 48, 48, 6, 30)]), 'the one on top').toBe('spinal-erectors');
  expect(await at(100, 70), 'beside the middle of a long line').toBe('latissimus-dorsi');
});

test('S-BODY-006-1 a hole is not the muscle', async () => {
  const ring = { id: 'trapezius', rings: [box('', 0, 0, 100, 100).rings[0], box('', 20, 20, 60, 60).rings[0]] };
  expect(await at(10, 50, 1, [ring])).toBe('trapezius');
  expect(await at(50, 50, 1, [ring])).toBe(null);
});

test('S-BODY-006-2 60 pixels beside the arm: null', async () => {
  expect(await at(-60, 60)).toBe(null);
  expect(await at(5, 200)).toBe(null);
  expect(await at(0, 0, 1, [])).toBe(null);
});

test('S-BODY-006-2 24 pixels of the screen, however big the figure is drawn', async () => {
  expect([await at(-24, 60), await at(-24.5, 60)]).toEqual(['biceps-brachii', null]);
  expect([await at(-11, 60, 2), await at(-13, 60, 2), await at(-40, 60, 0.5)]).toEqual(['biceps-brachii', null, 'biceps-brachii']);
});
