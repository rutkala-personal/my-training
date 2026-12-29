// TODAY-008: node <repository>/tests/today/every-screen.ts [route ...] works in the folder it is started in; without names it takes every route: today, plan, atlas, history, exercise, muscle, link, places, own-exercise, credits, guide, and
// "session", the running session. It starts the development server of vite on a free port and opens the app in Chromium of @playwright/test (Pixel 7). It may import tests/shared/{catalog,files,rows,v1-data,open-app}. States: filled: data and catalogue
// are there; empty: "Start new" and an empty catalogue; error: the catalogue answers 500; loading: it never answers. Each state in light and dark, in English and Polish. It opens a route by the buttons of the app, or by the state of the history.
// Lines, each once, whatever mode or language: "<route>, <state>: <name> is <n> px high" for each visible button lower than 44 (whole pixels, rounded down); "<route>, <state>: <id of the rule of axe>" (tags wcag2a, wcag2aa, wcag21aa, wcag22aa);
// "<route>, <state>: wider than the screen at 200 percent" with the font size of <html> at 200%. A page that cannot be opened is a fault, too: "<route>, <state>: does not open". Last line "<n> faults", code 1 above 0, else 0.
import { spawnSync } from 'node:child_process';
import { expect, test } from '../../shared/check.mjs';
import { copy, removeBuilds } from '../../shared/host.mjs';

export const PROVES = ['tests/today/every-screen.ts'];
/** Runs the program in a copy of the product. */
function run(routes, change) {
  try {
    const done = spawnSync('node', ['tests/today/every-screen.ts', ...routes], { cwd: copy(change), encoding: 'utf8', timeout: 600_000 });
    return { said: done.stdout.trim().split('\n'), code: done.status, error: done.stderr };
  } finally {
    removeBuilds();
  }
}
/** A screen of the check in place of that of the app. */
const screen = (name, inside) => () => `export function ${name}() { return <section><h1>Page</h1>${inside}</section>; }\n`;

test('S-TODAY-008-1 "Filters" is 30 pixels high: "atlas, filled: Filters is 30 px high", code 1', () => {
  const done = run(['atlas'], { 'client/src/atlas/AtlasScreen.tsx': screen('AtlasScreen', '<button style={{ height: 30, minHeight: 30 }}>Filters</button><button style={{ height: 44 }}>Good</button>') });
  expect(done.said, done.error).toContain('atlas, filled: Filters is 30 px high');
  expect(done.said.filter((l) => l === 'atlas, filled: Filters is 30 px high').length, 'each fault once').toBe(1);
  expect(done.said.join('\n')).not.toContain('Good is');
  expect(done.said.at(-1)).toMatch(/^[1-9]\d* faults?$/);
  expect(done.code).toBe(1);
}, 600_000);

test('S-TODAY-008-1 rules of axe, zoom, and a page that breaks', () => {
  const places = run(['places'], { 'client/src/atlas/PlacesScreen.tsx': screen('PlacesScreen', '<img src="/icon.svg" /><p style={{ width: "30rem" }}>wide</p>') });
  for (const state of ['loading', 'empty', 'filled', 'error']) expect(places.said, `${state}: ${places.error}`).toContain(`places, ${state}: image-alt`);
  expect(places.said).toContain('places, filled: wider than the screen at 200 percent');
  expect(places.said.filter((l) => !/^places, |^\d+ faults$/.test(l)), 'only the route that was asked for').toEqual([]);
  expect(places.code).toBe(1);
}, 600_000);

test('S-TODAY-008-2 node tests/today/every-screen.ts: "0 faults", code 0', () => {
  const done = run([]);
  expect([done.said.at(-1), done.code], `${done.said.join('\n')}${done.error}`).toEqual(['0 faults', 0]);
}, 900_000);
