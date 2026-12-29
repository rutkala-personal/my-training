// Agreed names of client/src/core/offline.ts (CORE-037, CORE-038).
/** Registers /sw.js with workbox-window; main.tsx calls it once. Does nothing on the development server (import.meta.env.DEV) and where the browser has no service worker. */
export declare function startOffline(): void;
/** signInNeeded: the host answered a request for an update with its sign-in. Without a connection it is false. (CORE-038) */
export declare function useOffline(): { signInNeeded: boolean };
