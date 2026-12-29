// ACC-001: the sign-in in its own folder. It does what the two files of client/src/core do today, with the same English words and names of buttons, and the key of localStorage stays. New in the open card: "No training data is shared with Google."
// ("Google nie dostaje żadnych danych o treningu."). Errors that auth.ts throws carry a code, and the card says them in the present language; loadGoogleIdentity that cannot reach Google is today's English text or
// "Nie udało się połączyć z Google. Możesz trenować offline i zalogować się później." Other Polish words of this check: "Nie zalogowano", "Zaloguj się później" (button, today "Sign in later"), "Spróbuj ponownie", "Wyloguj".
// The names of buttons for a screen reader are their visible words in Polish. The files in client/src/core stay until TODAY moves over.
import { expect, test } from '../../shared/check.mjs';
import { showScreen } from '../../shared/screen.mjs';

export const PROVES = ['client/src/account/auth.ts', 'client/src/account/AccountCard.tsx'];
const ID = '1234567890-abc.apps.googleusercontent.com';
const user = { id: 'u', displayName: null, email: null, createdAt: '2026-12-01T10:00:00.000Z', updatedAt: '2026-12-01T10:00:00.000Z' };
/** Shows the card beside a button of the training; `answer` handles requests to Google, which are counted. */
async function show(page, { answer = (route) => route.abort(), id = true, who = user, ...options } = {}) {
  const asked = [];
  await page.route('https://accounts.google.com/**', (route) => { asked.push(route.request().url()); return answer(route); });
  if (id) await page.addInitScript((v) => localStorage.setItem('my-training:google-client-id', v), ID);
  await showScreen(page, { AccountCard: '/src/account/AccountCard.tsx' }, `h('main', null,
    h(AccountCard, { user: ${JSON.stringify(who)}, onSignedIn: (p) => { window.profile = p; }, onSignedOut: () => { window.out = true; } }), h('button', { onClick: () => { window.trained = true; } }, 'Train'))`, options);
  return asked;
}
/** A script like Google's: its button signs in with these claims. */
const google = (claims) => (route) => {
  const part = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const credential = `${part({})}.${part({ aud: ID, iss: 'https://accounts.google.com', exp: 4102444800, email: 'someone@example.com', name: 'Some One', ...claims })}.x`;
  return route.fulfill({ contentType: 'text/javascript', body: `let on; window.google = { accounts: { id: { initialize(c) { on = c.callback; }, renderButton(p) { const b = document.createElement('button'); b.textContent = 'Google'; b.onclick = () => on({ credential: '${credential}' }); p.append(b); }, disableAutoSelect() {} } } };` });
};

test('S-ACC-001-1 open Today: 0 requests to accounts.google.com', async ({ page }) => {
  const asked = await show(page);
  await expect(page.getByText('Not signed in')).toBeVisible();
  await page.waitForTimeout(500);
  expect(asked).toEqual([]);
  await page.getByRole('button', { name: 'Sign in with Google later' }).click();
  await expect.poll(() => asked.length).toBe(1);
  await expect(page.getByText('No training data is shared with Google.')).toBeVisible();
});

test('S-ACC-001-2 request fails: the message on the card, the other parts work', async ({ page }) => {
  await show(page);
  await page.getByRole('button', { name: 'Sign in with Google later' }).click();
  await expect(page.getByRole('alert')).toContainText('Google sign-in could not be reached. You can keep training offline and sign in later.');
  await page.getByRole('button', { name: 'Train' }).click();
  expect(await page.evaluate(() => window.trained)).toBe(true);
  await expect(page.getByRole('button', { name: 'Try Google sign-in again' })).toBeVisible();
});

test('S-ACC-001-2 in Polish', async ({ page }) => {
  await show(page, { language: 'pl' });
  await expect(page.getByText('Nie zalogowano')).toBeVisible();
  await page.getByRole('button', { name: 'Zaloguj się później' }).click();
  await expect(page.getByRole('alert')).toContainText('Nie udało się połączyć z Google. Możesz trenować offline i zalogować się później.');
  await expect(page.getByText('Google nie dostaje żadnych danych o treningu.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Spróbuj ponownie' })).toBeVisible();
});

test('S-ACC-001-1 signing in and out works as today', async ({ page }) => {
  await show(page, { answer: google({}) });
  await page.getByRole('button', { name: 'Sign in with Google later' }).click();
  await page.getByRole('button', { name: 'Google', exact: true }).click();
  expect(await page.evaluate(() => window.profile)).toEqual({ email: 'someone@example.com', displayName: 'Some One' });
  await show(page, { answer: google({ aud: 'another' }) });
  await page.getByRole('button', { name: 'Sign in with Google later' }).click();
  await page.getByRole('button', { name: 'Google', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('That Google sign-in could not be checked.');
  expect(await page.evaluate(() => window.profile)).toBe(undefined);
  await show(page, { who: { ...user, email: 'someone@example.com' }, language: 'pl' });
  await page.getByRole('button', { name: 'Wyloguj' }).click();
  expect(await page.evaluate(() => window.out)).toBe(true);
});
