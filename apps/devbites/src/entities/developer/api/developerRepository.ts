import { z } from "zod";
import {
  AppError,
  createHttpClient,
  createLruCache,
  isAppError,
  readStorage,
  writeStorage,
  type HttpClient,
} from "@portfolio/shared";
import {
  formatResetTime,
  GITHUB_API_BASE_URL,
  GITHUB_CACHE_TTL_MS,
} from "@/shared";
import {
  GitHubReposResponseSchema,
  GitHubSearchResponseSchema,
  GitHubUserSchema,
  isValidGithubUsername,
  toDeveloperProfile,
  toDeveloperRepo,
  toDeveloperSummary,
} from "../model/schema";
import type {
  DeveloperProfile,
  DeveloperRepo,
  DeveloperRepository,
  DeveloperSummary,
} from "../model/types";

const MAX_CACHE_ENTRIES = 50;
const STORAGE_CACHE_KEY = "devbites:gh-cache:v1";

const CachedProfileSchema = z.object({
  id: z.number(),
  login: z.string(),
  name: z.string().nullable(),
  avatarUrl: z.string(),
  profileUrl: z.string(),
  bio: z.string().nullable(),
  company: z.string().nullable(),
  location: z.string().nullable(),
  blogUrl: z.string().nullable(),
  publicRepos: z.number(),
  publicGists: z.number(),
  followers: z.number(),
  following: z.number(),
  createdAt: z.string(),
});

const CachedRepoSchema = z.object({
  id: z.number(),
  name: z.string(),
  fullName: z.string(),
  description: z.string().nullable(),
  htmlUrl: z.string(),
  language: z.string().nullable(),
  stargazersCount: z.number(),
  forksCount: z.number(),
  updatedAt: z.string(),
  topics: z.array(z.string()),
});

const PersistedEntrySchema = <T extends z.ZodType>(valueSchema: T) =>
  z.object({
    value: valueSchema,
    savedAt: z.number(),
  });

const PersistedGithubCacheSchema = z.object({
  profiles: z.record(z.string(), PersistedEntrySchema(CachedProfileSchema)),
  repos: z.record(z.string(), PersistedEntrySchema(z.array(CachedRepoSchema))),
});

type PersistedGithubCache = z.infer<typeof PersistedGithubCacheSchema>;

const EMPTY_PERSISTED_CACHE: PersistedGithubCache = {
  profiles: {},
  repos: {},
};

const normalizeKey = (value: string): string => value.trim().toLowerCase();

/** Construye un `AppError("rateLimit")` con la hora legible de restablecimiento si existe. */
export function buildRateLimitError(error: AppError): AppError {
  const formattedReset = formatResetTime(error.meta?.resetAt);
  const message = formattedReset
    ? `Se alcanzó el límite temporal de la API pública de GitHub. Se restablece aproximadamente a las ${formattedReset}.`
    : "Se alcanzó el límite temporal de la API pública de GitHub. Intenta nuevamente en unos minutos.";

  return new AppError("rateLimit", message, error.status ?? 403, error.meta);
}

const isRateLimitAppError = (error: unknown): error is AppError =>
  isAppError(error) && error.code === "rateLimit";

const readPersistedCache = (): PersistedGithubCache =>
  readStorage(STORAGE_CACHE_KEY, PersistedGithubCacheSchema, EMPTY_PERSISTED_CACHE);

const pruneOldest = <V>(
  record: Record<string, { value: V; savedAt: number }>,
  limit: number,
): Record<string, { value: V; savedAt: number }> => {
  const entries = Object.entries(record);
  if (entries.length <= limit) return record;

  entries.sort((a, b) => b[1].savedAt - a[1].savedAt);
  return Object.fromEntries(entries.slice(0, limit));
};

/** Dependencias y caché del repositorio, inyectables para pruebas. */
export interface CreateDeveloperRepositoryOptions {
  httpClient?: HttpClient;
  ttlMs?: number;
  persistToStorage?: boolean;
}

/**
 * Crea un repositorio de perfiles y repositorios de GitHub sin token,
 * respaldado por caché LRU en memoria (30 min) y respaldo persistente en `localStorage`.
 */
export function createDeveloperRepository({
  httpClient = createHttpClient({
    baseUrl: GITHUB_API_BASE_URL,
    defaultHeaders: { Accept: "application/vnd.github+json" },
  }),
  ttlMs = GITHUB_CACHE_TTL_MS,
  persistToStorage = true,
}: CreateDeveloperRepositoryOptions = {}): DeveloperRepository & {
  clearCache: () => void;
} {
  const profileCache = createLruCache<string, DeveloperProfile>(
    MAX_CACHE_ENTRIES,
    ttlMs,
  );
  const reposCache = createLruCache<string, DeveloperRepo[]>(
    MAX_CACHE_ENTRIES,
    ttlMs,
  );
  const searchCache = createLruCache<string, DeveloperSummary[]>(
    MAX_CACHE_ENTRIES,
    ttlMs,
  );

  // Respaldo para degradación elegante ante rate-limit incluso si expiró el TTL.
  const staleProfiles = new Map<string, DeveloperProfile>();
  const staleRepos = new Map<string, DeveloperRepo[]>();

  const savePersistedProfile = (key: string, profile: DeveloperProfile) => {
    staleProfiles.set(key, profile);
    if (!persistToStorage) return;
    const current = readPersistedCache();
    const nextProfiles = pruneOldest(
      { ...current.profiles, [key]: { value: profile, savedAt: Date.now() } },
      MAX_CACHE_ENTRIES,
    );
    writeStorage(STORAGE_CACHE_KEY, { ...current, profiles: nextProfiles });
  };

  const savePersistedRepos = (key: string, repos: DeveloperRepo[]) => {
    staleRepos.set(key, repos);
    if (!persistToStorage) return;
    const current = readPersistedCache();
    const nextRepos = pruneOldest(
      { ...current.repos, [key]: { value: repos, savedAt: Date.now() } },
      MAX_CACHE_ENTRIES,
    );
    writeStorage(STORAGE_CACHE_KEY, { ...current, repos: nextRepos });
  };

  const getFreshPersistedProfile = (key: string): DeveloperProfile | undefined => {
    if (!persistToStorage) return undefined;
    const entry = readPersistedCache().profiles[key];
    if (!entry) return undefined;
    if (Date.now() - entry.savedAt > ttlMs) return undefined;
    return entry.value;
  };

  const getStaleProfile = (key: string): DeveloperProfile | undefined => {
    const inMemory = staleProfiles.get(key);
    if (inMemory) return inMemory;
    if (!persistToStorage) return undefined;
    return readPersistedCache().profiles[key]?.value;
  };

  const getFreshPersistedRepos = (key: string): DeveloperRepo[] | undefined => {
    if (!persistToStorage) return undefined;
    const entry = readPersistedCache().repos[key];
    if (!entry) return undefined;
    if (Date.now() - entry.savedAt > ttlMs) return undefined;
    return entry.value;
  };

  const getStaleRepos = (key: string): DeveloperRepo[] | undefined => {
    const inMemory = staleRepos.get(key);
    if (inMemory) return inMemory;
    if (!persistToStorage) return undefined;
    return readPersistedCache().repos[key]?.value;
  };

  return {
    async searchUsers(query, options) {
      const cleaned = query.trim();
      if (cleaned.length < 2) {
        return [];
      }

      const cacheKey = normalizeKey(cleaned);
      if (!options?.forceRefresh) {
        const cached = searchCache.get(cacheKey);
        if (cached) return cached;
      }

      try {
        const raw = await httpClient.get(
          `/search/users?q=${encodeURIComponent(cleaned)}&per_page=8`,
          { signal: options?.signal },
        );

        const parsed = GitHubSearchResponseSchema.safeParse(raw);
        if (!parsed.success) {
          throw new AppError(
            "validation",
            "Los resultados de búsqueda de GitHub no tienen un formato válido.",
          );
        }

        const results = parsed.data.items.map(toDeveloperSummary);
        searchCache.set(cacheKey, results);
        return results;
      } catch (error) {
        if (isRateLimitAppError(error)) {
          throw buildRateLimitError(error);
        }
        throw error;
      }
    },

    async getProfile(username, options) {
      const trimmed = username.trim();
      if (!isValidGithubUsername(trimmed)) {
        throw new AppError(
          "validation",
          "El nombre de usuario de GitHub no cumple el formato permitido.",
        );
      }

      const key = normalizeKey(trimmed);

      if (!options?.forceRefresh) {
        const memoryHit = profileCache.get(key);
        if (memoryHit) {
          return { profile: memoryHit, fromCache: true, staleRateLimited: false };
        }

        const storageHit = getFreshPersistedProfile(key);
        if (storageHit) {
          profileCache.set(key, storageHit);
          staleProfiles.set(key, storageHit);
          return { profile: storageHit, fromCache: true, staleRateLimited: false };
        }
      }

      try {
        const raw = await httpClient.get(`/users/${encodeURIComponent(trimmed)}`, {
          signal: options?.signal,
        });

        const parsed = GitHubUserSchema.safeParse(raw);
        if (!parsed.success) {
          throw new AppError(
            "validation",
            "El perfil devuelto por GitHub no cumple el esquema esperado.",
          );
        }

        const profile = toDeveloperProfile(parsed.data);
        profileCache.set(key, profile);
        savePersistedProfile(key, profile);

        return { profile, fromCache: false, staleRateLimited: false };
      } catch (error) {
        if (isRateLimitAppError(error)) {
          const fallback = getStaleProfile(key);
          if (fallback) {
            return {
              profile: fallback,
              fromCache: true,
              staleRateLimited: true,
              rateLimitResetAt: error.meta?.resetAt,
            };
          }
          throw buildRateLimitError(error);
        }

        if (isAppError(error) && error.code === "notFound") {
          throw new AppError(
            "notFound",
            `No se encontró el perfil @${trimmed} en GitHub.`,
            404,
          );
        }

        throw error;
      }
    },

    async getRepos(username, options) {
      const trimmed = username.trim();
      if (!isValidGithubUsername(trimmed)) {
        throw new AppError(
          "validation",
          "El nombre de usuario de GitHub no cumple el formato permitido.",
        );
      }

      const key = normalizeKey(trimmed);

      if (!options?.forceRefresh) {
        const memoryHit = reposCache.get(key);
        if (memoryHit) {
          return { repos: memoryHit, fromCache: true, staleRateLimited: false };
        }

        const storageHit = getFreshPersistedRepos(key);
        if (storageHit) {
          reposCache.set(key, storageHit);
          staleRepos.set(key, storageHit);
          return { repos: storageHit, fromCache: true, staleRateLimited: false };
        }
      }

      try {
        const raw = await httpClient.get(
          `/users/${encodeURIComponent(trimmed)}/repos?sort=updated&per_page=6`,
          { signal: options?.signal },
        );

        const parsed = GitHubReposResponseSchema.safeParse(raw);
        if (!parsed.success) {
          throw new AppError(
            "validation",
            "Los repositorios devueltos por GitHub no cumplen el esquema esperado.",
          );
        }

        const repos = parsed.data.map(toDeveloperRepo);
        reposCache.set(key, repos);
        savePersistedRepos(key, repos);

        return { repos, fromCache: false, staleRateLimited: false };
      } catch (error) {
        if (isRateLimitAppError(error)) {
          const fallback = getStaleRepos(key);
          if (fallback) {
            return {
              repos: fallback,
              fromCache: true,
              staleRateLimited: true,
              rateLimitResetAt: error.meta?.resetAt,
            };
          }
          throw buildRateLimitError(error);
        }

        throw error;
      }
    },

    clearCache() {
      profileCache.clear();
      reposCache.clear();
      searchCache.clear();
      staleProfiles.clear();
      staleRepos.clear();
      if (persistToStorage) {
        writeStorage(STORAGE_CACHE_KEY, EMPTY_PERSISTED_CACHE);
      }
    },
  };
}

/** Instancia por defecto del repositorio de GitHub para toda la aplicación. */
export const developerRepository = createDeveloperRepository();

/** Limpia la caché en memoria y en `localStorage` del repositorio por defecto. */
export function clearDeveloperCache(): void {
  developerRepository.clearCache();
}
