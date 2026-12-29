// GUIDE-001: the guide. Names stand in the agreed names of client/src/guide/text.ts. This issue writes the chapters today, atlas, body, link, places, own, files, language, in this order; load follows with GUIDE-002. Each has one paragraph or more,
// short sentences, and says only what the screens named under `read` do. A button or field of the app stands in quotation marks, “Export” in English, „Eksportuj” in Polish, word for word as the app shows it in that language (screens that are only
// English in this release: their English words, in Polish too); nothing else stands in such marks, and every chapter quotes at least one. GuideScreen: heading (h1) "Guide" ("Przewodnik"), "Back" ("Wstecz") calls back(); a nav with the name
// "Contents" ("Spis treści") holds a button for each chapter, which brings its heading (h2) into view and gives it the focus. Titles and paragraphs through TwoLanguageText.
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, test } from '../../shared/check.mjs';
import { routeOf, showRoute } from '../../shared/screen.mjs';

export const PROVES = ['client/src/guide/text.ts', 'client/src/guide/GuideScreen.tsx'];
const IDS = ['today', 'atlas', 'body', 'link', 'places', 'own', 'files', 'language'];
const show = (page, options) => showRoute(page, 'GuideScreen', '/src/guide/GuideScreen.tsx', { route: { screen: 'guide' }, ...options });
const chapters = (page) => page.evaluate(async () => (await import('/src/guide/text.ts')).CHAPTERS);

test('S-GUIDE-001-1 language pl: 8 chapters, no mark "EN"', async ({ page }) => {
  await show(page, { language: 'pl' });
  const all = await chapters(page);
  expect(all.map((c) => c.id).slice(0, 8)).toEqual(IDS);
  await expect(page.getByRole('heading', { name: 'Przewodnik', level: 1 })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(all.map((c) => c.title.pl));
  for (const c of all) for (const paragraph of c.text.pl) await expect(page.getByText(paragraph, { exact: true })).toHaveCount(1);
  await expect(page.getByText('EN', { exact: true })).toHaveCount(0);
  await expect(page.locator('[lang="en"]')).toHaveCount(0);
});

test('S-GUIDE-001-1 both languages are whole', async ({ page }) => {
  await show(page);
  for (const { id, title, text } of await chapters(page)) {
    expect([text.en.length > 0, text.pl.length], id).toEqual([true, text.en.length]);
    for (const words of [title.en, title.pl, ...text.en, ...text.pl]) expect(words.trim(), id).not.toBe('');
    expect(text.pl.join(' '), id).not.toBe(text.en.join(' '));
  }
});

test('S-GUIDE-001-1 the contents lead to a chapter', async ({ page }) => {
  await show(page);
  const [last] = (await chapters(page)).slice(-1);
  await page.getByRole('navigation', { name: 'Contents' }).getByRole('button', { name: last.title.en, exact: true }).click();
  await expect(page.getByRole('heading', { name: last.title.en, level: 2 })).toBeInViewport();
  await expect(page.getByRole('heading', { name: last.title.en, level: 2 })).toBeFocused();
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect.poll(async () => (await routeOf(page)).screen).toBe('today');
});

test('S-GUIDE-001-2 every text in quotes in client/src/guide/text.ts: each is a word of the app', async ({ page }) => {
  await show(page);
  const SRC = fileURLToPath(new URL('../../../client/src/', import.meta.url));
  const app = readdirSync(SRC, { recursive: true }).filter((f) => /\.tsx?$/.test(f) && !f.startsWith('guide')).map((f) => readFileSync(`${SRC}${f}`, 'utf8')).join('\n').replace(/\\(['"`])/g, '$1').replace(/\s+/g, ' ');
  /** The words stand alone in the source: between quotation marks or between tags. */
  const isWord = (w) => ['\'', '"', '`'].some((q) => app.includes(q + w + q)) || new RegExp(`> ?${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} ?<`).test(app);
  for (const { id, text } of await chapters(page)) {
    for (const [language, marks] of [['en', /“([^”]+)”/g], ['pl', /„([^”]+)”/g]]) {
      const quoted = [...text[language].join(' ').matchAll(marks)].map((m) => m[1]);
      expect(quoted.length, `${id}, ${language}`).toBeGreaterThan(0);
      expect(quoted.filter((w) => !isWord(w)), `${id}, ${language}: not a word of the app`).toEqual([]);
    }
  }
});
