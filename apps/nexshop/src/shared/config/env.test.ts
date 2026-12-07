import { describe, expect, it } from "vitest";
import { resolveAppEnv } from "./env";

describe("resolveAppEnv", () => {
  it("activa modo sandbox automáticamente cuando faltan variables Firebase", () => {
    const result = resolveAppEnv({});
    expect(result).toEqual({
      mode: "sandbox",
      isSandbox: true,
      firebaseConfig: null,
    });
  });

  it("activa modo sandbox si las variables Firebase están vacías o solo espacios", () => {
    const result = resolveAppEnv({
      VITE_FIREBASE_API_KEY: "   ",
      VITE_FIREBASE_PROJECT_ID: "",
    });
    expect(result.mode).toBe("sandbox");
    expect(result.isSandbox).toBe(true);
    expect(result.firebaseConfig).toBeNull();
  });

  it("activa modo firebase cuando existen API key y projectId válidos", () => {
    const result = resolveAppEnv({
      VITE_FIREBASE_API_KEY: "test-key-123",
      VITE_FIREBASE_PROJECT_ID: "nexshop-demo",
      VITE_FIREBASE_AUTH_DOMAIN: "nexshop-demo.firebaseapp.com",
      VITE_FIREBASE_STORAGE_BUCKET: " ",
    });

    expect(result.mode).toBe("firebase");
    expect(result.isSandbox).toBe(false);
    expect(result.firebaseConfig).toEqual({
      apiKey: "test-key-123",
      projectId: "nexshop-demo",
      authDomain: "nexshop-demo.firebaseapp.com",
      storageBucket: undefined,
      messagingSenderId: undefined,
      appId: undefined,
    });
  });
});
