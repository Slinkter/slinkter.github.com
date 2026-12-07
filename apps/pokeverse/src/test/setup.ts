import "@portfolio/shared/zod";
import "@testing-library/jest-dom/vitest";

import { cleanup } from "@testing-library/react";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll } from "vitest";
import { pokemonRepository } from "@/entities/pokemon";
import { useCollectiblesStore } from "@/features/collectibles-deck";
import { handlers } from "./handlers";

export const server = setupServer(...handlers);

if (typeof window !== "undefined" && typeof window.matchMedia !== "function") {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => undefined,
      removeListener: () => undefined,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      dispatchEvent: () => false,
    }),
  });
}

beforeAll(() => {
  server.listen({ onUnhandledRequest: "error" });
});

afterEach(() => {
  cleanup();
  server.resetHandlers();
  window.localStorage.clear();
  pokemonRepository.clearCache();
  useCollectiblesStore.getState().clearAll();
});

afterAll(() => {
  server.close();
});
