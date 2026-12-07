import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

const APPS = [
  { slug: "devbites", name: "DevBites" },
  { slug: "pokeverse", name: "PokeVerse" },
  { slug: "nexshop", name: "NexShop" },
  { slug: "socialgallery", name: "SocialGallery" },
];

console.log("=== Monorepo Unified Build (Portada + 4 Apps) ===");

console.log("\n[1/5] Building root portfolio...");
execSync("pnpm exec vite build", {
  cwd: rootDir,
  stdio: "inherit",
});

const rootDist = path.join(rootDir, "dist");
const projectsDist = path.join(rootDist, "projects");
fs.mkdirSync(projectsDist, { recursive: true });

for (let i = 0; i < APPS.length; i += 1) {
  const { slug, name } = APPS[i];
  console.log(`\n[${i + 2}/5] Building ${name} (/projects/${slug}/)...`);

  const appDir = path.join(rootDir, "apps", slug);
  execSync(`pnpm --filter @portfolio/${slug} build`, {
    cwd: rootDir,
    stdio: "inherit",
  });

  const appDist = path.join(appDir, "dist");
  const targetDist = path.join(projectsDist, slug);
  fs.rmSync(targetDist, { recursive: true, force: true });
  fs.cpSync(appDist, targetDist, { recursive: true });
}

// Generar dist/404.html sin scripts inline (compatible con CSP estricta) para recarga SPA en GitHub Pages
const root404Html = `<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Redirigiendo — Portafolio Slinkter</title>
    <script src="/404-redirect.js"></script>
  </head>
  <body>
    <noscript>
      <p>Ruta no encontrada. <a href="/">Volver al portafolio principal</a>.</p>
    </noscript>
  </body>
</html>
`;
fs.writeFileSync(path.join(rootDist, "404.html"), root404Html, "utf8");

console.log("\nBuild unificado completado en:", rootDist);
