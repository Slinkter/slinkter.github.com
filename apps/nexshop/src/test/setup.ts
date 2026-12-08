import "@portfolio/shared/zod";
import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll } from "vitest";
import { useOrderStore } from "@/entities/order";
import { resetSandboxOverlay } from "@/entities/product";
import { useCartStore } from "@/features/cart";
import { handlers } from "./handlers";

export const server = setupServer(...handlers);

beforeAll(() => {
  server.listen({ onUnhandledRequest: "error" });
});

afterEach(() => {
  cleanup();
  server.resetHandlers();
  window.localStorage.clear();
  resetSandboxOverlay();
  useCartStore.setState({
    items: [],
    couponCode: null,
    isDrawerOpen: false,
    lastAnnouncement: "",
  });
  useOrderStore.setState({ orders: [] });
});

afterAll(() => {
  server.close();
});
