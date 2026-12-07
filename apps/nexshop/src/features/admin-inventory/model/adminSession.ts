import { appEnv, type AppMode } from "@/shared";

export interface AdminAccessState {
  allowed: boolean;
  mode: AppMode;
  badgeLabel: string;
  noticeTitle: string;
  noticeDescription: string;
}

/**
 * Evalúa el acceso al panel de administración según el modo operativo.
 * - En modo `"sandbox"`, habilita el panel de demostración local claramente etiquetado.
 * - En modo `"firebase"`, NO permite autoselección de rol admin en el cliente;
 *   el privilegio debe provenir de Firebase Custom Claims (`token.admin == true`).
 */
export function resolveAdminAccess(
  mode: AppMode = appEnv.mode,
  hasVerifiedFirebaseAdminClaim = false,
): AdminAccessState {
  if (mode === "sandbox") {
    return {
      allowed: true,
      mode: "sandbox",
      badgeLabel: "Demo Sandbox (local)",
      noticeTitle: "Modo Demo Sandbox activo",
      noticeDescription:
        "Los cambios de inventario y pedidos se guardan únicamente en el almacenamiento local de tu navegador. En producción con Firebase, el acceso administrativo se restringe mediante Custom Claims (request.auth.token.admin == true) y firestore.rules.",
    };
  }

  if (hasVerifiedFirebaseAdminClaim) {
    return {
      allowed: true,
      mode: "firebase",
      badgeLabel: "Firebase Admin (Custom Claim)",
      noticeTitle: "Sesión administrativa verificada",
      noticeDescription:
        "Autorización validada mediante Custom Claim de Firebase y reforzada en firestore.rules.",
    };
  }

  return {
    allowed: false,
    mode: "firebase",
    badgeLabel: "Acceso restringido",
    noticeTitle: "Acceso restringido en modo Firebase",
    noticeDescription:
      "Por seguridad, NexShop no incluye selector de rol administrador en el cliente. Para administrar el inventario en modo Firebase se requiere una cuenta con Custom Claim `admin: true` asignado desde servidor y validado por firestore.rules.",
  };
}
