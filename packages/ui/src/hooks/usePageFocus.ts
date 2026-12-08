import { useEffect, useRef } from "react";

/**
 * Tras un cambio de ruta en una SPA: actualiza el título del documento con el h1
 * de la página y mueve el foco a ese h1 (WCAG 2.4.2 y 2.4.3). En la carga inicial
 * solo actualiza el título, para no robar el foco al entrar.
 */
export function usePageFocus(pathname: string, appName: string): void {
  const isFirstRender = useRef(true);

  useEffect(() => {
    const heading = document.querySelector<HTMLElement>("main h1") ?? document.querySelector<HTMLElement>("h1");
    const label = heading?.textContent?.trim();
    document.title = label ? `${label} — ${appName}` : appName;

    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (heading) {
      if (!heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "-1");
      heading.focus({ preventScroll: false });
    }
  }, [pathname, appName]);
}
