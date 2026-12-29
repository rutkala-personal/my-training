/// <reference types="vite/client" />
import { Workbox } from "workbox-window";

/** Keeps the app on the phone. A new version loads in the background and starts at the next opening. */
export function startOffline(): void {
  if (import.meta.env.DEV || !("serviceWorker" in navigator)) return;
  const worker = new Workbox("/sw.js");
  // Without a connection both fail, and the kept version goes on.
  worker.register().catch(() => undefined);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") worker.update().catch(() => undefined);
  });
}
