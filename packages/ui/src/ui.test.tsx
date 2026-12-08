import fs from "node:fs";
import path from "node:path";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AppShell, Badge, Button, Card, CardBody, EmptyState, ErrorState, Input, ThemeToggleButton } from "./index";

type RGB = [number, number, number];

const channelToLinear = (channel: number): number =>
  channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;

const luminance = ([r, g, b]: RGB): number =>
  0.2126 * channelToLinear(r / 255) + 0.7152 * channelToLinear(g / 255) + 0.0722 * channelToLinear(b / 255);

const contrastRatio = (fg: RGB, bg: RGB): number => {
  const l1 = luminance(fg);
  const l2 = luminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

const parseColor = (value: string): RGB => {
  const hex = value.match(/^#([0-9a-fA-F]{6})$/);
  if (hex?.[1]) {
    const n = parseInt(hex[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const triple = value.trim().split(/\s+/).map(Number);
  if (triple.length === 3 && triple.every((c) => Number.isFinite(c))) {
    return [triple[0]!, triple[1]!, triple[2]!];
  }
  throw new Error(`Color no reconocido: ${value}`);
};

/** Extrae las variables de un bloque de tokens (hex o tripletas RGB). */
const extractThemeVars = (css: string, selector: string): Record<string, RGB> => {
  const regex = new RegExp(`${selector}\\s*\\{([\\s\\S]*?)\\}`);
  const match = css.match(regex);
  const vars: Record<string, RGB> = {};
  if (!match?.[1]) return vars;
  for (const line of match[1].matchAll(/(--[\w-]+):\s*(#[0-9a-fA-F]{6}|\d{1,3} \d{1,3} \d{1,3});/g)) {
    if (line[1] && line[2]) vars[line[1]] = parseColor(line[2]);
  }
  return vars;
};

describe("@portfolio/ui", () => {
  it("satisfies WCAG 2.2 AA contrast (>= 4.5:1 texto) for the unified design system, light and dark", () => {
    const css = fs.readFileSync(path.resolve(__dirname, "./styles/tokens.css"), "utf8");
    const light = extractThemeVars(css, ":root");
    const dark = extractThemeVars(css, ":root\\.dark");

    const pairs: Array<[string, string]> = [
      ["--text-main", "--surface-base"],
      ["--text-main", "--surface-elevated"],
      ["--text-main", "--surface-section"],
      ["--text-muted", "--surface-base"],
      ["--text-muted", "--surface-elevated"],
      ["--text-muted", "--surface-section"],
      ["--text-muted", "--surface-footer"],
      ["--on-brand", "--brand-primary"],
      ["--brand-primary", "--surface-base"],
      ["--brand-primary", "--surface-elevated"],
      ["--status-on-danger", "--status-danger"],
      ["--status-danger-content", "--surface-elevated"],
      ["--status-on-success", "--status-success"],
      ["--status-on-warning", "--status-warning"],
    ];

    for (const [label, theme] of [["light", light], ["dark", dark]] as const) {
      for (const [fgKey, bgKey] of pairs) {
        const fg = theme[fgKey];
        const bg = theme[bgKey];
        expect(fg, `${label} ${fgKey}`).toBeDefined();
        expect(bg, `${label} ${bgKey}`).toBeDefined();
        const ratio = contrastRatio(fg!, bg!);
        expect(ratio, `${label} ${fgKey} sobre ${bgKey} = ${ratio.toFixed(2)}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("renders interactive primitives with accessible names and states", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();

    render(
      <AppShell brand={<span>TestApp</span>}>
        <Card>
          <CardBody>
            <Input id="search" label="Buscar" error="Campo requerido" />
            <Badge tone="accent">Nuevo</Badge>
            <Button onClick={onRetry}>Acción</Button>
            <ThemeToggleButton />
            <EmptyState title="Vacío" description="Sin datos" />
            <ErrorState message="Error de red" onRetry={onRetry} />
          </CardBody>
        </Card>
      </AppShell>,
    );

    expect(screen.getByLabelText("Buscar")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getAllByRole("alert")).toHaveLength(2);
    expect(screen.getByText("Campo requerido")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Reintentar/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
