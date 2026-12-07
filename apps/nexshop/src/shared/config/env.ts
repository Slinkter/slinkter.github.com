import { z } from "zod";

/** Modo operativo de la tienda: Firebase real o Demo Sandbox local. */
export type AppMode = "firebase" | "sandbox";

/** Configuración mínima de Firebase cuando el modo `firebase` está activo. */
export interface FirebaseConfig {
  apiKey: string;
  projectId: string;
  authDomain?: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId?: string;
}

/** Estado resuelto de entorno sin exponer ni imprimir credenciales. */
export interface AppEnv {
  mode: AppMode;
  isSandbox: boolean;
  firebaseConfig: FirebaseConfig | null;
}

const nonEmptyTrimmed = z.string().trim().min(1);

const optionalTrimmed = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value && value.length > 0 ? value : undefined));

const rawFirebaseEnvSchema = z.object({
  VITE_FIREBASE_API_KEY: nonEmptyTrimmed,
  VITE_FIREBASE_PROJECT_ID: nonEmptyTrimmed,
  VITE_FIREBASE_AUTH_DOMAIN: optionalTrimmed,
  VITE_FIREBASE_STORAGE_BUCKET: optionalTrimmed,
  VITE_FIREBASE_MESSAGING_SENDER_ID: optionalTrimmed,
  VITE_FIREBASE_APP_ID: optionalTrimmed,
});

/**
 * Resuelve de forma segura si existen credenciales mínimas de Firebase
 * (`VITE_FIREBASE_API_KEY` y `VITE_FIREBASE_PROJECT_ID`) para operar en modo
 * `"firebase"` o conmutar automáticamente a `"sandbox"` sin lanzar errores.
 */
export function resolveAppEnv(rawEnv: Record<string, unknown>): AppEnv {
  const parsed = rawFirebaseEnvSchema.safeParse(rawEnv);

  if (!parsed.success) {
    return {
      mode: "sandbox",
      isSandbox: true,
      firebaseConfig: null,
    };
  }

  return {
    mode: "firebase",
    isSandbox: false,
    firebaseConfig: {
      apiKey: parsed.data.VITE_FIREBASE_API_KEY,
      projectId: parsed.data.VITE_FIREBASE_PROJECT_ID,
      authDomain: parsed.data.VITE_FIREBASE_AUTH_DOMAIN,
      storageBucket: parsed.data.VITE_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: parsed.data.VITE_FIREBASE_MESSAGING_SENDER_ID,
      appId: parsed.data.VITE_FIREBASE_APP_ID,
    },
  };
}

/** Entorno activo resuelto una sola vez en tiempo de arranque. */
export const appEnv: AppEnv = resolveAppEnv(
  import.meta.env as Record<string, unknown>,
);
