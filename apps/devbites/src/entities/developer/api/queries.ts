import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import { GITHUB_STALE_TIME_MS, shouldRetryQuery } from "@/shared";
import { isValidGithubUsername } from "../model/schema";
import type {
  DeveloperProfileResult,
  DeveloperRepository,
  DeveloperReposResult,
  DeveloperSummary,
} from "../model/types";
import { developerRepository } from "./developerRepository";

/** Claves de TanStack Query; normalizan el texto para no duplicar la caché. */
export const developerQueryKeys = {
  all: ["developers"] as const,
  search: (query: string) => ["developers", "search", query.trim().toLowerCase()] as const,
  profile: (username: string) =>
    ["developers", "profile", username.trim().toLowerCase()] as const,
  repos: (username: string) =>
    ["developers", "repos", username.trim().toLowerCase()] as const,
};

/** Consulta de búsqueda incremental de perfiles GitHub (requiere mínimo 2 caracteres). */
export function useDeveloperSearchQuery(
  query: string,
  repository: DeveloperRepository = developerRepository,
): UseQueryResult<DeveloperSummary[]> {
  const cleaned = query.trim();

  return useQuery<DeveloperSummary[]>({
    queryKey: developerQueryKeys.search(cleaned),
    queryFn: ({ signal }) => repository.searchUsers(cleaned, { signal }),
    enabled: cleaned.length >= 2,
    staleTime: GITHUB_STALE_TIME_MS,
    retry: shouldRetryQuery,
  });
}

/** Consulta del perfil completo de un desarrollador validando primero la sintaxis del username. */
export function useDeveloperProfileQuery(
  username: string,
  repository: DeveloperRepository = developerRepository,
): UseQueryResult<DeveloperProfileResult> {
  const cleaned = username.trim();
  const isValid = isValidGithubUsername(cleaned);

  return useQuery<DeveloperProfileResult>({
    queryKey: developerQueryKeys.profile(cleaned),
    queryFn: ({ signal }) => repository.getProfile(cleaned, { signal }),
    enabled: isValid,
    staleTime: GITHUB_STALE_TIME_MS,
    retry: shouldRetryQuery,
  });
}

/** Consulta de repositorios públicos recientes (máximo 6 ordenados por actualización). */
export function useDeveloperReposQuery(
  username: string,
  repository: DeveloperRepository = developerRepository,
): UseQueryResult<DeveloperReposResult> {
  const cleaned = username.trim();
  const isValid = isValidGithubUsername(cleaned);

  return useQuery<DeveloperReposResult>({
    queryKey: developerQueryKeys.repos(cleaned),
    queryFn: ({ signal }) => repository.getRepos(cleaned, { signal }),
    enabled: isValid,
    staleTime: GITHUB_STALE_TIME_MS,
    retry: shouldRetryQuery,
  });
}
