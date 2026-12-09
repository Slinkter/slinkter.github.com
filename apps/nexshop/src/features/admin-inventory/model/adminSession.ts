/** Textos del aviso de acceso al panel. */
export interface AdminAccessState {
  badgeLabel: string;
  noticeTitle: string;
  noticeDescription: string;
}

/** El panel es una demo: no hay cuentas ni servidor. */
export const ADMIN_DEMO_NOTICE: AdminAccessState = {
  badgeLabel: "Demo Sandbox (local)",
  noticeTitle: "Modo Demo Sandbox activo",
  noticeDescription:
    "Los cambios de inventario y pedidos se guardan únicamente en el almacenamiento local de tu navegador.",
};
