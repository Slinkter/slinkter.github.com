# ADR-0012: Movimiento con CSS e iconos con `lucide-react` + SVG de marca

- **Estado:** Aceptado
- **Fecha:** 2026-12-08
- **Complementa:** ADR-0005 (stack base)

## Contexto
La portada usa `motion` (Framer Motion) para animaciones de entrada y `react-icons` para iconos de marcas. Ninguna app moderna usa esas librerías. `lucide-react` es el estándar del monorepo pero no incluye iconos de marcas (GitHub, LinkedIn, X, React, Firebase…).

## Decisión
1. Las animaciones se implementan con CSS (utilidades de Tailwind y `@keyframes` en `base.css`) y con `IntersectionObserver` en un componente `Reveal` de `@portfolio/ui`.
2. Todas las animaciones se desactivan con `prefers-reduced-motion: reduce`.
3. Iconos de interfaz con `lucide-react`.
4. Iconos de marcas como SVG inline en `packages/ui/src/icons/brands.tsx`, solo los que se usan.
5. Sin `motion` ni `react-icons` en el monorepo.

## Consecuencias
- **Positivas:** menos dependencias; unos ~31 kB gzip menos en la portada; un solo sistema de iconos.
- **Negativas:** hay que reimplementar las entradas animadas; los SVG de marca se mantienen a mano.
- **Verificación:** prueba Vitest de `Reveal` (clase y observer) y comprobación de `reduced-motion` en e2e.
