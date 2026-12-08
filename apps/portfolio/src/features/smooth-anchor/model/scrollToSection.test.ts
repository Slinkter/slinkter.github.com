import { afterEach, describe, expect, it, vi } from "vitest";
import { scrollToSection } from "./scrollToSection";

describe("scrollToSection", () => {
  afterEach(() => {
    document.body.innerHTML = "";
    vi.restoreAllMocks();
  });

  it("devuelve false y no llama a window.scrollTo si el id no existe", () => {
    document.body.innerHTML = '<section id="skills">x</section>';
    const scrollSpy = vi.spyOn(window, "scrollTo").mockImplementation(() => {});

    expect(scrollToSection("#inexistente")).toBe(false);
    expect(scrollSpy).not.toHaveBeenCalled();
  });

  it("devuelve true, desplaza con behavior smooth y registra el href en el historial", () => {
    document.body.innerHTML = '<section id="skills">x</section>';
    const scrollSpy = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    const pushSpy = vi.spyOn(window.history, "pushState");

    expect(scrollToSection("#skills")).toBe(true);
    expect(scrollSpy).toHaveBeenCalledWith(expect.objectContaining({ behavior: "smooth" }));
    expect(pushSpy).toHaveBeenCalledWith(null, "", "#skills");
  });

  it("asigna tabindex -1 a un elemento sin tabindex y le mueve el foco", () => {
    document.body.innerHTML = '<section id="skills">x</section>';
    vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    const section = document.getElementById("skills") as HTMLElement;

    expect(scrollToSection("#skills")).toBe(true);
    expect(section.getAttribute("tabindex")).toBe("-1");
    expect(document.activeElement).toBe(section);
  });

  it("no sobrescribe un tabindex existente", () => {
    document.body.innerHTML = '<section id="skills" tabindex="0">x</section>';
    vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    const section = document.getElementById("skills") as HTMLElement;

    expect(scrollToSection("#skills")).toBe(true);
    expect(section.getAttribute("tabindex")).toBe("0");
    expect(document.activeElement).toBe(section);
  });
});
