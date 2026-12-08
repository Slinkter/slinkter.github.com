import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import type { Plugin } from "vite";

const DEMOS_DIR = fileURLToPath(new URL("../../dist/projects", import.meta.url));

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};

const isFile = (path: string) => existsSync(path) && statSync(path).isFile();

/** En desarrollo sirve las demos ya compiladas en `dist/projects/` (requiere `pnpm build`). */
export function serveBuiltDemos(): Plugin {
  return {
    name: "serve-built-demos",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = (req.url ?? "").split("?")[0] ?? "";
        const match = /^\/projects\/([a-z]+)(\/.*)?$/.exec(path);
        if (!match) return next();

        const [, slug = "", rest] = match;
        if (rest === undefined) {
          res.writeHead(302, { Location: `/projects/${slug}/` }).end();
          return;
        }

        const root = resolve(DEMOS_DIR, slug);
        const requested = resolve(root, `.${rest}`);
        // Rutas internas de la SPA (y cualquier salida de la carpeta) van al index.
        const file =
          requested.startsWith(root + sep) && isFile(requested) ? requested : resolve(root, "index.html");

        if (!isFile(file)) {
          res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
          res.end("Demo sin compilar: ejecuta `pnpm build` y recarga.");
          return;
        }
        res.writeHead(200, { "Content-Type": MIME[extname(file)] ?? "application/octet-stream" });
        res.end(readFileSync(file));
      });
    },
  };
}
