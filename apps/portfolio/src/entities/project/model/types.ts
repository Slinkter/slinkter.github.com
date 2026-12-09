/** Punto destacado de un proyecto. */
export interface ProjectHighlight {
  readonly title: string;
  readonly detail: string;
}

/** Contenido de la ficha técnica de un proyecto. */
export interface ProjectDetails {
  readonly summary: string;
  readonly highlights: readonly ProjectHighlight[];
}

/** Demo web publicada dentro del propio sitio (/projects/<slug>/). */
export interface ProjectDemo {
  readonly id: number;
  readonly name: string;
  readonly image: string;
  readonly link: string;
  readonly tags: readonly string[];
}

/** Trabajo profesional o aplicación móvil. Con `details` abre la ficha técnica. */
export interface ProjectWork {
  readonly name: string;
  readonly role: string;
  readonly description: string;
  readonly image: string;
  readonly link?: string;
  readonly tags: readonly string[];
  readonly hidden?: boolean;
  readonly details?: ProjectDetails;
}
