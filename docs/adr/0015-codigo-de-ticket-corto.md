# ADR-0015: Código de ticket corto y fechas en hora de Lima

- **Estado:** Aceptado
- **Fecha:** 2026-12-08

## Contexto
El ticket era el ID automático de Firestore (20 caracteres), difícil de copiar o dictar. Las fechas salían en UTC porque Cloud Functions corre en esa zona.

## Decisión
1. El ID del documento es `MSJ-XXXXXX`: 6 caracteres aleatorios (`crypto.randomInt`) de un alfabeto sin `0`, `O`, `1`, `I` ni `L` (`functions/ticket.js`).
2. Antes de usarlo se comprueba que esté libre y se escribe con `create()`, que nunca sobrescribe.
3. La consulta acepta minúsculas, espacios o el código sin guion. Los ID antiguos siguen funcionando.
4. Las fechas se formatean con `America/Lima` (`functions/dates.js`).

## Consecuencias
- **Positivas:** código fácil de leer; hora correcta para el usuario.
- **Negativas:** hay unos 887 millones de combinaciones, menos que antes, y la consulta no limita los intentos. Expone nombre, fecha y estado. Riesgo aceptado; la mejora está en [pendientes](../plan/PENDIENTES.md).
- **Verificación:** `functions/test/ticket.test.js`.
