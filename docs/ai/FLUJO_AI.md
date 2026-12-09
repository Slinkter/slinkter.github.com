# Flujo de trabajo con IA

## Dos modos

| | AI-augmented | AI-first |
|---|---|---|
| Quién escribe | La persona, con ayuda del agente | El agente, a partir de una spec |
| Quién decide | La persona | La persona (aprueba spec y resultado) |
| Cuándo | Seguridad, `functions/`, arquitectura, textos del perfil | Componentes, pruebas, refactors acotados, documentación, accesibilidad |

## Ciclo

| Paso | Entregable | Aprueba |
|---|---|---|
| 1. Historia | Fila en `HISTORIAS_DE_USUARIO.md` | Persona |
| 2. Spec | [Plantilla](PLANTILLAS.md) | Persona |
| 3. Plan | Archivos a tocar y pruebas | Persona si es P0 o arquitectura |
| 4. Prueba | Falla antes del cambio | — |
| 5. Código | Mínimo para cumplir la spec | — |
| 6. Verificación | `pnpm check` y `pnpm test:e2e` | — |
| 7. Revisión | Diff y docs actualizados | Persona |

La portada, las apps y los paquetes tienen pruebas con Vitest. `functions/` tiene pruebas con `node --test`.

`pnpm check` no incluye `functions/`. Si la cambias, ejecuta `node --test functions/test/*.test.js`.

## Definición de terminado
- [ ] Criterios de aceptación cumplidos y probados
- [ ] `pnpm check` y `pnpm test:e2e` en verde
- [ ] Sin secretos ni datos personales nuevos en el código
- [ ] Accesibilidad: teclado, foco, contraste
- [ ] Spec, historia y ADR actualizados si cambió el comportamiento

## Prompts

**Especificar**
```text
Lee AGENTS.md y docs/PRD.md. Escribe la spec para <HU-ID> con la plantilla.
Marca como pregunta abierta todo lo que no puedas verificar. No escribas código.
```

**Implementar**
```text
Implementa <ruta de la spec>. Escribe primero las pruebas de sus criterios.
No cambies nada fuera del alcance. Termina con pnpm check y pnpm test:e2e y pega el resultado.
```

**Revisar**
```text
Revisa el diff contra <ruta de la spec> y docs/DESIGN_SYSTEM.md.
Reporta solo defectos con archivo, línea y escenario que falla.
```

**Corregir un hallazgo**
```text
Corrige <punto> de docs/plan/PENDIENTES.md. Primero una prueba que lo reproduzca.
```
