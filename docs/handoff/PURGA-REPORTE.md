# Reporte de la purga

Fecha: 2026-12-08. Rama `chore/purga`, sin push ni merge.

| Medida | Antes | Después |
|---|---|---|
| Archivos versionados | 464 | 477 |
| Tamaño versionado | 20,5 MB | 8,7 MB |
| Líneas TS/JS sin pruebas | 20 742 | 20905 (incluye el JSDoc nuevo) |
| Build `dist/` | 4,2 MB | 4,1 MB |
| Exportaciones sin JSDoc | 185 | 0 |

## Hecho
- Borrados: imágenes sin uso y originales PNG, script de migración, documentos de traspaso antiguos, código y una dependencia sin uso.
- `pages/` y `widgets/` de las demos organizados por slice; `useDebouncedValue` compartido.
- JSDoc en las APIs públicas y documentación actualizada con diagramas.

## Verificación
`lint`, `typecheck`, `test:coverage`, `build`, Playwright (21 pasan, 1 omitida) y backend (21 pasan).

## Pendiente
Ver [PENDIENTES.md](../plan/PENDIENTES.md). El PDF del diplomado se conserva.
