import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  canTransitionOrderStatus,
  orderSchema,
  orderStatusSchema,
} from "./schema";
import type { Order, OrderStatus } from "./types";

/** Clave de persistencia versionada para el historial local de órdenes. */
export const ORDERS_STORAGE_KEY = "nexshop-orders-v1";

/** Pedidos guardados y sus acciones. */
export interface OrderStoreState {
  orders: Order[];
  addOrder: (order: Order) => Order;
  updateOrderStatus: (
    orderId: string,
    nextStatus: OrderStatus,
  ) => { ok: true; order: Order } | { ok: false; error: string };
  getOrderById: (orderId: string) => Order | undefined;
  clearOrders: () => void;
}

/**
 * Store Zustand v5 persistido en `localStorage` bajo `nexshop-orders-v1`.
 * Valida cada orden con Zod v4 antes de almacenarla y nunca persiste PAN ni CVC.
 */
export const useOrderStore = create<OrderStoreState>()(
  persist(
    (set, get) => ({
      orders: [],

      addOrder(order) {
        const sanitized = orderSchema.parse(order);
        set((state) => ({
          orders: [sanitized, ...state.orders],
        }));
        return sanitized;
      },

      updateOrderStatus(orderId, nextStatus) {
        const parsedStatus = orderStatusSchema.safeParse(nextStatus);
        if (!parsedStatus.success) {
          return { ok: false, error: "Estado de pedido inválido." };
        }

        const existing = get().orders.find((entry) => entry.id === orderId);
        if (!existing) {
          return { ok: false, error: "Pedido no encontrado." };
        }

        if (!canTransitionOrderStatus(existing.status, parsedStatus.data)) {
          return {
            ok: false,
            error: `Transición no permitida de "${existing.status}" a "${parsedStatus.data}".`,
          };
        }

        const updated: Order = {
          ...existing,
          status: parsedStatus.data,
        };

        set((state) => ({
          orders: state.orders.map((entry) =>
            entry.id === orderId ? updated : entry,
          ),
        }));

        return { ok: true, order: updated };
      },

      getOrderById(orderId) {
        return get().orders.find((entry) => entry.id === orderId);
      },

      clearOrders() {
        set({ orders: [] });
      },
    }),
    {
      name: ORDERS_STORAGE_KEY,
      partialize: (state) => ({ orders: state.orders }),
    },
  ),
);
