import { expect, test, type Page } from "@playwright/test";

const MOCK_OPEN_METEO = {
  latitude: -12.05,
  longitude: -77.05,
  timezone: "America/Lima",
  current: {
    time: "2026-12-07T15:00",
    temperature_2m: 26.0,
    apparent_temperature: 26.5,
    relative_humidity_2m: 72,
    wind_speed_10m: 12.4,
    weather_code: 3,
    is_day: 1,
  },
  hourly: {
    time: [
      "2026-12-07T15:00",
      "2026-12-07T16:00",
      "2026-12-07T17:00",
      "2026-12-07T18:00",
      "2026-12-07T19:00",
      "2026-12-07T20:00",
    ],
    temperature_2m: [26.0, 25.4, 24.8, 23.9, 23.0, 22.1],
    weather_code: [3, 3, 2, 2, 2, 2],
    precipitation_probability: [10, 10, 10, 15, 15, 20],
  },
};

async function mockExternalApis(page: Page) {
  // Bloqueo de seguridad global: abortar cualquier petición real a Cloud Run / Cloud Functions
  // (las rutas específicas registradas después en el test de contacto tienen prioridad en Playwright)
  await page.route(/https?:\/\/[^/]*(\.run\.app|cloudfunctions\.net)/i, async (route) => {
    await route.abort("blockedbyclient");
  });

  await page.route("https://api.open-meteo.com/**", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(MOCK_OPEN_METEO),
    }),
  );

  await page.route("https://api.github.com/users/**", (route) => {
    const url = route.request().url();
    if (url.includes("/repos")) {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify([
          {
            id: 1,
            name: "slinkter-portfolio",
            full_name: "Slinkter/slinkter-portfolio",
            html_url: "https://github.com/Slinkter/slinkter-portfolio",
            description: "Monorepo Frontend FSD",
            language: "TypeScript",
            stargazers_count: 15,
            forks_count: 3,
            updated_at: "2026-12-01T00:00:00Z",
          },
        ]),
      });
    }
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        login: "Slinkter",
        name: "Luis Cueva",
        avatar_url: "https://avatars.githubusercontent.com/u/1?v=4",
        html_url: "https://github.com/Slinkter",
        bio: "Ingeniero de Sistemas",
        location: "Lima, Perú",
        public_repos: 18,
        followers: 30,
        following: 12,
      }),
    });
  });

  await page.route("https://www.themealdb.com/api/json/v1/1/**", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        meals: [
          {
            idMeal: "52893",
            strMeal: "Cheesecake Helado de Maracuyá",
            strMealThumb: "https://www.themealdb.com/images/media/meals/wxywrq1468235067.jpg",
            strCategory: "Dessert",
            strArea: "Peruvian",
            strInstructions: "Mezclar y refrigerar 4 horas.",
            strIngredient1: "Queso crema",
            strMeasure1: "250 g",
          },
        ],
      }),
    }),
  );

  await page.route("https://pokeapi.co/api/v2/pokemon**", (route) => {
    const url = route.request().url();
    if (url.includes("?limit=")) {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          count: 1,
          next: null,
          previous: null,
          results: [{ name: "pikachu", url: "https://pokeapi.co/api/v2/pokemon/25/" }],
        }),
      });
    }
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        id: 25,
        name: "pikachu",
        height: 4,
        weight: 60,
        types: [{ slot: 1, type: { name: "electric" } }],
        stats: [{ base_stat: 90, stat: { name: "speed" } }],
        abilities: [{ ability: { name: "static" }, is_hidden: false }],
        sprites: {
          front_default: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png",
          other: {
            "official-artwork": {
              front_default: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png",
            },
          },
        },
      }),
    });
  });

  await page.route("https://rickandmortyapi.com/api/character**", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        info: { count: 1, pages: 1, next: null, prev: null },
        results: [
          {
            id: 1,
            name: "Rick Sanchez",
            status: "Alive",
            species: "Human",
            gender: "Male",
            origin: { name: "Earth (C-137)" },
            location: { name: "Citadel of Ricks" },
            image: "https://rickandmortyapi.com/api/character/avatar/1.jpeg",
            episode: ["https://rickandmortyapi.com/api/episode/1"],
          },
        ],
      }),
    }),
  );

  await page.route("https://dummyjson.com/products**", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        products: [
          {
            id: 101,
            title: "Gafas Solares UV400",
            description: "Protección solar polarizada para días soleados.",
            price: 65,
            rating: 4.8,
            stock: 10,
            category: "sunglasses",
            thumbnail: "https://cdn.dummyjson.com/products/images/sunglasses/Classic%20Sun%20Glasses/thumbnail.png",
          },
        ],
      }),
    }),
  );

  await page.route("https://jsonplaceholder.typicode.com/users", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([
        {
          id: 1,
          name: "Leanne Graham",
          username: "Bret",
          email: "Sincere@april.biz",
          phone: "1-770-736-8031",
          website: "hildegard.org",
          company: { name: "Romaguera-Crona", catchPhrase: "Multi-layered" },
          address: { city: "Lima", street: "Av. Larco", geo: { lat: "-12.0464", lng: "-77.0428" } },
        },
      ]),
    }),
  );

  await page.route("https://jsonplaceholder.typicode.com/posts**", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([
        { id: 1, userId: 1, title: "Arquitectura FSD en React 19", body: "Publicación de prueba E2E." },
      ]),
    }),
  );

  await page.route("https://picsum.photos/v2/list**", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([
        { id: "10", author: "Paul Jarvis", width: 2500, height: 1667, url: "https://picsum.photos/id/10", download_url: "https://picsum.photos/id/10/960/540" },
      ]),
    }),
  );

  await page.route("https://api.thecatapi.com/v1/images/search**", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([{ id: "cat-1", url: "https://cdn2.thecatapi.com/images/cat-1.jpg", width: 500, height: 400 }]),
    }),
  );
}

test.beforeEach(async ({ page }) => {
  await mockExternalApis(page);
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

  // Mock específico del endpoint de envío del formulario original
  await page.route(/^https:\/\/sendcontactemail-hkbrg3axna-uc\.a\.run\.app(\/|\?|$)/, async (route) => {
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

  // Mock específico del endpoint de rastreo de estado
  await page.route(/^https:\/\/checkmessagestatus-hkbrg3axna-uc\.a\.run\.app(\/|\?|$)/, async (route) => {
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

test("DevBites carga en /projects/devbites/ y soporta recarga en /favorites", async ({ page }) => {
  await page.goto("/projects/devbites/");
  await expect(page.getByText("Lima, Perú", { exact: true })).toBeVisible();
  await expect(page.getByText(/Cheesecake Helado de Maracuyá/i).first()).toBeVisible();

  await page.goto("/projects/devbites/favorites");
  await page.reload();
  await expect(page).toHaveURL(/\/projects\/devbites\/favorites$/);
});

test("PokeVerse carga catálogo, clima, pestaña Colección visible en móvil y recarga en /collection", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/projects/pokeverse/");
  await expect(page.getByText("Lima, Perú", { exact: true })).toBeVisible();
  await expect(page.getByText(/pikachu/i).first()).toBeVisible();

  const collectionTab = page.getByRole("link", { name: /Colección/i });
  await expect(collectionTab).toBeVisible();
  const box = await collectionTab.boundingBox();
  expect(box).not.toBeNull();
  expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(375);

  await page.goto("/projects/pokeverse/collection");
  await page.reload();
  await expect(page).toHaveURL(/\/projects\/pokeverse\/collection$/);
});

test("NexShop carga catálogo, muestra texto coherente para clima nublado cálido y recarga en /admin", async ({ page }) => {
  await page.goto("/projects/nexshop/");
  await expect(page.getByText("Lima, Perú", { exact: true })).toBeVisible();
  await expect(page.getByText("Gafas Solares UV400").first()).toBeVisible();
  await expect(page.getByText(/Cielo nublado:/i)).toBeVisible();
  await expect(page.getByText(/Día soleado/i)).toHaveCount(0);

  await page.goto("/projects/nexshop/admin");
  await page.reload();
  await expect(page).toHaveURL(/\/projects\/nexshop\/admin$/);
});

test("SocialGallery carga directorio con clima y soporta recarga en /gallery", async ({ page }) => {
  await page.goto("/projects/socialgallery/");
  await expect(page.getByText("Lima, Perú").first()).toBeVisible();
  await expect(page.getByText("Leanne Graham").first()).toBeVisible();

  await page.goto("/projects/socialgallery/gallery");
  await page.reload();
  await expect(page).toHaveURL(/\/projects\/socialgallery\/gallery$/);
});
