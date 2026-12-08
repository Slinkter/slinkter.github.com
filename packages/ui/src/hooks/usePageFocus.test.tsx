import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { usePageFocus } from "./usePageFocus";

describe("usePageFocus (WCAG 2.4.2 / 2.4.3)", () => {
  afterEach(() => {
    document.body.innerHTML = "";
    document.title = "";
  });

  it("en el montaje inicial pone document.title y NO mueve el foco al h1", () => {
    document.body.innerHTML = "<main><h1>Título</h1></main>";
    const heading = document.querySelector("h1") as HTMLElement;

    renderHook(({ pathname }) => usePageFocus(pathname, "App"), {
      initialProps: { pathname: "/" },
    });

    expect(document.title).toBe("Título — App");
    expect(document.activeElement).not.toBe(heading);
    expect(document.activeElement).toBe(document.body);
  });

  it("al cambiar pathname mueve el foco al h1 y le añade tabindex=\"-1\"", () => {
    document.body.innerHTML = "<main><h1>Título</h1></main>";
    const heading = document.querySelector("h1") as HTMLElement;

    const { rerender } = renderHook(({ pathname }) => usePageFocus(pathname, "App"), {
      initialProps: { pathname: "/" },
    });
    rerender({ pathname: "/otra-ruta" });

    expect(heading).toHaveAttribute("tabindex", "-1");
    expect(document.activeElement).toBe(heading);
    expect(document.title).toBe("Título — App");
  });

  it("sin h1 en el documento el título es \"App\" y no lanza error", () => {
    document.body.innerHTML = "<main><p>Sin encabezado</p></main>";

    const { rerender } = renderHook(({ pathname }) => usePageFocus(pathname, "App"), {
      initialProps: { pathname: "/" },
    });

    expect(() => rerender({ pathname: "/otra-ruta" })).not.toThrow();
    expect(document.title).toBe("App");
    expect(document.activeElement).toBe(document.body);
  });

  it("al cambiar pathname no sobrescribe un tabindex=\"0\" existente en el h1", () => {
    document.body.innerHTML = "<main><h1 tabindex=\"0\">Título</h1></main>";
    const heading = document.querySelector("h1") as HTMLElement;

    const { rerender } = renderHook(({ pathname }) => usePageFocus(pathname, "App"), {
      initialProps: { pathname: "/" },
    });
    rerender({ pathname: "/otra-ruta" });

    expect(heading).toHaveAttribute("tabindex", "0");
    expect(document.activeElement).toBe(heading);
  });
});
