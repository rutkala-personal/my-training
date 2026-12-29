import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import { defineConfig } from "vitest/config";

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));
const platform = here("client/src/ui/platform.tsx");

/** The light background of the app, so the colour stands in one place only. */
const background = /--bg:\s*([^;]+);/.exec(readFileSync(here("client/src/theme.css"), "utf8"))?.[1]?.trim();
if (!background) throw new Error("client/src/theme.css has no --bg");

/** Keeps the app on the phone. A new version waits until the app was closed. */
const offline = VitePWA({
  strategies: "generateSW",
  filename: "sw.js",
  injectRegister: null, // client/src/core/offline.ts registers it
  registerType: "prompt",
  useCredentials: true, // the manifest lies behind the sign-in too
  manifest: {
    name: "my-training",
    short_name: "my-training",
    display: "standalone",
    start_url: "/",
    scope: "/",
    background_color: background,
    theme_color: background,
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  },
  workbox: {
    globPatterns: ["**/*.{js,css,html,svg,json,webmanifest}"],
    globIgnores: ["clips/**"],
    maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
    navigateFallback: "/index.html",
    navigateFallbackDenylist: [/[?&]signin/, /^\/cdn-cgi\//], // these have to reach the host: it shows the sign-in and takes its answer
    clientsClaim: true, // from the first visit on, or no clip plays on an iPhone before the second
    runtimeCaching: [
      {
        // A clip that lies in the phone's store "clips" plays from there, also in parts, as an iPhone asks for it.
        urlPattern: ({ url }) => url.pathname.startsWith("/clips/"),
        handler: "CacheFirst",
        options: {
          cacheName: "clips",
          rangeRequests: true,
          plugins: [
            {
              cacheWillUpdate: async () => null, // any other clip is played and not kept
              // The host always sends the whole file, and an iPhone plays a video only in the parts it asks for.
              handlerWillRespond: async ({ request, response }) => {
                const part = /^bytes=(\d+)-(\d*)$/.exec(request.headers.get("range") ?? "");
                if (!part || response.status !== 200) return response;
                const file = await response.blob();
                const start = Number(part[1]);
                const end = Math.min(part[2] ? Number(part[2]) : file.size - 1, file.size - 1);
                if (start > end) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${file.size}` } });
                return new Response(file.slice(start, end + 1), {
                  status: 206,
                  headers: {
                    "Content-Type": response.headers.get("content-type") ?? "video/mp4",
                    "Content-Length": String(end - start + 1),
                    "Content-Range": `bytes ${start}-${end}/${file.size}`,
                  },
                });
              },
            },
          ],
        },
      },
    ],
  },
});

export default defineConfig({
  root: here("client"),
  plugins: [react(), tailwindcss(), offline],
  resolve: { alias: { "@hatch/space-sdk/client": platform, "@tanstack/react-query": platform } },
  build: { outDir: here("dist"), emptyOutDir: true },
  // The checks of single parts take a helper from tests/shared.
  server: { fs: { allow: [here(".")] } },
  test: { root: here("."), include: ["tests/proof/**/*.mjs"], exclude: ["**/*.e2e.mjs"], testTimeout: 60_000 },
});
