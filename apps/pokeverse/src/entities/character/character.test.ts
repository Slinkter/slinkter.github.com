import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { RICK_MORTY_BASE_URL } from "@/shared";
import { server } from "../../test/setup";
import { createCharacterRepository } from "./api/characterRepository";
import { extractEpisodeIds } from "./model/schema";
import { getCharacterStatusLabel, getCharacterStatusTone } from "./model/types";

describe("entities/character — Repositorio Rick and Morty API", () => {
  it("lista personajes con búsqueda y filtro de estado", async () => {
    const repo = createCharacterRepository();

    const all = await repo.getCharacters({ page: 1 });
    expect(all.items).toHaveLength(3);
    expect(all.total).toBe(3);

    const aliveRicks = await repo.getCharacters({
      page: 1,
      name: "Rick",
      status: "Alive",
    });
    expect(aliveRicks.items).toHaveLength(1);
    expect(aliveRicks.items[0]?.name).toBe("Rick Sanchez");
  });

  it("trata HTTP 404 de búsqueda sin resultados como lista vacía limpia", async () => {
    const repo = createCharacterRepository();

    const empty = await repo.getCharacters({
      page: 1,
      name: "personaje-que-no-existe",
      status: "Dead",
    });

    expect(empty).toEqual({
      items: [],
      total: 0,
      totalPages: 0,
      page: 1,
      hasNext: false,
      hasPrev: false,
    });
  });

  it("propaga errores 5xx y errores de validación Zod sin ocultarlos", async () => {
    const repo = createCharacterRepository();

    server.use(
      http.get(`${RICK_MORTY_BASE_URL}/character`, () =>
        HttpResponse.json({ error: "Server failure" }, { status: 500 }),
      ),
    );

    await expect(repo.getCharacters({ page: 1 })).rejects.toMatchObject({
      name: "AppError",
      code: "http",
      status: 500,
    });

    server.use(
      http.get(`${RICK_MORTY_BASE_URL}/character`, () =>
        HttpResponse.json({ info: "invalid", results: null }),
      ),
    );

    await expect(repo.getCharacters({ page: 1 })).rejects.toMatchObject({
      name: "AppError",
      code: "validation",
    });
  });

  it("resuelve detalle por ID junto con episodios en lote (múltiples y único)", async () => {
    const repo = createCharacterRepository();

    const rick = await repo.getCharacterById(1);
    expect(rick.name).toBe("Rick Sanchez");
    expect(rick.origin.name).toBe("Earth (C-137)");
    expect(rick.episodes).toHaveLength(2);
    expect(rick.episodes[0]?.episodeCode).toBe("S01E01");

    const morty = await repo.getCharacterById("2");
    expect(morty.episodes).toHaveLength(1);
    expect(morty.episodes[0]?.name).toBe("Pilot");

    await expect(repo.getCharacterById("abc")).rejects.toMatchObject({
      name: "AppError",
      code: "validation",
    });
  });

  it("extrae IDs de episodio y mapea etiquetas/tonos semánticos de estado", () => {
    expect(
      extractEpisodeIds([
        "https://rickandmortyapi.com/api/episode/1",
        "https://rickandmortyapi.com/api/episode/2",
        "https://rickandmortyapi.com/api/episode/1",
        "invalid-url",
      ]),
    ).toEqual([1, 2]);

    expect(getCharacterStatusLabel("Alive")).toBe("Vivo");
    expect(getCharacterStatusLabel("Dead")).toBe("Fallecido");
    expect(getCharacterStatusLabel("unknown")).toBe("Desconocido");

    expect(getCharacterStatusTone("Alive")).toBe("success");
    expect(getCharacterStatusTone("Dead")).toBe("danger");
    expect(getCharacterStatusTone("unknown")).toBe("neutral");
  });
});
