import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { ProjectDemo, ProjectWork } from "../model/types";
import { ProjectCard } from "./ProjectCard";
import { WorkCard } from "./WorkCard";

const work: ProjectWork = {
  name: "Empresa Demo",
  role: "Developer",
  description: "Descripción",
  image: "data:image/png;base64,iVBORw0KGgo=",
  tags: ["React"],
  link: "https://example.com",
};

const workWithoutLink: ProjectWork = {
  name: work.name,
  role: work.role,
  description: work.description,
  image: work.image,
  tags: work.tags,
};

const demo: ProjectDemo = {
  id: 1,
  name: "DevBites — GitHub Explorer",
  image: "data:image/png;base64,iVBORw0KGgo=",
  link: "/projects/devbites/",
  tags: ["React 19"],
};

describe("WorkCard", () => {
  it("muestra el rol, el nombre como encabezado nivel 3 y un enlace externo seguro", () => {
    render(<WorkCard work={work} />);

    expect(screen.getByText("Developer")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3, name: "Empresa Demo" })).toBeInTheDocument();

    const link = screen.getByRole("link", { name: /Ver proyecto/ });
    expect(link).toHaveAccessibleName(/Empresa Demo/);
    expect(link).toHaveAttribute("href", "https://example.com");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link.getAttribute("rel")).toContain("noopener");
  });

  it("con onSelect muestra un botón de ficha técnica que llama a onSelect con el trabajo", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<WorkCard work={work} onSelect={onSelect} />);

    const button = screen.getByRole("button", { name: "Ver ficha técnica de Empresa Demo" });
    expect(screen.queryByRole("link")).not.toBeInTheDocument();

    await user.click(button);

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith(work);
  });

  it("sin link ni onSelect no muestra enlaces ni botones", () => {
    render(<WorkCard work={workWithoutLink} />);

    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});

describe("ProjectCard", () => {
  it("muestra el nombre completo, las etiquetas y un enlace con el nombre corto y href de la demo", () => {
    render(<ProjectCard demo={demo} />);

    expect(screen.getByRole("heading", { level: 3, name: "DevBites — GitHub Explorer" })).toBeInTheDocument();
    expect(screen.getByText("React 19")).toBeInTheDocument();

    const link = screen.getByRole("link", { name: /Ver demo de/ });
    expect(link).toHaveAccessibleName(/Ver demo de/);
    expect(link).toHaveAccessibleName(/DevBites/);
    expect(link).toHaveAttribute("href", demo.link);
  });
});
