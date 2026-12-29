import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import { defineConfig } from "vitest/config";

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));
const platform = here("client/src/ui/platform.tsx");

export default defineConfig({
  root: here("client"),
  plugins: [react(), tailwindcss(), VitePWA({ strategies: "generateSW", filename: "sw.js", injectRegister: null, registerType: "prompt", useCredentials: true,
    manifest: { name: "my-training", short_name: "my-training", display: "standalone", start_url: "/", scope: "/", background_color: "#F4F7F9", theme_color: "#F4F7F9", icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }] },
    workbox: { globPatterns: ["**/*.{js,css,html,svg,json,webmanifest}"], globIgnores: ["clips/**"], maximumFileSizeToCacheInBytes: 6 * 1024 * 1024, navigateFallback: "/index.html", navigateFallbackDenylist: [/[?&]signin/],
      runtimeCaching: [{ urlPattern: ({ url }) => url.pathname.startsWith("/clips/"), handler: "CacheFirst", options: { cacheName: "clips", rangeRequests: true, plugins: [{ cacheWillUpdate: async () => null }] } }] } })],
  resolve: { alias: { "@hatch/space-sdk/client": platform, "@tanstack/react-query": platform } },
  build: { outDir: here("dist"), emptyOutDir: true },
  // The checks of single parts take a helper from tests/shared.
  server: { fs: { allow: [here(".")] } },
  test: { root: here("."), include: ["tests/proof/**/*.mjs"], exclude: ["**/*.e2e.mjs"], testTimeout: 60_000 },
});
