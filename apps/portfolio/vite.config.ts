import { fileURLToPath, URL } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import { createCspPlugin } from "@portfolio/shared/vite";
import { DEFAULT_API_URL, DEFAULT_STATUS_URL } from "./src/shared/config/endpoints.ts";
import { serveBuiltDemos } from "./vite.demos.ts";

/** Origen (https://host) de una URL configurada; undefined si no es válida. */
const originOf = (value: string | undefined): string | undefined => {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.origin : undefined;
  } catch {
    return undefined;
  }
};

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  // La portada solo puede conectar con sus propias Cloud Functions (ADR-0013).
  const apiOrigins = [
    originOf(env.VITE_API_URL || DEFAULT_API_URL),
    originOf(env.VITE_STATUS_URL || DEFAULT_STATUS_URL),
  ].filter(
    (origin): origin is string => Boolean(origin),
  );

  return {
    base: "/",
    css: { postcss: { plugins: [] } },
    plugins: [
      react(),
      serveBuiltDemos(),
      tailwindcss(),
      createCspPlugin({ connectSrc: [...new Set(apiOrigins)] }),
    ],
    resolve: {
      alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
    },
  };
});
