import { defineConfig, devices } from "@playwright/test";

const BUILT = "http://127.0.0.1:4173";
const PARTS = "http://127.0.0.1:5173";

export default defineConfig({
  testDir: "tests/proof",
  testMatch: "**/*.e2e.mjs",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: "list",
  use: { baseURL: BUILT, trace: "off" },
  projects: [
    // CHROMIUM_PATH names a Chromium that is already on the computer.
    { name: "android", use: { ...devices["Pixel 7"], launchOptions: { executablePath: process.env.CHROMIUM_PATH } } },
    { name: "iphone", use: { ...devices["iPhone 14"] } },
  ],
  webServer: [
    { command: "npx vite build --logLevel error && npx vite preview --host 127.0.0.1 --port 4173 --strictPort", url: BUILT, reuseExistingServer: !process.env.CI },
    { command: "npx vite --host 127.0.0.1 --port 5173 --strictPort", url: `${PARTS}/src/main.tsx`, reuseExistingServer: !process.env.CI },
  ],
});
