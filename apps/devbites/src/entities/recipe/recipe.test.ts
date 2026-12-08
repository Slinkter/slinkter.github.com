import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { isAppError } from "@portfolio/shared";
import {
  createRecipeRepository,
  toRecipeDetail,
  toRecipeSummary,
} from "./index";
import { MOCK_RECIPE_DETAIL_52893 } from "@/test/handlers";
import { server } from "@/test/server";

describe("entities/recipe — adaptadores y validación Zod", () => {
  it("normaliza ingredientes, pasos, tags y sanitiza sourceUrl y videoUrl", () => {
    const detail = toRecipeDetail({
      ...MOCK_RECIPE_DETAIL_52893,
      strIngredient6: "Cinnamon",
      strMeasure6: "",
      strSource: "https://www.bbcgoodfood.com/recipes/crumble",
      strYoutube: "javascript:alert('xss')",
    });

    expect(detail.id).toBe("52893");
    expect(detail.ingredients).toHaveLength(5);
    expect(detail.ingredients[0]).toEqual({
      id: "52893-ing-1",
      name: "Plain Flour",
      measure: "120g",
    });
    expect(detail.ingredients[4]).toEqual({
      id: "52893-ing-6",
      name: "Cinnamon",
      measure: "Al gusto",
    });
    expect(detail.instructions).toHaveLength(3);
    expect(detail.tags).toEqual(["Pudding", "Baked"]);
    expect(detail.sourceUrl).toBe(
      "https://www.bbcgoodfood.com/recipes/crumble",
    );
    expect(detail.videoUrl).toBeNull();
  });

  it("sanitiza miniaturas inválidas en toRecipeSummary", () => {
    const summary = toRecipeSummary(
      {
        idMeal: "1",
        strMeal: "  Tarta  ",
        strMealThumb: "ftp://example.com/pic.jpg",
      },
      "Dessert",
    );
    expect(summary.title).toBe("Tarta");
    expect(summary.thumbnail).toBe("");
    expect(summary.category).toBe("Dessert");
  });
});

describe("entities/recipe — repositorio TheMealDB", () => {
  it("obtiene postres por categoría Dessert y devuelve lista vacía si meals es null", async () => {
    const repo = createRecipeRepository();

    const desserts = await repo.getDesserts();
    expect(desserts.length).toBeGreaterThanOrEqual(4);
    expect(desserts[0]?.category).toBe("Dessert");

    const emptyCategory = await repo.getByCategory("Inexistente");
    expect(emptyCategory).toEqual([]);
  });

  it("busca recetas por nombre y valida longitud mínima", async () => {
    const repo = createRecipeRepository();

    expect(await repo.searchByName("a")).toEqual([]);
    const found = await repo.searchByName("chocolate");
    expect(found).toHaveLength(1);
    expect(found[0]?.title).toBe("Chocolate Gateau");

    const none = await repo.searchByName("sinresultadosxyz");
    expect(none).toEqual([]);
  });

  it("obtiene detalle por ID y maneja notFound y validation", async () => {
    const repo = createRecipeRepository();

    const detail = await repo.getById("52893");
    expect(detail.title).toBe("Apple & Blackberry Crumble");
    expect(detail.ingredients).toHaveLength(4);
    expect(detail.sourceUrl).toContain("https://www.bbcgoodfood.com");

    await expect(repo.getById("")).rejects.toSatisfy(
      (error: unknown) => isAppError(error) && error.code === "validation",
    );

    await expect(repo.getById("999999")).rejects.toSatisfy(
      (error: unknown) => isAppError(error) && error.code === "notFound",
    );

    server.use(
      http.get("https://www.themealdb.com/api/json/v1/1/lookup.php", () =>
        HttpResponse.json({ invalidShape: true }),
      ),
      http.get("https://www.themealdb.com/api/json/v1/1/filter.php", () =>
        HttpResponse.json({ invalidShape: true }),
      ),
      http.get("https://www.themealdb.com/api/json/v1/1/search.php", () =>
        HttpResponse.json({ invalidShape: true }),
      ),
    );

    await expect(repo.getById("52893")).rejects.toSatisfy(
      (error: unknown) => isAppError(error) && error.code === "validation",
    );
    await expect(repo.getDesserts()).rejects.toSatisfy(
      (error: unknown) => isAppError(error) && error.code === "validation",
    );
    await expect(repo.searchByName("chocolate")).rejects.toSatisfy(
      (error: unknown) => isAppError(error) && error.code === "validation",
    );
  });
});
