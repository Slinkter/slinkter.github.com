import { describe, expect, it } from "vitest";
import { projectApps, projectDemos, projectWorks, visibleWorks } from "./data";

describe("projectDemos", () => {
  it("tiene 4 elementos con ids únicos", () => {
    expect(projectDemos).toHaveLength(4);
    const ids = projectDemos.map((demo) => demo.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("cada demo tiene link que empieza por \"/projects/\" y termina en \"/\"", () => {
    for (const demo of projectDemos) {
      expect(demo.link.startsWith("/projects/")).toBe(true);
      expect(demo.link.endsWith("/")).toBe(true);
    }
  });
});

describe("visibleWorks", () => {
  it("no incluye trabajos con hidden: true y sí incluye los demás", () => {
    const hiddenWorks = projectWorks.filter((work) => work.hidden === true);
    const expectedVisible = projectWorks.filter((work) => work.hidden !== true);

    expect(hiddenWorks.length).toBeGreaterThan(0);

    const visible = visibleWorks();
    for (const hidden of hiddenWorks) {
      expect(visible).not.toContain(hidden);
    }
    for (const work of expectedVisible) {
      expect(visible).toContain(work);
    }
    expect(visible).toHaveLength(expectedVisible.length);
  });
});

describe("projectApps", () => {
  it("cada app tiene details con summary no vacío y al menos 1 highlight", () => {
    for (const app of projectApps) {
      expect(app.details).toBeDefined();
      expect(app.details?.summary.trim().length).toBeGreaterThan(0);
      expect(app.details?.highlights.length).toBeGreaterThanOrEqual(1);
    }
  });
});

describe("imágenes", () => {
  it("todas las imágenes son strings no vacíos", () => {
    const images = [
      ...projectDemos.map((demo) => demo.image),
      ...projectWorks.map((work) => work.image),
      ...projectApps.map((app) => app.image),
    ];
    for (const image of images) {
      expect(typeof image).toBe("string");
      expect(image.length).toBeGreaterThan(0);
    }
  });
});
