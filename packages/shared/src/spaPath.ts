/**
 * Restaura rutas SPA redirigidas por el `404.html` de GitHub Pages (`?p=/ruta`)
 * antes de montar `BrowserRouter`.
 */
export function restoreSpaPath(basePath: string): void {
  if (typeof window === "undefined") return;

  const params = new URLSearchParams(window.location.search);
  const redirected = params.get("p");
  if (!redirected || !redirected.startsWith("/")) return;

  const normalizedBase = basePath.endsWith("/") ? basePath.slice(0, -1) : basePath;
  const cleanSubpath = redirected.startsWith(normalizedBase)
    ? redirected
    : `${normalizedBase}${redirected}`;

  params.delete("p");
  const remaining = params.toString();
  const nextUrl = `${cleanSubpath}${remaining ? `?${remaining}` : ""}${window.location.hash}`;
  window.history.replaceState(null, "", nextUrl);
}
