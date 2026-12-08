# ADR-0007: Desarrollo AI-first guiado por specs

- **Estado:** Propuesto
- **Fecha:** 2026-12-07

## Contexto
El repo usa agentes de IA. Las instrucciones estaban repartidas y una (`GEMINI.md`) describía un stack retirado, lo que induce cambios erróneos.

## Decisión
1. `AGENTS.md` es la entrada única para cualquier agente; `CLAUDE.md` mantiene comandos y arquitectura; `GEMINI.md` solo remite a ambos.
2. Todo cambio de comportamiento empieza en una spec con criterios Given/When/Then ([flujo](../ai/FLUJO_AI.md)).
3. La verificación es automática (`pnpm check`, `pnpm test:e2e`); la persona revisa y decide.
4. El agente no publica, no despliega ni cambia reglas de seguridad sin aprobación.

## Consecuencias
- **Positivas:** contexto consistente y trazabilidad historia → spec → prueba.
- **Negativas:** specs y documentos deben actualizarse en el mismo cambio que el código.
