import { describe, expect, it } from "vitest";
import { createDemoFetch, demoImage } from "./demo";
import { isSafeImageUrl } from "./sanitizeUrl";

describe("transporte demo", () => {
  const demoFetch = createDemoFetch([
    (url) => (url.pathname === "/ok" ? { ok: true } : undefined),
  ]);

  it("responde con las rutas locales", async () => {
    const response = await demoFetch("https://api.ejemplo.com/ok");
    await expect(response.json()).resolves.toEqual({ ok: true });
  });

  it("responde 404 sin salir a la red cuando no hay ruta", async () => {
    const response = await demoFetch(new Request("https://api.ejemplo.com/otra"));
    expect(response.status).toBe(404);
  });

  it("genera imágenes locales aceptadas por el validador", () => {
    expect(isSafeImageUrl(demoImage("<Gato>"))).toBe(true);
    expect(isSafeImageUrl("javascript:alert(1)")).toBe(false);
  });
});
