import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { AppError, isAppError } from "@portfolio/shared";
import {
  buildRateLimitError,
  createDeveloperRepository,
  isValidGithubUsername,
  toDeveloperProfile,
  toDeveloperRepo,
  toDeveloperSummary,
} from "./index";
import { MOCK_OCTOCAT_REPOS, MOCK_OCTOCAT_USER } from "@/test/handlers";
import { server } from "@/test/server";

describe("entities/developer — validación y adaptadores", () => {
  it("valida nombres de usuario con la regex oficial de GitHub", () => {
    expect(isValidGithubUsername("octocat")).toBe(true);
    expect(isValidGithubUsername("a")).toBe(true);
    expect(isValidGithubUsername("dev-user-99")).toBe(true);
    expect(isValidGithubUsername("a".repeat(39))).toBe(true);

    expect(isValidGithubUsername("")).toBe(false);
    expect(isValidGithubUsername("   ")).toBe(false);
    expect(isValidGithubUsername("-octocat")).toBe(false);
    expect(isValidGithubUsername("octocat-")).toBe(false);
    expect(isValidGithubUsername("octo--cat")).toBe(false);
    expect(isValidGithubUsername("octo@cat")).toBe(false);
    expect(isValidGithubUsername("a".repeat(40))).toBe(false);
  });

  it("sanitiza URLs inseguras en adaptadores de perfil, resumen y repositorio", () => {
    const profile = toDeveloperProfile({
      ...MOCK_OCTOCAT_USER,
      blog: "javascript:alert(1)",
      avatar_url: "javascript:evil()",
      html_url: "ftp://github.com/octocat",
    });

    expect(profile.blogUrl).toBeNull();
    expect(profile.avatarUrl).toBe("");
    expect(profile.profileUrl).toBe("https://github.com/octocat");

    const summary = toDeveloperSummary({
      id: 1,
      login: "octocat",
      avatar_url: "https://avatars.githubusercontent.com/u/1",
      html_url: "javascript:void(0)",
    });
    expect(summary.profileUrl).toBe("https://github.com/octocat");

    const repo = toDeveloperRepo({
      ...MOCK_OCTOCAT_REPOS[0]!,
      html_url: "data:text/html,bad",
      description: "   ",
      language: "",
    });
    expect(repo.description).toBeNull();
    expect(repo.language).toBeNull();
    expect(repo.htmlUrl).toContain("https://github.com/");
  });

  it("construye mensajes legibles con hora de reinicio para AppError rateLimit", () => {
    const withReset = buildRateLimitError(
      new AppError("rateLimit", "limit", 403, { resetAt: 1767225600000 }),
    );
    expect(withReset.code).toBe("rateLimit");
    expect(withReset.message).toMatch(/\d{2}:\d{2}/);

    const withoutReset = buildRateLimitError(
      new AppError("rateLimit", "limit", 429),
    );
    expect(withoutReset.message).toContain("Intenta nuevamente en unos minutos");
  });
});

describe("entities/developer — repositorio con caché LRU y rate-limit", () => {
  it("obtiene perfil y repositorios, luego responde desde caché sin repetir llamadas HTTP", async () => {
    let profileHits = 0;
    let repoHits = 0;

    server.use(
      http.get("https://api.github.com/users/octocat", () => {
        profileHits += 1;
        return HttpResponse.json(MOCK_OCTOCAT_USER);
      }),
      http.get("https://api.github.com/users/octocat/repos", () => {
        repoHits += 1;
        return HttpResponse.json(MOCK_OCTOCAT_REPOS);
      }),
    );

    const repo = createDeveloperRepository({ persistToStorage: true });

    const firstProfile = await repo.getProfile("octocat");
    expect(firstProfile.fromCache).toBe(false);
    expect(firstProfile.profile.login).toBe("octocat");
    expect(profileHits).toBe(1);

    const secondProfile = await repo.getProfile("octocat");
    expect(secondProfile.fromCache).toBe(true);
    expect(profileHits).toBe(1);

    const firstRepos = await repo.getRepos("octocat");
    expect(firstRepos.fromCache).toBe(false);
    expect(firstRepos.repos).toHaveLength(2);
    expect(repoHits).toBe(1);

    const secondRepos = await repo.getRepos("octocat");
    expect(secondRepos.fromCache).toBe(true);
    expect(repoHits).toBe(1);

    // Una nueva instancia recupera el perfil desde localStorage sin golpear la API
    const secondInstance = createDeveloperRepository({ persistToStorage: true });
    const fromStorage = await secondInstance.getProfile("octocat");
    expect(fromStorage.fromCache).toBe(true);
    expect(profileHits).toBe(1);

    repo.clearCache();
  });

  it("bloquea usernames inválidos sin hacer peticiones HTTP", async () => {
    const repo = createDeveloperRepository({ persistToStorage: false });

    await expect(repo.getProfile("-usuario--invalido")).rejects.toSatisfy(
      (error: unknown) => isAppError(error) && error.code === "validation",
    );
    await expect(repo.getRepos("bad@user")).rejects.toSatisfy(
      (error: unknown) => isAppError(error) && error.code === "validation",
    );
  });

  it("maneja 404 y errores de esquema Zod correctamente", async () => {
    const repo = createDeveloperRepository({ persistToStorage: false });

    await expect(repo.getProfile("usuarioinexistente999")).rejects.toSatisfy(
      (error: unknown) => isAppError(error) && error.code === "notFound",
    );

    server.use(
      http.get("https://api.github.com/users/badpayload", () =>
        HttpResponse.json({ broken: true }),
      ),
      http.get("https://api.github.com/users/badpayload/repos", () =>
        HttpResponse.json({ notAnArray: true }),
      ),
    );

    await expect(repo.getProfile("badpayload")).rejects.toSatisfy(
      (error: unknown) => isAppError(error) && error.code === "validation",
    );
    await expect(repo.getRepos("badpayload")).rejects.toSatisfy(
      (error: unknown) => isAppError(error) && error.code === "validation",
    );
  });

  it("lanza AppError('rateLimit') sin caché y degrada a caché obsoleta cuando existe", async () => {
    const repo = createDeveloperRepository({
      persistToStorage: false,
      ttlMs: 1,
    });

    await expect(repo.getProfile("ratelimited")).rejects.toSatisfy(
      (error: unknown) =>
        isAppError(error) &&
        error.code === "rateLimit" &&
        typeof error.meta?.resetAt === "number",
    );

    // Primero cargamos octocat en caché y luego simulamos expiración + rate-limit
    await repo.getProfile("octocat");
    await repo.getRepos("octocat");

    server.use(
      http.get("https://api.github.com/users/octocat", () =>
        HttpResponse.json(
          { message: "API rate limit exceeded" },
          {
            status: 403,
            headers: {
              "x-ratelimit-remaining": "0",
              "x-ratelimit-reset": "1767225600",
            },
          },
        ),
      ),
      http.get("https://api.github.com/users/octocat/repos", () =>
        HttpResponse.json(
          { message: "API rate limit exceeded" },
          {
            status: 429,
            headers: {
              "x-ratelimit-remaining": "0",
              "x-ratelimit-reset": "1767225600",
            },
          },
        ),
      ),
    );

    const staleProfile = await repo.getProfile("octocat", { forceRefresh: true });
    expect(staleProfile.fromCache).toBe(true);
    expect(staleProfile.staleRateLimited).toBe(true);
    expect(staleProfile.rateLimitResetAt).toBe(1767225600000);

    const staleRepos = await repo.getRepos("octocat", { forceRefresh: true });
    expect(staleRepos.fromCache).toBe(true);
    expect(staleRepos.staleRateLimited).toBe(true);
  });

  it("busca usuarios con longitud mínima de 2 caracteres y maneja rate-limit en búsqueda", async () => {
    const repo = createDeveloperRepository({ persistToStorage: false });

    expect(await repo.searchUsers("a")).toEqual([]);
    const results = await repo.searchUsers("octo");
    expect(results).toHaveLength(1);
    expect(results[0]?.login).toBe("octocat");

    await expect(repo.searchUsers("ratelimit")).rejects.toSatisfy(
      (error: unknown) => isAppError(error) && error.code === "rateLimit",
    );
  });
});
