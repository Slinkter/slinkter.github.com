# ADR-0011: Un único design system, el de la portada, usado por todo el monorepo

- **Estado:** Aceptado
- **Fecha:** 2026-12-08
- **Modifica:** ADR-0005 (tipografía y tokens de `@portfolio/ui`)
- **Reemplaza:** ADR-0008 (dos capas de tokens)

## Contexto
La portada usa tokens RGB (`brand-primary`, `surface-*`, `content-*`), Plus Jakarta Sans y clases semánticas propias. `@portfolio/ui` usa tokens `--ds-*` con Inter y Space Grotesk. Mantener dos sistemas obliga a dos conjuntos de componentes y de tests de contraste.

## Decisión
1. El sistema de diseño de la portada es el único. `packages/ui/src/styles/tokens.css` define los tokens (claro "Arctic Light", oscuro "Deep Void") y `@theme` los expone como utilidades de Tailwind 4.
2. Tipografía única: `@fontsource-variable/plus-jakarta-sans`, auto-alojada. Se retiran Inter y Space Grotesk.
3. `@portfolio/ui` aporta los componentes compartidos (`Button`, `Input`, `Badge`, `Section`, `Reveal`, `Skeleton`, `ThemeToggleButton`, `ErrorBoundary`) con los estados de la portada.
4. Las 4 apps adoptan el sistema. Durante la migración existe una capa de alias temporal (`canvas→surface-base`, `primary→brand-primary`, …) que se elimina al final.
5. `useTheme` lee la clave antigua `"theme"` como respaldo para no perder la preferencia guardada.

## Consecuencias
- **Positivas:** coherencia visual y de accesibilidad en todo el monorepo; un solo lugar para cambiar tokens.
- **Negativas:** las apps cambian de aspecto a propósito; hay que revisar contraste en ambos temas con capturas.
- **Verificación:** `packages/ui/src/ui.test.tsx` comprueba contraste AA (texto ≥ 4.5:1, componentes ≥ 3:1) en claro y oscuro.
