/**
 * Sirve dist/ como GitHub Pages: la portada en "/" y las demos en "/projects/<slug>/".
 * Lo usan `pnpm preview` y Playwright (e2e). Sin dependencias externas.
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, "..", "dist");
const port = Number(process.env.PORT ?? 4173);
const host = process.env.HOST ?? "127.0.0.1";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon",
  ".pdf": "application/pdf",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
};

/** Resuelve una URL a un archivo de dist/, con fallback SPA para las demos y la portada. */
function resolveFile(urlPath) {
  const clean = decodeURIComponent(urlPath.split("?")[0] ?? "/");
  const candidate = path.join(distDir, clean);
  if (!candidate.startsWith(distDir)) return null;

  if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) return candidate;
  if (fs.existsSync(candidate) && fs.statSync(candidate).isDirectory()) {
    const index = path.join(candidate, "index.html");
    if (fs.existsSync(index)) return index;
  }
  // Rutas de demo sin barra final o con subruta: sirve el index de la demo.
  const demo = clean.match(/^\/projects\/([^/]+)\//);
  if (demo) {
    const demoIndex = path.join(distDir, "projects", demo[1], "index.html");
    if (fs.existsSync(demoIndex)) return demoIndex;
  }
  return null;
}

const server = http.createServer((req, res) => {
  const file = resolveFile(req.url ?? "/");
  if (!file) {
    const notFound = path.join(distDir, "404.html");
    res.writeHead(404, { "Content-Type": MIME[".html"] });
    res.end(fs.existsSync(notFound) ? fs.readFileSync(notFound) : "Not found");
    return;
  }
  res.writeHead(200, { "Content-Type": MIME[path.extname(file)] ?? "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
});

server.listen(port, host, () => {
  console.log(`Sirviendo dist/ en http://${host}:${port}`);
});
