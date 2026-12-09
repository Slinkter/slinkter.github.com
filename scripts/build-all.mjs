import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const rootDist = path.join(rootDir, "dist");

/** Demos publicadas en /projects/<slug>/ (ADR-0003). */
const DEMOS = [
  { slug: "devbites", name: "DevBites" },
  { slug: "pokeverse", name: "PokeVerse" },
  { slug: "nexshop", name: "NexShop" },
  { slug: "socialgallery", name: "SocialGallery" },
];

const run = (command) => execSync(command, { cwd: rootDir, stdio: "inherit" });

console.log("=== Build unificado: portada (/) + 4 demos (/projects/<slug>/) ===");

// Partir de un dist limpio: así no quedan archivos de builds anteriores.
fs.rmSync(rootDist, { recursive: true, force: true });

console.log("\n[1/6] Compilando la portada (apps/portfolio) en la raíz de dist/...");
run("pnpm --filter @portfolio/portfolio build");
fs.cpSync(path.join(rootDir, "apps", "portfolio", "dist"), rootDist, { recursive: true });

const projectsDist = path.join(rootDist, "projects");
fs.mkdirSync(projectsDist, { recursive: true });

DEMOS.forEach(({ slug, name }, index) => {
  console.log(`\n[${index + 2}/6] Compilando ${name} (/projects/${slug}/)...`);
  run(`pnpm --filter @portfolio/${slug} build`);
  fs.cpSync(
    path.join(rootDir, "apps", slug, "dist"),
    path.join(projectsDist, slug),
    { recursive: true },
  );
});

console.log("\n[6/6] Generando 404.html y redirección SPA...");
// Redirección sin scripts inline (compatible con CSP estricta) para recarga SPA en GitHub Pages.
fs.copyFileSync(path.join(rootDir, "scripts", "404-redirect.js"), path.join(rootDist, "404-redirect.js"));
fs.writeFileSync(
  path.join(rootDist, "404.html"),
  `<!doctype html>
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
`,
  "utf8",
);

console.log("\nBuild unificado completado en:", rootDist);
