import { expect, test, type Page } from "@playwright/test";

async function blockCloudFunctions(page: Page) {
  // Nunca se envían correos reales desde las pruebas.
  await page.route(/https?:\/\/[^/]*(\.run\.app|cloudfunctions\.net)/i, (route) =>
    route.abort("blockedbyclient"),
  );
}

test.beforeEach(async ({ page }) => {
  await blockCloudFunctions(page);
});

test("Portada original restaurada presenta las 4 tarjetas con capturas locales válidas", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Proyectos Destacados Fullstack & Frontend/i })).toBeVisible();

  const projectsSection = page.locator("#experimental");
  await projectsSection.scrollIntoViewIfNeeded();

  const cards = projectsSection.locator("article");
  await expect(cards).toHaveCount(4);

  const expectedProjects = [
    { name: /DevBites/i, href: "/projects/devbites/" },
    { name: /PokeVerse/i, href: "/projects/pokeverse/" },
    { name: /NexShop/i, href: "/projects/nexshop/" },
    { name: /SocialGallery/i, href: "/projects/socialgallery/" },
  ];

  for (const project of expectedProjects) {
    const link = projectsSection.getByRole("link", { name: new RegExp(`Ver demo de.*${project.name.source}`, "i") });
    await expect(link).toHaveAttribute("href", project.href);
  }

  // Verificar que las 4 capturas locales cargaron correctamente antes de publicar
  const images = projectsSection.locator("article img");
  await expect(images).toHaveCount(4);
  for (let i = 0; i < 4; i += 1) {
    const img = images.nth(i);
    await expect(img).toHaveAttribute("src", /^\/assets\/.+\.png$/);
    const loaded = await img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0);
    expect(loaded).toBe(true);
  }
});

test("Formulario de contacto original y rastreador funcionan sin enviar correos reales", async ({ page }) => {
  const unexpectedCloudCalls: string[] = [];
  let sentPayload: Record<string, unknown> | null = null;

  // Regla de seguridad adicional: cualquier *.run.app o cloudfunctions.net no mockeada falla el test
  await page.route(/https?:\/\/[^/]*(\.run\.app|cloudfunctions\.net)/i, async (route) => {
    unexpectedCloudCalls.push(route.request().url());
    await route.abort("blockedbyclient");
  });

  // Mock específico del endpoint de envío del formulario original (independiente del host)
  await page.route(/https:\/\/[^/]*sendcontactemail[^/]*(\/|\?|$)/i, async (route) => {
    sentPayload = route.request().postDataJSON() as Record<string, unknown>;
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        success: true,
        message: "Mensaje enviado correctamente (mock)",
        data: { id: "MOCK-TICKET-2026" },
      }),
    });
  });

  // Mock específico del endpoint de rastreo de estado (independiente del host)
  await page.route(/https:\/\/[^/]*checkmessagestatus[^/]*(\/|\?|$)/i, async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        success: true,
        data: {
          id: "MOCK-TICKET-2026",
          nombre: "Prueba E2E",
          email: "prueba@example.com",
          mensaje: "Mensaje verificado sin envío real",
          fecha: "07/12/2026",
          estado: "Recibido",
        },
      }),
    });
  });

  await page.goto("/");
  await page.locator("#contact").scrollIntoViewIfNeeded();

  await page.getByLabel("Nombre Completo").fill("Prueba E2E");
  await page.getByLabel("Correo Electrónico").fill("prueba@example.com");
  await page.getByLabel("Mensaje").fill("Mensaje verificado sin envío real");
  await page.getByRole("button", { name: /Enviar Mensaje/i }).click();

  await expect(page.getByText(/MOCK-TICKET-2026/i)).toBeVisible();
  expect(sentPayload).toEqual({
    nombreCompleto: "Prueba E2E",
    email: "prueba@example.com",
    mensaje: "Mensaje verificado sin envío real",
  });

  // Probar el rastreador original (MessageTracker)
  const trackerHeading = page.getByRole("heading", { name: /Rastrea tu Mensaje/i });
  await trackerHeading.scrollIntoViewIfNeeded();
  const trackerInput = page.locator("#ticketId");
  await trackerInput.fill("MOCK-TICKET-2026");
  await page.getByRole("button", { name: /Rastrear/i }).click();

  await expect(page.getByText(/Ticket Encontrado/i)).toBeVisible();
  await expect(page.getByText("Prueba E2E")).toBeVisible();
  await expect(page.getByText("Recibido")).toBeVisible();
  expect(unexpectedCloudCalls).toEqual([]);
});

const DEMOS = [
  { name: "devbites", route: "favorites", text: "Cheesecake de maracuyá" },
  { name: "pokeverse", route: "collection", text: "bulbasaur" },
  { name: "nexshop", route: "admin", text: "Gafas de Sol Polarizadas" },
  { name: "socialgallery", route: "gallery", text: "Ana Torres" },
];

for (const demo of DEMOS) {
  test(`${demo.name} funciona como demo sin conexiones externas`, async ({ page, baseURL }) => {
    const external: string[] = [];
    const errors: string[] = [];
    page.on("request", (request) => {
      const url = request.url();
      if (!url.startsWith("data:") && new URL(url).origin !== new URL(baseURL ?? "").origin) {
        external.push(url);
      }
    });
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });

    await page.goto(`/projects/${demo.name}/`);
    await expect(page.getByText("Lima, Perú").first()).toBeVisible();
    await expect(page.getByText(new RegExp(demo.text, "i")).first()).toBeVisible();

    await page.goto(`/projects/${demo.name}/${demo.route}`);
    await page.reload();
    await expect(page).toHaveURL(new RegExp(`/projects/${demo.name}/${demo.route}$`));
    await page.waitForLoadState("networkidle");

    expect(external).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test("PokeVerse muestra la pestaña Colección dentro de la pantalla móvil", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/projects/pokeverse/");
  const box = await page.getByRole("link", { name: /Colección/i }).boundingBox();
  expect(box).not.toBeNull();
  expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(375);
});

test("DevBites: cada sugerencia visible devuelve resultados en la demo", async ({ page }) => {
  await page.goto("/projects/devbites/");
  for (const login of ["slinkter", "ada-demo", "bruno-demo", "carla-demo"]) {
    await page.getByRole("button", { name: new RegExp(`^@?${login}$`, "i") }).click();
    await expect(page.getByText(`@${login}`).first()).toBeVisible();
  }
  await page.getByRole("button", { name: "Buscar “ice cream”" }).click();
  await expect(page.getByText("Ice cream de lúcuma").first()).toBeVisible();
});

test("Portada en móvil: abre y cierra el menú de navegación con Escape", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");

  const toggleButton = page.getByRole("button", { name: "Abrir menú de navegación" });
  await expect(toggleButton).toBeVisible();
  await toggleButton.click();

  const mobileMenu = page.locator("#mobile-menu");
  await expect(mobileMenu).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(mobileMenu).toBeHidden();
  await expect(toggleButton).toBeFocused();
});
