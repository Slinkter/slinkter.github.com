import { HEADER_OFFSET } from "@/shared/config/navigation";

/**
 * Desplaza suavemente a una sección del documento y mueve el foco a su inicio
 * (WCAG 2.4.3). No vuelve a desplazar al enfocar.
 *
 * @returns true si el destino existe y se procesó la navegación.
 */
export function scrollToSection(href: `#${string}`): boolean {
  const id = href.slice(1);
  const target = document.getElementById(id);
  if (!target) return false;

  const top = target.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET;
  window.scrollTo({ top, behavior: "smooth" });
  window.history.pushState(null, "", href);

  if (!target.hasAttribute("tabindex")) {
    target.setAttribute("tabindex", "-1");
    target.style.outline = "none";
  }
  target.focus({ preventScroll: true });
  return true;
}
