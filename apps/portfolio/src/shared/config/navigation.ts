/** Enlace de navegación interna. */
export interface NavLink {
  readonly name: string;
  /** Ancla de la sección destino (debe existir en la página). */
  readonly href: `#${string}`;
}

/** Enlaces de la navegación principal, en orden de aparición. */
export const NAV_LINKS: readonly NavLink[] = [
  { name: "Inicio", href: "#hero" },
  { name: "Habilidades", href: "#skills" },
  { name: "Portafolio", href: "#projects" },
  { name: "Proyectos", href: "#experimental" },
  { name: "Contacto", href: "#contact" },
];

/** Altura de la barra fija, en píxeles, para desplazar sin tapar el destino. */
export const HEADER_OFFSET = 80;
