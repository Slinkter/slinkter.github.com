import "./zodConfig";
import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import {
  AppError,
  cn,
  createHttpClient,
  createLruCache,
  isAppError,
  isSafeHttpUrl,
  readStorage,
  restoreSpaPath,
  writeStorage,
} from "./index";

describe("@portfolio/shared", () => {
  describe("createLruCache", () => {
    it("promotes accessed entries and evicts the least recently used", () => {
      const cache = createLruCache<string, number>(2);
      cache.set("a", 1);
      cache.set("b", 2);
      cache.set("a", 10);
      expect(cache.size).toBe(2);
      expect(cache.get("a")).toBe(10);
      cache.set("c", 3);
      expect(cache.has("b")).toBe(false);
      expect(cache.get("a")).toBe(10);
      expect(cache.get("c")).toBe(3);
      expect(cache.delete("a")).toBe(true);
      expect(cache.size).toBe(1);
      cache.clear();
      expect(cache.size).toBe(0);
    });

    it("expires entries after ttlMs", () => {
      vi.useFakeTimers();
      const cache = createLruCache<string, string>(2, 1000);
      cache.set("k", "v");
      expect(cache.has("k")).toBe(true);
      expect(cache.get("k")).toBe("v");
      vi.advanceTimersByTime(1500);
      expect(cache.has("k")).toBe(false);
      cache.set("k2", "v2");
      vi.advanceTimersByTime(1500);
      expect(cache.get("k2")).toBeUndefined();
      vi.useRealTimers();
    });

    it("throws on invalid maxSize", () => {
      expect(() => createLruCache(0)).toThrow(RangeError);
    });
  });

  describe("createHttpClient", () => {
    it("parses valid JSON responses for relative and absolute paths", async () => {
      const fetchFn = vi.fn().mockImplementation(() =>
        Promise.resolve(new Response(JSON.stringify({ ok: true }), { status: 200 })),
      );
      const client = createHttpClient({ baseUrl: "https://api.example.com/", fetchFn });
      await expect(client.get("/items")).resolves.toEqual({ ok: true });
      await expect(client.get("https://other.example.com/data")).resolves.toEqual({ ok: true });
      expect(fetchFn).toHaveBeenCalledWith(
        "https://api.example.com/items",
        expect.objectContaining({ headers: expect.objectContaining({ Accept: "application/json" }) }),
      );
    });

    it("detects GitHub 403 and 429 rateLimit responses", async () => {
      const fetch403 = vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ message: "API rate limit exceeded" }), {
          status: 403,
          headers: { "x-ratelimit-remaining": "0", "x-ratelimit-reset": "1700000000" },
        }),
      );
      const client403 = createHttpClient({ baseUrl: "https://api.github.com", fetchFn: fetch403 });
      await expect(client403.get("/users/octocat")).rejects.toMatchObject({
        code: "rateLimit",
        status: 403,
        meta: { resetAt: 1700000000 * 1000, remaining: 0 },
      });

      const fetch429 = vi.fn().mockResolvedValue(new Response("slow down", { status: 429 }));
      const client429 = createHttpClient({ baseUrl: "https://api.github.com", fetchFn: fetch429 });
      await expect(client429.get("/users/octocat")).rejects.toMatchObject({ code: "rateLimit", status: 429 });
    });

    it("maps 404, 500, invalid JSON, network error, timeout, and caller abort", async () => {
      const client404 = createHttpClient({
        baseUrl: "https://api.example.com",
        fetchFn: vi.fn().mockResolvedValue(new Response("nope", { status: 404 })),
      });
      try {
        await client404.get("/missing");
        expect.fail("should throw");
      } catch (err) {
        expect(isAppError(err)).toBe(true);
        expect((err as AppError).code).toBe("notFound");
      }

      const client500 = createHttpClient({
        baseUrl: "https://api.example.com",
        fetchFn: vi.fn().mockResolvedValue(new Response("err", { status: 500 })),
      });
      await expect(client500.get("/err")).rejects.toMatchObject({ code: "http", status: 500 });

      const clientBadJson = createHttpClient({
        baseUrl: "https://api.example.com",
        fetchFn: vi.fn().mockResolvedValue(new Response("not-json", { status: 200 })),
      });
      await expect(clientBadJson.get("/bad")).rejects.toMatchObject({ code: "invalidResponse" });

      const clientNet = createHttpClient({
        baseUrl: "https://api.example.com",
        fetchFn: vi.fn().mockRejectedValue(new TypeError("Failed to fetch")),
      });
      await expect(clientNet.get("/net")).rejects.toMatchObject({ code: "network" });

      vi.useFakeTimers();
      const clientTimeout = createHttpClient({
        baseUrl: "https://api.example.com",
        timeoutMs: 50,
        fetchFn: (_input, init) =>
          new Promise((_resolve, reject) => {
            init?.signal?.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")));
          }),
      });
      const pending = clientTimeout.get("/slow");
      vi.advanceTimersByTime(60);
      await expect(pending).rejects.toMatchObject({ code: "timeout" });
      vi.useRealTimers();

      const external = new AbortController();
      external.abort();
      const clientAbort = createHttpClient({
        baseUrl: "https://api.example.com",
        fetchFn: (_input, init) =>
          Promise.reject(init?.signal?.aborted ? new DOMException("Aborted", "AbortError") : new Error("x")),
      });
      await expect(clientAbort.get("/aborted", { signal: external.signal })).rejects.toThrow("Aborted");
    });
  });

  describe("storage, sanitizeUrl, cn, restoreSpaPath", () => {
    it("reads/writes validated storage and handles errors safely", () => {
      const schema = z.array(z.string());
      window.localStorage.removeItem("missing-key");
      expect(readStorage("missing-key", schema, ["def"])).toEqual(["def"]);
      expect(writeStorage("test-key", ["a", "b"])).toBe(true);
      expect(readStorage("test-key", schema, [])).toEqual(["a", "b"]);
      window.localStorage.setItem("test-key", "{bad json");
      expect(readStorage("test-key", schema, ["fallback"])).toEqual(["fallback"]);
      window.localStorage.setItem("test-key", JSON.stringify({ wrong: 1 }));
      expect(readStorage("test-key", schema, ["schema-fallback"])).toEqual(["schema-fallback"]);

      const setSpy = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
        throw new Error("quota");
      });
      expect(writeStorage("quota-key", [1])).toBe(false);
      setSpy.mockRestore();
    });

    it("validates only http/https URLs", () => {
      expect(isSafeHttpUrl("https://example.com/img.png")).toBe(true);
      expect(isSafeHttpUrl("http://example.com/img.png")).toBe(true);
      expect(isSafeHttpUrl("javascript:alert(1)")).toBe(false);
      expect(isSafeHttpUrl("not a url")).toBe(false);
    });

    it("merges custom tailwind tokens with cn", () => {
      expect(cn("rounded-control", "rounded-card")).toBe("rounded-card");
    });

    it("restores ?p= redirected SPA route via history.replaceState and ignores normal URLs", () => {
      const replaceSpy = vi.spyOn(window.history, "replaceState");
      window.history.pushState(null, "", "/projects/devbites/");
      restoreSpaPath("/projects/devbites/");
      expect(replaceSpy).not.toHaveBeenCalled();

      window.history.pushState(null, "", "/projects/devbites/?p=/recipe/52772&tab=1#ing");
      restoreSpaPath("/projects/devbites");
      expect(replaceSpy).toHaveBeenCalledWith(null, "", "/projects/devbites/recipe/52772?tab=1#ing");
      replaceSpy.mockRestore();
    });
  });
});
