import { act, render, screen } from "@testing-library/react";
import { describe, expect, it, vi, afterEach } from "vitest";
import { Button, Reveal, Section } from "./index";

describe("componentes del design system (ADR-0011/0012)", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("Button renderiza como enlace con as=\"a\" y mantiene el href", () => {
    render(
      <Button as="a" href="/projects/devbites/" variant="neutral">
        Ver demo
      </Button>,
    );
    const link = screen.getByRole("link", { name: "Ver demo" });
    expect(link).toHaveAttribute("href", "/projects/devbites/");
  });

  it("Button en carga se desactiva y anuncia 'Procesando' con role=status", () => {
    render(<Button isLoading>Enviar</Button>);
    const button = screen.getByRole("button");
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("status")).toHaveTextContent("Procesando");
  });

  it("Button muestra el icono como decorativo (aria-hidden)", () => {
    const Icon = ({ className }: { className?: string }) => <svg className={className} data-testid="icon" />;
    render(<Button icon={Icon}>Descargar</Button>);
    const wrapper = screen.getByTestId("icon").parentElement;
    expect(wrapper).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByRole("button", { name: "Descargar" })).toBeInTheDocument();
  });

  it("Section enlaza el ancla y el encabezado h2", () => {
    render(
      <Section id="skills" title="Habilidades">
        <p>Contenido</p>
      </Section>,
    );
    expect(document.getElementById("skills")).not.toBeNull();
    expect(screen.getByRole("heading", { level: 2, name: "Habilidades" })).toBeInTheDocument();
  });

  it("Reveal se muestra desde el inicio si no hay IntersectionObserver", () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    render(<Reveal>Visible</Reveal>);
    expect(screen.getByText("Visible")).toHaveAttribute("data-visible", "true");
  });

  it("Reveal empieza oculto y se revela al entrar en pantalla", () => {
    let trigger: IntersectionObserverCallback = () => {};
    class FakeObserver {
      constructor(cb: IntersectionObserverCallback) {
        trigger = cb;
      }
      observe() {}
      disconnect() {}
      unobserve() {}
      takeRecords() {
        return [];
      }
      readonly root = null;
      readonly rootMargin = "";
      readonly thresholds = [];
    }
    vi.stubGlobal("IntersectionObserver", FakeObserver);
    render(<Reveal>Entrada</Reveal>);
    const node = screen.getByText("Entrada");
    expect(node).toHaveAttribute("data-visible", "false");
    act(() => {
      trigger([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver);
    });
    expect(node).toHaveAttribute("data-visible", "true");
  });
});
