import fs from "node:fs";
import path from "node:path";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AppShell, Badge, Button, Card, CardBody, EmptyState, ErrorState, Input, ThemeToggleButton } from "./index";

const hexToLuminance = (hex: string): number => {
  const clean = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((offset) => {
    const channel = parseInt(clean.slice(offset, offset + 2), 16) / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0);
};

const contrastRatio = (fg: string, bg: string): number => {
  const l1 = hexToLuminance(fg);
  const l2 = hexToLuminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

const extractThemeVars = (css: string, selector: string): Record<string, string> => {
  const regex = new RegExp(`${selector}\\s*\\{([\\s\\S]*?)\\}`);
  const match = css.match(regex);
  const vars: Record<string, string> = {};
  if (!match?.[1]) return vars;
  for (const line of match[1].matchAll(/(--ds-[\w-]+):\s*(#[0-9a-fA-F]{6})/g)) {
    if (line[1] && line[2]) vars[line[1]] = line[2];
  }
  return vars;
};

describe("@portfolio/ui", () => {
  it("satisfies WCAG 2.2 AA contrast (>= 4.5:1) for all semantic light/dark pairs", () => {
    const css = fs.readFileSync(path.resolve(__dirname, "./styles/tokens.css"), "utf8");
    const light = extractThemeVars(css, ":root");
    const dark = extractThemeVars(css, ":root\\.dark");

    const pairs: Array<[string, string]> = [
      ["--ds-content", "--ds-canvas"],
      ["--ds-content", "--ds-surface"],
      ["--ds-content-muted", "--ds-canvas"],
      ["--ds-content-muted", "--ds-surface"],
      ["--ds-on-primary", "--ds-primary"],
      ["--ds-on-secondary", "--ds-secondary"],
      ["--ds-on-danger", "--ds-danger"],
      ["--ds-danger-content", "--ds-surface"],
      ["--ds-accent", "--ds-surface"],
      ["--ds-on-accent", "--ds-accent-solid"],
      ["--ds-on-success", "--ds-success"],
      ["--ds-on-warning", "--ds-warning"],
    ];

    for (const [label, theme] of [["light", light], ["dark", dark]] as const) {
      for (const [fgKey, bgKey] of pairs) {
        const fg = theme[fgKey];
        const bg = theme[bgKey];
        expect(fg, `${label} ${fgKey}`).toBeDefined();
        expect(bg, `${label} ${bgKey}`).toBeDefined();
        const ratio = contrastRatio(fg!, bg!);
        expect(ratio, `${label} ${fgKey} on ${bgKey} = ${ratio.toFixed(2)}`).toBeGreaterThanOrEqual(4.5);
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
