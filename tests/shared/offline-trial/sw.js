// Keeps the trial page on the phone and answers from there.
const CACHE = 'offline-trial-1';
const PAGE = './';

/** Only the host's own page is kept: an answer that was sent on to another address (the sign-in) is not. */
async function keepPage() {
  const answer = await fetch(PAGE, { cache: 'no-store', redirect: 'manual' });
  if (!answer.ok || answer.redirected || answer.type !== 'basic') throw new Error('not the page of the host');
  const text = (await answer.text()).replace('data-from="host"', 'data-from="stored"');
  const cache = await caches.open(CACHE);
  await cache.put(PAGE, new Response(text, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }));
}

// Without the page the worker is not installed, and the one before it stays.
self.addEventListener('install', (event) => event.waitUntil(keepPage().then(() => self.skipWaiting())));

self.addEventListener('activate', (event) => event.waitUntil((async () => {
  for (const name of await caches.keys()) if (name !== CACHE) await caches.delete(name);
  await self.clients.claim();
})()));

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  const page = new URL(PAGE, self.registration.scope);
  // Everything else goes to the host: "?ask" and "?signin", the sign-out, and the sign-in on its way back.
  if (event.request.mode !== 'navigate' || url.origin !== page.origin || url.pathname !== page.pathname || url.search) return;
  event.respondWith(caches.open(CACHE).then((cache) => cache.match(PAGE)).then((stored) => stored ?? fetch(event.request)));
});
