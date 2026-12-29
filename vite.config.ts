import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));
const platform = here("client/src/ui/platform.tsx");

export default defineConfig({
  root: here("client"),
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@hatch/space-sdk/client": platform, "@tanstack/react-query": platform } },
  build: { outDir: here("dist"), emptyOutDir: true },
  // The checks of single parts take a helper from tests/shared.
  server: { fs: { allow: [here(".")] } },
  test: { root: here("."), include: ["tests/proof/**/*.mjs"], exclude: ["**/*.e2e.mjs"], testTimeout: 60_000 },
});
