import { z } from "zod";

/**
 * Configura Zod en modo `jitless` para cumplir con CSP estricta (`script-src 'self'` sin `unsafe-eval`).
 * Debe importarse como primera línea en `main.tsx` de cada app.
 */
z.config({ jitless: true });
