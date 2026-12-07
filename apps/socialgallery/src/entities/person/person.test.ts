import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { AppError } from "@portfolio/shared";
import { MOCK_USERS } from "@/test/handlers";
import { server } from "@/test/setup";
import { createPersonRepository, personRepository } from "./api/personRepository";
import {
  getPersonInitials,
  normalizeWebsiteUrl,
  resolvePersonLocation,
  sanitizeGeoCoordinates,
} from "./model/schema";
import type { Person } from "./model/types";

describe("entities/person — schema y helpers geográficos", () => {
  it("valida coordenadas WGS84 correctas y normaliza -0 a 0", () => {
    expect(sanitizeGeoCoordinates("-12.0464", "-77.0428")).toEqual({
      valid: true,
      lat: -12.0464,
      lng: -77.0428,
    });
    expect(sanitizeGeoCoordinates(-0, 0)).toEqual({
      valid: true,
      lat: 0,
      lng: 0,
    });
  });

  it("rechaza formatos inválidos y coordenadas fuera de rango", () => {
    expect(sanitizeGeoCoordinates("", "10")).toEqual({
      valid: false,
      reason: "invalid_format",
    });
    expect(sanitizeGeoCoordinates("N/A", "20")).toEqual({
      valid: false,
      reason: "invalid_format",
    });
    expect(sanitizeGeoCoordinates("125.4", "-210.0")).toEqual({
      valid: false,
      reason: "out_of_range",
    });
    expect(sanitizeGeoCoordinates(-91, 10)).toEqual({
      valid: false,
      reason: "out_of_range",
    });
  });

  it("mapea IDs sintéticos 1..10 de JSONPlaceholder a ciudades reales con coordenadas válidas", () => {
    const resolved = resolvePersonLocation(MOCK_USERS[0]!);
    expect(resolved.hasValidCoords).toBe(true);
    expect(resolved.isMappedCity).toBe(true);
    expect(resolved.cityLabel).toBe("Madrid, España");
    expect(resolved.originalCity).toBe("Gwenborough");
    expect(resolved.coords.latitude).toBeCloseTo(40.4168, 3);
    expect(resolved.coords.longitude).toBeCloseTo(-3.7038, 3);
    expect(resolved.coords.timezone).toBe("Europe/Madrid");
  });

  it("conserva coordenadas reales válidas para personas no mapeadas", () => {
    const customPerson: Person = {
      ...MOCK_USERS[0]!,
      id: 99,
      address: {
        ...MOCK_USERS[0]!.address,
        city: "Cusco",
        geo: { lat: "-13.5319", lng: "-71.9675" },
      },
    };

    const resolved = resolvePersonLocation(customPerson);
    expect(resolved.hasValidCoords).toBe(true);
    expect(resolved.isMappedCity).toBe(false);
    expect(resolved.cityLabel).toBe("Cusco");
    expect(resolved.coords.latitude).toBeCloseTo(-13.5319, 3);
  });

  it("devuelve hasValidCoords=false ante coordenadas fuera de rango en personas no mapeadas", () => {
    const invalidPerson: Person = {
      ...MOCK_USERS[0]!,
      id: 999,
      address: {
        ...MOCK_USERS[0]!.address,
        city: "Ciudad Extrema",
        geo: { lat: "125.4", lng: "-210.0" },
      },
    };

    const resolved = resolvePersonLocation(invalidPerson);
    expect(resolved.hasValidCoords).toBe(false);
    expect(resolved.invalidReason).toBe("out_of_range");
    expect(resolved.cityLabel).toBe("Ciudad Extrema");
  });

  it("extrae iniciales y normaliza URLs de sitios web de forma segura", () => {
    expect(getPersonInitials("Leanne Graham")).toBe("LG");
    expect(getPersonInitials("Cher")).toBe("CH");
    expect(getPersonInitials("   ")).toBe("?");

    expect(normalizeWebsiteUrl("hildegard.org")).toBe("https://hildegard.org");
    expect(normalizeWebsiteUrl("https://example.com")).toBe("https://example.com");
    expect(normalizeWebsiteUrl("javascript:alert(1)")).toBeNull();
    expect(normalizeWebsiteUrl("   ")).toBeNull();
  });
});

describe("entities/person — personRepository con MSW", () => {
  it("obtiene y valida la lista de personas desde /users", async () => {
    const users = await personRepository.getUsers();
    expect(users).toHaveLength(3);
    expect(users[0]?.username).toBe("Bret");
  });

  it("obtiene el detalle de una persona por ID y sus publicaciones en paralelo", async () => {
    const [person, posts] = await Promise.all([
      personRepository.getUserById(1),
      personRepository.getUserPosts(1),
    ]);

    expect(person.name).toBe("Leanne Graham");
    expect(posts).toHaveLength(2);
    expect(posts[0]?.userId).toBe(1);
  });

  it("lanza AppError('notFound') cuando la persona no existe (404)", async () => {
    await expect(personRepository.getUserById(9999)).rejects.toMatchObject({
      code: "notFound",
      status: 404,
    });
  });

  it("rechaza IDs no válidos sin ejecutar peticiones HTTP", async () => {
    const repo = createPersonRepository();
    await expect(repo.getUserById(0)).rejects.toBeInstanceOf(AppError);
    await expect(repo.getUserPosts(-5)).rejects.toMatchObject({ code: "validation" });
  });

  it("lanza AppError('validation') si JSONPlaceholder devuelve un contrato inválido", async () => {
    server.use(
      http.get("https://jsonplaceholder.typicode.com/users", () =>
        HttpResponse.json([{ id: "no-es-numero" }]),
      ),
      http.get("https://jsonplaceholder.typicode.com/users/1", () =>
        HttpResponse.json({ broken: true }),
      ),
      http.get("https://jsonplaceholder.typicode.com/posts", () =>
        HttpResponse.json([{ id: "invalido" }]),
      ),
    );

    await expect(personRepository.getUsers()).rejects.toMatchObject({ code: "validation" });
    await expect(personRepository.getUserById(1)).rejects.toMatchObject({ code: "validation" });
    await expect(personRepository.getUserPosts(1)).rejects.toMatchObject({ code: "validation" });
  });
});
