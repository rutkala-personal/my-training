// TODAY-004: main.tsx draws StoreProvider, LanguageProvider, CatalogProvider, RouteProvider, App, from outside to inside, and calls startOffline(). React's StrictMode goes: it starts everything twice on the development server. The div with the class
// hatch-space-root goes, too. App.tsx takes SafeAreaTopScrim from ./ui/platform. Everything else of App stays as it is.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from '../../shared/check.mjs';
import { build, removeBuilds, serve, visit } from '../../shared/host.mjs';

export const PROVES = ['client/src/main.tsx', 'client/src/App.tsx'];
const SRC = fileURLToPath(new URL('../../../client/src/', import.meta.url));

test('S-TODAY-004-1 search client/src for "@hatch" and "@tanstack": 0 hits', () => {
  const hits = readdirSync(SRC, { recursive: true }).filter((f) => /\.(tsx?|css)$/.test(f) && /@hatch|@tanstack|hatch-space-root/.test(readFileSync(join(SRC, f), 'utf8')));
  expect(hits).toEqual([]);
  const main = readFileSync(join(SRC, 'main.tsx'), 'utf8');
  const order = ['<StoreProvider', '<LanguageProvider', '<CatalogProvider', '<RouteProvider', '<App'].map((t) => main.indexOf(t));
  expect(order.every((at, i) => at > (order[i - 1] ?? 0)), `${order}`).toBe(true);
});

test('S-TODAY-004-2 network off: "Today"', async ({ page }) => {
  test.setTimeout(120_000);
  const host = await serve(build());
  try {
    await visit(page, host);
    const today = page.getByRole('heading', { name: 'Today', level: 1 });
    await expect(today).toBeVisible();
    host.mode = 'off';
    await page.goto(host.url);
    await expect(today).toBeVisible();
    await expect(page.getByRole('button', { name: 'Continue session' })).toBeVisible();
  } finally {
    host.close();
    removeBuilds();
  }
});
