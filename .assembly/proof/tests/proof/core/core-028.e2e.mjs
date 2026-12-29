// CORE-028: the colours of zohelo. The values, light then dark (02_ARCH.md, Colours):
// --bg #F4F7F9 #111315   --surface #FFFFFF #181B1E   --border #E2E8F0 #2A2F34   --text #24292E #E8EAED   --dim #5D636B #A2A9B2
// --accent #2C6E76 #5FB3BC   --on-accent #FFFFFF #111315   --bar #3B8B94 #5FB3BC   --warn #B45309 #F2C14E
// --load-0 to --load-5: #E2E8F0 #C5E3E7 #9BD0D7 #5BAFBA #3B8B94 #1C5A61, dark #2A2F34 #1F474D #2C6E76 #3F8F98 #5FB3BC #A6DEE3
// --danger, --on-danger and --radius keep their values. --less-1 and --more-1 are the weaker step, -2 the stronger one; all four differ.
// body gets the padding env(safe-area-inset-top), -right, -bottom, -left.
import { readFileSync } from 'node:fs';
import { expect, test } from '../../shared/check.mjs';
import { showPart } from '../../shared/part.mjs';

export const PROVES = ['client/src/theme.css'];
const NAMES = ['--bg', '--surface', '--border', '--text', '--dim', '--accent', '--on-accent', '--bar', '--warn', '--load-0', '--load-1', '--load-2', '--load-3', '--load-4', '--load-5'];
const LIGHT = '#F4F7F9 #FFFFFF #E2E8F0 #24292E #5D636B #2C6E76 #FFFFFF #3B8B94 #B45309 #E2E8F0 #C5E3E7 #9BD0D7 #5BAFBA #3B8B94 #1C5A61';
const DARK = '#111315 #181B1E #2A2F34 #E8EAED #A2A9B2 #5FB3BC #111315 #5FB3BC #F2C14E #2A2F34 #1F474D #2C6E76 #3F8F98 #5FB3BC #A6DEE3';
const css = () => readFileSync(new URL('../../../client/src/theme.css', import.meta.url), 'utf8');

/** The values of the variables in one mode, as #RRGGBB. */
async function colours(page, mode, names) {
  await page.emulateMedia({ colorScheme: mode });
  await showPart(page, { '* as theme': '/src/theme.css' }, `h('p', null, 'theme')`);
  await expect(page.locator('#part p')).toBeVisible();
  return page.evaluate((all) => {
    const draw = document.createElement('canvas').getContext('2d');
    return all.map((n) => {
      const value = getComputedStyle(document.documentElement).getPropertyValue(n).trim();
      if (!value) return `${n} is missing`;
      draw.fillStyle = value;
      return draw.fillStyle.toUpperCase();
    });
  }, names);
}
const light = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

test('S-CORE-028-1 light: --bg, --accent, --load-5: #F4F7F9, #2C6E76, #1C5A61', async ({ page }) => {
  expect((await colours(page, 'light', NAMES)).join(' ')).toBe(LIGHT);
  expect(css()).not.toMatch(/--space-|#4d7c0f|#b6f09c/i);
});

test('S-CORE-028-2 dark: --bg, --accent, --load-5: #111315, #5FB3BC, #A6DEE3', async ({ page }) => {
  expect((await colours(page, 'dark', NAMES)).join(' ')).toBe(DARK);
});

for (const [mode, button] of [['light', '5.83'], ['dark', '7.68']]) {
  test(`S-CORE-028-3 --on-accent on --accent: 5.83 in light, 7.68 in dark (${mode})`, async ({ page }) => {
    const [on, accent, text, dim, bg, surface, warn] = await colours(page, mode, ['--on-accent', '--accent', '--text', '--dim', '--bg', '--surface', '--warn']);
    expect(contrast(on, accent).toFixed(2)).toBe(button);
    for (const [a, b] of [[text, bg], [text, surface], [dim, bg], [dim, surface], [warn, surface], [accent, surface]]) expect(contrast(a, b), `${a} on ${b}`).toBeGreaterThanOrEqual(4.5);
    expect(new Set(await colours(page, mode, ['--less-1', '--less-2', '--more-1', '--more-2'])).size).toBe(4);
  });
}

test('S-CORE-028-1 the page keeps clear of the notch and the lower bar', () => {
  for (const side of ['top', 'right', 'bottom', 'left']) expect(css()).toContain(`env(safe-area-inset-${side})`);
});
