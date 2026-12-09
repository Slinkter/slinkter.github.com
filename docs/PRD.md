# PRD — Portafolio Slinkter

> Redactado a partir del código y la documentación existentes. Los objetivos y metas son una **propuesta**: confírmalos.

## Problema
Quien evalúa a Luis para un puesto o proyecto necesita comprobar en pocos minutos su experiencia y la calidad de su trabajo.

## Usuarios
| Persona | Necesita |
|---|---|
| Reclutador | Entender el perfil y descargar el CV rápido |
| Líder técnico | Ver demos, código, arquitectura y decisiones |
| Cliente potencial | Ver trabajos reales y contactar |

## Objetivos
1. Presentar perfil, experiencia y proyectos en una sola página.
2. Demostrar competencia con 4 aplicaciones navegables.
3. Recibir contactos y permitir consultar su estado.

## Métricas propuestas (hoy no hay medición)
| Métrica | Meta |
|---|---|
| Lighthouse (rendimiento, accesibilidad, SEO) | ≥ 90 |
| LCP en móvil | < 2.5 s |
| Hallazgos P0 abiertos | 0 |

## Alcance
- Portada, DevBites, PokeVerse, NexShop (checkout simulado), SocialGallery y formulario de contacto.

## Fuera de alcance
- Cobros reales, cuentas de usuario, CMS, multidioma.

## Restricciones
- Las 4 apps son demos sin red ([ADR-0009](adr/0009-apps-demo-sin-red.md)).
- Hosting estático (GitHub Pages); correo vía Firebase Functions y Resend.
- Sin secretos en el repositorio.
- Conservar `apps/portfolio/src/cv/`, `apps/portfolio/src/diplomado/`, `apps/portfolio/public/cv-luis-cueva.pdf` y `functions/`.
