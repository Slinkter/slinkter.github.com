import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/** Páginas públicas del sitio (portada y demos). */
const PAGES = ["/", "/projects/devbites/", "/projects/pokeverse/", "/projects/nexshop/", "/projects/socialgallery/"];

/** Reglas WCAG 2.0/2.1/2.2 nivel A y AA (WCAG 2.2 AA, ADR-0011). */
const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"];

for (const colorScheme of ["light", "dark"] as const) {
  test.describe(`accesibilidad (${colorScheme})`, () => {
    test.use({ colorScheme, reducedMotion: "reduce" });

    for (const path of PAGES) {
      test(`${path} no tiene violaciones graves ni críticas`, async ({ page }) => {
        await page.goto(path, { waitUntil: "networkidle" });
        const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
        const severe = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
        const summary = severe.map((v) => `${v.id} (${v.impact}): ${v.nodes.length} nodo(s)`);
        expect(summary, `Violaciones en ${path}`).toEqual([]);
      });
    }
  });
}

test("la portada: el enlace de salto lleva a #contenido con teclado", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Saltar al contenido" });
  await expect(skip).toBeFocused();
  await skip.press("Enter");
  await expect(page).toHaveURL(/#contenido$/);
});

test("la portada: Escape cierra la ficha técnica y devuelve el foco", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const trigger = page.getByRole("button", { name: /Ver ficha técnica de SafeLearn/i });
  await trigger.scrollIntoViewIfNeeded();
  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByRole("button", { name: "Cerrar ficha técnica" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(trigger).toBeFocused();
});
