import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ProjectWork } from "@/entities/project";
import { AppShowcaseModal } from "./AppShowcaseModal";

const app: ProjectWork = {
  name: "App Prueba",
  role: "Android Developer",
  description: "Descripción",
  image: "data:image/png;base64,iVBORw0KGgo=",
  tags: ["Android"],
  details: {
    summary: "Resumen",
    highlights: [{ title: "Módulo A", detail: "Detalle A" }],
  },
} as ProjectWork;

describe("AppShowcaseModal", () => {
  it("no renderiza nada cuando app es null", () => {
    render(<AppShowcaseModal app={null} onClose={vi.fn()} />);

    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("renderiza un diálogo modal etiquetado por el título de la app", () => {
    render(<AppShowcaseModal app={app} onClose={vi.fn()} />);

    const dialog = screen.getByRole("dialog", { name: "App Prueba" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveAttribute("aria-labelledby", "app-showcase-title");
  });

  it("mueve el foco al botón de cierre al abrir", () => {
    render(<AppShowcaseModal app={app} onClose={vi.fn()} />);

    expect(screen.getByRole("button", { name: "Cerrar ficha técnica" })).toHaveFocus();
  });

  it("llama a onClose una vez al pulsar Escape", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<AppShowcaseModal app={app} onClose={onClose} />);

    await user.keyboard("{Escape}");

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("llama a onClose al pulsar el botón 'Cerrar ficha'", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<AppShowcaseModal app={app} onClose={onClose} />);

    await user.click(screen.getByRole("button", { name: "Cerrar ficha" }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("cicla el foco con Tab desde el último elemento enfocable al primero", async () => {
    const user = userEvent.setup();
    render(<AppShowcaseModal app={app} onClose={vi.fn()} />);

    const first = screen.getByRole("button", { name: "Cerrar ficha técnica" });
    const last = screen.getByRole("button", { name: "Cerrar ficha" });

    last.focus();
    expect(last).toHaveFocus();

    await user.tab();

    expect(first).toHaveFocus();
  });

  it("devuelve el foco al elemento previo al abrir cuando se cierra", () => {
    const { rerender } = render(<AppShowcaseModal app={null} onClose={vi.fn()} />);
    const external = document.createElement("button");
    external.textContent = "Abrir ficha";
    document.body.appendChild(external);

    try {
      external.focus();
      expect(external).toHaveFocus();

      rerender(<AppShowcaseModal app={app} onClose={vi.fn()} />);
      expect(screen.getByRole("button", { name: "Cerrar ficha técnica" })).toHaveFocus();

      rerender(<AppShowcaseModal app={null} onClose={vi.fn()} />);
      expect(external).toHaveFocus();
    } finally {
      external.remove();
    }
  });
});
