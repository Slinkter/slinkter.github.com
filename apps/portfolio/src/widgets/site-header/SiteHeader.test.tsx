import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SiteHeader } from "./SiteHeader";

const scrollToSectionMock = vi.fn();

vi.mock("@/features/smooth-anchor", () => ({
  scrollToSection: (href: string) => scrollToSectionMock(href),
}));

vi.mock("@portfolio/ui", () => ({
  ThemeToggleButton: () => <button type="button">Tema</button>,
}));

describe("SiteHeader", () => {
  beforeEach(() => {
    scrollToSectionMock.mockClear();
  });

  it("abre y cierra el menú móvil con el botón", async () => {
    const user = userEvent.setup();
    render(<SiteHeader />);

    const toggleButton = screen.getByRole("button", { name: "Abrir menú de navegación" });
    expect(toggleButton).toHaveAttribute("aria-expanded", "false");
    expect(document.getElementById("mobile-menu")).toBeNull();

    await user.click(toggleButton);
    expect(toggleButton).toHaveAttribute("aria-expanded", "true");
    expect(toggleButton).toHaveAttribute("aria-label", "Cerrar menú de navegación");
    expect(document.getElementById("mobile-menu")).toBeInTheDocument();

    await user.click(toggleButton);
    expect(toggleButton).toHaveAttribute("aria-expanded", "false");
    expect(document.getElementById("mobile-menu")).toBeNull();
  });

  it("cierra el menú móvil con Escape y devuelve el foco al botón", async () => {
    const user = userEvent.setup();
    render(<SiteHeader />);

    const toggleButton = screen.getByRole("button", { name: "Abrir menú de navegación" });
    await user.click(toggleButton);
    expect(document.getElementById("mobile-menu")).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(document.getElementById("mobile-menu")).toBeNull();
    expect(toggleButton).toHaveAttribute("aria-expanded", "false");
    expect(toggleButton).toHaveFocus();
  });

  it("navega a la sección al pulsar un ancla y cierra el menú móvil", async () => {
    const user = userEvent.setup();
    render(<SiteHeader />);

    const toggleButton = screen.getByRole("button", { name: "Abrir menú de navegación" });
    await user.click(toggleButton);

    const mobileMenu = document.getElementById("mobile-menu");
    expect(mobileMenu).not.toBeNull();
    const firstLink = mobileMenu?.querySelector("a");
    expect(firstLink).not.toBeNull();

    if (firstLink) {
      await user.click(firstLink);
    }

    expect(scrollToSectionMock).toHaveBeenCalledTimes(1);
    expect(scrollToSectionMock).toHaveBeenCalledWith(expect.stringMatching(/^#/));
    expect(document.getElementById("mobile-menu")).toBeNull();
  });
});
