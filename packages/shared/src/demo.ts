/** Ruta del transporte demo: devuelve el JSON de respuesta o `undefined` si no la atiende. */
export type DemoRoute = (url: URL) => unknown;

/** Imagen local (SVG en `data:`) generada a partir de un texto. No requiere red. */
export function demoImage(label: string): string {
  const hue = [...label].reduce((sum, char) => (sum + char.charCodeAt(0) * 7) % 360, 0);
  const text = label.slice(0, 28).replace(/[<>&"']/g, "");
  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480">`,
    `<rect width="640" height="480" fill="hsl(${hue} 55% 88%)"/>`,
    `<circle cx="320" cy="200" r="90" fill="hsl(${hue} 55% 55%)"/>`,
    `<text x="320" y="380" text-anchor="middle" font-family="system-ui,sans-serif" font-size="32" fill="hsl(${hue} 60% 22%)">${text}</text>`,
    `</svg>`,
  ].join("");
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/** Resuelve una petición solo con rutas locales; sin coincidencia responde 404. */
export function createDemoFetch(routes: readonly DemoRoute[]): typeof fetch {
  return (input) => {
    const url = new URL(input instanceof Request ? input.url : input, "http://demo.invalid");
    for (const route of routes) {
      const body = route(url);
      if (body !== undefined) {
        return Promise.resolve(Response.json(body));
      }
    }
    return Promise.resolve(Response.json({ message: "Sin datos demo" }, { status: 404 }));
  };
}

/** Sustituye `fetch` al arrancar la app: ninguna petición de datos sale del navegador. */
export function installDemoTransport(routes: readonly DemoRoute[]): void {
  globalThis.fetch = createDemoFetch(routes);
}
