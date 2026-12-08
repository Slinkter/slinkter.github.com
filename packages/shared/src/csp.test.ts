import { describe, expect, it } from "vitest";
import { assertHttpsOrigins, createCspPlugin } from "./csp";

type TransformHook = (html: string) => Array<{ attrs: { content: string } }>;

const policyOf = (plugin: ReturnType<typeof createCspPlugin>): string => {
  const hook = plugin.transformIndexHtml as unknown as TransformHook;
  const [tag] = hook("");
  return tag!.attrs.content;
};

describe("createCspPlugin (ADR-0013)", () => {
  it("sin opciones mantiene la política estricta de las demos (connect-src 'self')", () => {
    const policy = policyOf(createCspPlugin());
    expect(policy).toContain("connect-src 'self';");
    expect(policy).toContain("img-src 'self' data:;");
    expect(policy).toContain("font-src 'self' data:;");
    expect(policy).not.toContain("run.app");
  });

  it("añade orígenes HTTPS concretos a connect-src sin tocar el resto", () => {
    const policy = policyOf(
      createCspPlugin({ connectSrc: ["https://sendcontactemail-abc-uc.a.run.app"] }),
    );
    expect(policy).toContain("connect-src 'self' https://sendcontactemail-abc-uc.a.run.app;");
    expect(policy).toContain("img-src 'self' data:;");
  });

  it("acepta fontSrc e imgSrc configurables", () => {
    const policy = policyOf(
      createCspPlugin({ fontSrc: ["https://fonts.example.com"], imgSrc: ["https://img.example.com"] }),
    );
    expect(policy).toContain("font-src 'self' data: https://fonts.example.com;");
    expect(policy).toContain("img-src 'self' data: https://img.example.com;");
  });

  it("rechaza orígenes que no son HTTPS exactos (evita inyección de directivas)", () => {
    expect(() => assertHttpsOrigins(["http://insegura.example"])).toThrow();
    expect(() => assertHttpsOrigins(["https://x.example; script-src *"])).toThrow();
    expect(() => assertHttpsOrigins(["https://x.example/ruta"])).toThrow();
    expect(() => createCspPlugin({ connectSrc: ["*"] })).toThrow();
  });

  it("solo se aplica en build", () => {
    expect(createCspPlugin().apply).toBe("build");
  });
});
