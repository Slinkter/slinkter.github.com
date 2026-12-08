import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { server } from "@/test/setup";
import { createGalleryRepository, galleryRepository } from "./api/galleryRepository";
import {
  FALLBACK_CAT_IMAGES,
  FavoriteItemListSchema,
  catToFavoriteInput,
  mapCatImage,
  mapPicsumPhoto,
  photoToFavoriteInput,
} from "./model/schema";

describe("entities/photo — mappers y esquemas Zod", () => {
  it("genera URLs optimizadas para Picsum y sanea URLs inseguras", () => {
    const mapped = mapPicsumPhoto({
      id: "42",
      author: "  Ana Pérez  ",
      width: 4000,
      height: 3000,
      url: "javascript:alert(1)",
      download_url: "https://picsum.photos/id/42/4000/3000",
    });

    expect(mapped.author).toBe("Ana Pérez");
    expect(mapped.pageUrl).toBeNull();
    expect(mapped.imageUrl).toBe("https://picsum.photos/id/42/960/540");
    expect(mapped.thumbnailUrl).toBe("https://picsum.photos/id/42/160/90");

    const favorite = photoToFavoriteInput(mapped);
    expect(favorite.id).toBe("picsum:42");
    expect(favorite.source).toBe("picsum");
  });

  it("filtra imágenes de gatos con URL insegura y convierte a formato favorito", () => {
    expect(
      mapCatImage({ id: "bad", url: "javascript:void(0)" }, 0),
    ).toBeNull();

    const validCat = mapCatImage(
      { id: "c1", url: "https://cdn2.thecatapi.com/images/c1.jpg" },
      0,
    );
    expect(validCat).not.toBeNull();
    expect(validCat?.width).toBe(640);
    expect(validCat?.height).toBe(480);

    const fav = catToFavoriteInput(validCat!);
    expect(fav.id).toBe("cat:c1");
    expect(fav.source).toBe("cat");

    const parsed = FavoriteItemListSchema.safeParse([
      { ...fav, addedAt: "2026-12-07T00:00:00.000Z" },
    ]);
    expect(parsed.success).toBe(true);
  });
});

describe("entities/photo — galleryRepository con MSW", () => {
  it("obtiene 12 fotografías del carrusel desde Picsum Photos", async () => {
    const photos = await galleryRepository.getCarouselPhotos(1, 12);
    expect(photos).toHaveLength(12);
    expect(photos[0]?.imageUrl).toContain("/id/10/960/540");
    expect(photos[0]?.thumbnailUrl).toContain("/id/10/160/90");
  });

  it("consulta TheCatAPI estrictamente sin cabecera x-api-key", async () => {
    let seenApiKey: string | null = "not-checked";

    server.use(
      http.get("https://api.thecatapi.com/v1/images/search", ({ request }) => {
        seenApiKey = request.headers.get("x-api-key");
        return HttpResponse.json([
          { id: "keyless-1", url: "https://cdn2.thecatapi.com/images/keyless-1.jpg", width: 500, height: 400 },
        ]);
      }),
    );

    const result = await galleryRepository.getCatImages(8);
    expect(seenApiKey).toBeNull();
    expect(result.isFallback).toBe(false);
    expect(result.items).toHaveLength(1);
    expect(result.items[0]?.id).toBe("keyless-1");
  });

  it("devuelve respaldo limpio ante rate-limit (HTTP 429) de TheCatAPI", async () => {
    server.use(
      http.get("https://api.thecatapi.com/v1/images/search", () =>
        new HttpResponse(null, { status: 429 }),
      ),
    );

    const result = await galleryRepository.getCatImages(8);
    expect(result.isFallback).toBe(true);
    expect(result.notice).toContain("límite temporal");
    expect(result.items).toHaveLength(FALLBACK_CAT_IMAGES.length);
  });

  it("propaga errores 5xx y errores de validación Zod", async () => {
    server.use(
      http.get("https://picsum.photos/v2/list", () =>
        HttpResponse.json([{ id: 1, author: "" }]),
      ),
      http.get("https://api.thecatapi.com/v1/images/search", () =>
        new HttpResponse(null, { status: 500 }),
      ),
    );

    const repo = createGalleryRepository();
    await expect(repo.getCarouselPhotos()).rejects.toMatchObject({ code: "validation" });
    await expect(repo.getCatImages()).rejects.toMatchObject({ code: "http", status: 500 });
  });

  it("lanza error de validación cuando TheCatAPI retorna JSON inválido para el esquema", async () => {
    server.use(
      http.get("https://api.thecatapi.com/v1/images/search", () =>
        HttpResponse.json({ unexpected: true }),
      ),
    );

    await expect(galleryRepository.getCatImages()).rejects.toMatchObject({
      code: "validation",
    });
  });
});
