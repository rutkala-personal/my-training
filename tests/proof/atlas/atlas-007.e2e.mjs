// ATLAS-007: the demonstration. Names stand in the agreed names of the file. The files are /clips/<id>.mp4 and /clips/<id>.webp; video and still picture have the name of the exercise (aria-label, alt).
// The still picture is there before the first picture of the film (poster). A film that cannot be loaded gives way to the still picture and "Plays when you are online"; navigator.onLine does not
// decide, because clips may be stored on the phone. With reduced motion: the still picture and the button "Play demonstration". Behind it lies #ffffff in both modes.
// Polish: "Brak demonstracji tego ćwiczenia", "Odtworzy się, gdy będziesz online", "Odtwórz demonstrację".
import { expect, test } from '../../shared/check.mjs';
import { CLIP, STILL } from '../../shared/catalog.mjs';
import { DEV } from '../../shared/part.mjs';
import { showScreen } from '../../shared/screen.mjs';

export const PROVES = ['client/src/atlas/Clip.tsx'];
async function show(page, props, { film = true, ...options } = {}) {
  const asked = [];
  await page.route(`${DEV}/clips/*`, (route) => {
    const path = new URL(route.request().url()).pathname;
    asked.push(path);
    if (path.endsWith('.webp')) return route.fulfill({ contentType: 'image/png', body: STILL });
    return film ? route.fulfill({ contentType: 'video/webm', body: CLIP }) : route.abort('internetdisconnected');
  });
  await showScreen(page, { Clip: '/src/atlas/Clip.tsx' }, `h('main', null, h(Clip, ${JSON.stringify({ id: 'plank', name: 'Plank', clip: true, ...props })}))`, options);
  return asked;
}
const plays = (page) => expect.poll(() => page.locator('video').evaluate((v) => !v.paused && v.currentTime > 0)).toBe(true);

test('S-ATLAS-007-1 clip true: video with loop, muted and playsinline', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.addInitScript(() => Object.defineProperty(navigator, 'onLine', { get: () => false }));
  const asked = await show(page, {});
  await plays(page);
  expect(await page.locator('video').evaluate((v) => [v.loop, v.muted, v.playsInline, v.controls, new URL(v.poster).pathname, v.getAttribute('aria-label')])).toEqual([true, true, true, false, '/clips/plank.webp', 'Plank']);
  expect(asked).toContain('/clips/plank.mp4');
  await expect(page.getByText('Plays when you are online')).toHaveCount(0);
  const behind = await page.locator('video').evaluate((v) => { for (let e = v; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; if (c !== 'rgba(0, 0, 0, 0)') return c; } return 'nothing'; });
  expect(behind).toBe('rgb(255, 255, 255)');
});

test('S-ATLAS-007-1 reduced motion: it waits for a tap', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const asked = await show(page, {});
  const button = page.getByRole('button', { name: 'Play demonstration' });
  await expect(button).toBeVisible();
  await expect(page.getByRole('img', { name: 'Plank' })).toBeVisible();
  expect(asked).not.toContain('/clips/plank.mp4');
  expect((await button.boundingBox()).height).toBeGreaterThanOrEqual(44);
  await button.click();
  await plays(page);
});

test('S-ATLAS-007-1 without a connection', async ({ page }) => {
  await show(page, {}, { film: false });
  await expect(page.getByText('Plays when you are online')).toBeVisible();
  await expect(page.getByRole('img', { name: 'Plank' })).toBeVisible();
  await show(page, {}, { film: false, language: 'pl' });
  await expect(page.getByText('Odtworzy się, gdy będziesz online')).toBeVisible();
});

test('S-ATLAS-007-2 prying-goblet-squat: "No demonstration for this exercise"', async ({ page }) => {
  const asked = await show(page, { id: 'prying-goblet-squat', name: 'Prying Goblet Squat', clip: false });
  await expect(page.getByText('No demonstration for this exercise')).toBeVisible();
  await expect(page.locator('video, img')).toHaveCount(0);
  expect(asked).toEqual([]);
  await show(page, { clip: false }, { language: 'pl' });
  await expect(page.getByText('Brak demonstracji tego ćwiczenia')).toBeVisible();
});
