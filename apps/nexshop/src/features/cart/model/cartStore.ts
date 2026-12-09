import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product } from "@/entities/product";
import {
  validateCoupon,
  type CouponCode,
} from "./coupons";

/** Clave de persistencia en `localStorage` para el carrito de NexShop. */
export const CART_STORAGE_KEY = "nexshop-cart-v1";

/** Artículo guardado en el carrito con tope de stock. */
export interface CartItem {
  productId: string;
  title: string;
  price: number;
  thumbnail: string;
  stock: number;
  quantity: number;
}

/** Estado y acciones del carrito. */
export interface CartStoreState {
  items: CartItem[];
  couponCode: CouponCode | null;
  isDrawerOpen: boolean;
  lastAnnouncement: string;
  addItem: (product: Product, quantity?: number) => boolean;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  applyCoupon: (
    rawCode: string,
  ) => { ok: true; code: CouponCode } | { ok: false; error: string };
  removeCoupon: () => void;
  clearCart: () => void;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
}

/**
 * Store Zustand v5 persistido (`nexshop-cart-v1`) con control estricto de stock
 * y mensajes accesibles para regiones `aria-live="polite"`.
 */
export const useCartStore = create<CartStoreState>()(
  persist(
    (set, get) => ({
      items: [],
      couponCode: null,
      isDrawerOpen: false,
      lastAnnouncement: "",

      addItem(product, quantity = 1) {
        if (!product.active || product.stock <= 0) {
          set({
            lastAnnouncement: `${product.title} está agotado y no puede añadirse.`,
          });
          return false;
        }

        const safeQty = Math.max(1, Math.floor(quantity));
        const currentItems = get().items;
        const existing = currentItems.find(
          (item) => item.productId === product.id,
        );

        if (existing) {
          const cappedQuantity = Math.min(
            product.stock,
            existing.quantity + safeQty,
          );
          const reachedLimit = cappedQuantity === existing.quantity;

          set({
            items: currentItems.map((item) =>
              item.productId === product.id
                ? {
                    ...item,
                    price: product.price,
                    stock: product.stock,
                    thumbnail: product.thumbnail,
                    quantity: cappedQuantity,
                  }
                : item,
            ),
            lastAnnouncement: reachedLimit
              ? `Has alcanzado el stock máximo (${product.stock}) de ${product.title}.`
              : `${product.title} actualizado a ${cappedQuantity} unidades en el carrito.`,
          });
          return !reachedLimit;
        }

        const initialQuantity = Math.min(product.stock, safeQty);
        set({
          items: [
            ...currentItems,
            {
              productId: product.id,
              title: product.title,
              price: product.price,
              thumbnail: product.thumbnail,
              stock: product.stock,
              quantity: initialQuantity,
            },
          ],
          lastAnnouncement: `${product.title} añadido al carrito (${initialQuantity}).`,
        });
        return true;
      },

      updateQuantity(productId, quantity) {
        const currentItems = get().items;
        const target = currentItems.find((item) => item.productId === productId);
        if (!target) return;

        if (quantity <= 0) {
          set({
            items: currentItems.filter((item) => item.productId !== productId),
            lastAnnouncement: `${target.title} eliminado del carrito.`,
          });
          return;
        }

        const capped = Math.min(target.stock, Math.floor(quantity));
        set({
          items: currentItems.map((item) =>
            item.productId === productId ? { ...item, quantity: capped } : item,
          ),
          lastAnnouncement: `Cantidad de ${target.title} actualizada a ${capped}.`,
        });
      },

      removeItem(productId) {
        const currentItems = get().items;
        const target = currentItems.find((item) => item.productId === productId);
        if (!target) return;

        const remaining = currentItems.filter(
          (item) => item.productId !== productId,
        );
        set({
          items: remaining,
          couponCode: remaining.length === 0 ? null : get().couponCode,
          lastAnnouncement: `${target.title} eliminado del carrito.`,
        });
      },

      applyCoupon(rawCode) {
        const result = validateCoupon(rawCode);
        if (!result.ok) {
          return { ok: false, error: result.error };
        }
        set({
          couponCode: result.coupon.code,
          lastAnnouncement: `Cupón ${result.coupon.code} aplicado.`,
        });
        return { ok: true, code: result.coupon.code };
      },

      removeCoupon() {
        set({
          couponCode: null,
          lastAnnouncement: "Cupón removido del carrito.",
        });
      },

      clearCart() {
        set({
          items: [],
          couponCode: null,
          lastAnnouncement: "Carrito vaciado.",
        });
      },

      openDrawer() {
        set({ isDrawerOpen: true });
      },

      closeDrawer() {
        set({ isDrawerOpen: false });
      },

      toggleDrawer() {
        set((state) => ({ isDrawerOpen: !state.isDrawerOpen }));
      },
    }),
    {
      name: CART_STORAGE_KEY,
      partialize: (state) => ({
        items: state.items,
        couponCode: state.couponCode,
      }),
    },
  ),
);
