import type { ReactNode } from "react";

// What v1 took from the platform it was built on. vite.config.ts and tsconfig.json point the two package names here.

export const spaceQueryClient = {};

export function QueryClientProvider({ children }: { client?: unknown; children?: ReactNode }) {
  return <>{children}</>;
}

export function createActionClient(): Record<string, never> {
  return {};
}

/** Keeps what scrolls from showing behind the clock of a phone with a notch. */
export function SafeAreaTopScrim({ backgroundColor }: { backgroundColor?: string }) {
  return (
    <div
      aria-hidden="true"
      style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 40, height: "env(safe-area-inset-top)", backgroundColor, pointerEvents: "none" }}
    />
  );
}
