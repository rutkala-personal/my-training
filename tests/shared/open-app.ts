import type { Page } from '@playwright/test';
export async function openApp(page: Page, doc: unknown, day: string): Promise<void> {
  await page.clock.install({ time: new Date(`${day}T12:00:00`) });
  await page.addInitScript((text) => { if (!sessionStorage.getItem('put')) { sessionStorage.setItem('put', '1'); localStorage.setItem('my-training:data:v1', text); } }, JSON.stringify(doc));
  await page.goto('/');
}
