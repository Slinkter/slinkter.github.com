import { useCallback, useMemo, useState } from "react";
import { isAppError } from "@portfolio/shared";
import {
  isValidGithubUsername,
  useDeveloperProfileQuery,
  useDeveloperReposQuery,
  useDeveloperSearchQuery,
  type DeveloperProfile,
  type DeveloperRepo,
  type DeveloperSummary,
} from "@/entities/developer";
import { useDebouncedValue } from "@portfolio/ui";
import { formatResetTime, SEARCH_DEBOUNCE_MS } from "@/shared";

/** Perfiles sugeridos de acceso rápido sin consumir cuota al montar. */
export const SUGGESTED_DEVELOPERS = [
  "slinkter",
  "ada-demo",
  "bruno-demo",
  "carla-demo",
] as const;

/** Información normalizada cuando la API pública de GitHub alcanza su límite temporal. */
export interface GithubRateLimitInfo {
  isRateLimited: boolean;
  resetAt?: number;
  resetTimeLabel: string | null;
  isShowingCached: boolean;
  message: string;
}

/** Valida un nombre de usuario de GitHub y devuelve un mensaje legible en español si es inválido. */
export function validateGithubSearchInput(raw: string): string | null {
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    return "Ingresa un nombre de usuario de GitHub para consultar su perfil.";
  }

  if (!isValidGithubUsername(trimmed)) {
    return "Usuario inválido. Usa solo letras, números o guiones simples (1 a 39 caracteres, sin guiones al inicio, final ni consecutivos).";
  }

  return null;
}

const extractRateLimitError = (error: unknown): { resetAt?: number; message: string } | null => {
  if (!isAppError(error) || error.code !== "rateLimit") return null;
  return { resetAt: error.meta?.resetAt, message: error.message };
};

/** Estado y acciones que expone la búsqueda de GitHub. */
export interface UseGithubSearchReturn {
  inputValue: string;
  setInputValue: (next: string) => void;
  selectedUsername: string;
  validationError: string | null;
  searchResults: DeveloperSummary[];
  isSearching: boolean;
  searchError: unknown;
  profile: DeveloperProfile | undefined;
  profileFromCache: boolean;
  repos: DeveloperRepo[];
  isProfileLoading: boolean;
  isReposLoading: boolean;
  profileError: unknown;
  reposError: unknown;
  rateLimitInfo: GithubRateLimitInfo | null;
  submitSearch: (overrideValue?: string) => boolean;
  selectDeveloper: (username: string) => void;
  clearSearch: () => void;
  retryActiveProfile: () => void;
}

/**
 * Hook de búsqueda de desarrolladores de GitHub con debounce (350 ms),
 * validación previa con `GITHUB_USERNAME_REGEX` y detección de rate-limit.
 */
export function useGithubSearch(initialUsername = ""): UseGithubSearchReturn {
  const initialTrimmed = initialUsername.trim();
  const initialValid = isValidGithubUsername(initialTrimmed);

  const [inputValue, setInputValueState] = useState(initialTrimmed);
  const [selectedUsername, setSelectedUsername] = useState(
    initialValid ? initialTrimmed : "",
  );
  const [validationError, setValidationError] = useState<string | null>(
    initialTrimmed && !initialValid ? validateGithubSearchInput(initialTrimmed) : null,
  );

  const debouncedInput = useDebouncedValue(inputValue.trim(), SEARCH_DEBOUNCE_MS);

  // Solo consulta /search/users si cumple longitud mínima y formato seguro de GitHub.
  const searchQueryTerm =
    debouncedInput.length >= 2 && isValidGithubUsername(debouncedInput)
      ? debouncedInput
      : "";

  const searchQuery = useDeveloperSearchQuery(searchQueryTerm);
  const profileQuery = useDeveloperProfileQuery(selectedUsername);
  const reposQuery = useDeveloperReposQuery(selectedUsername);

  const setInputValue = useCallback((next: string) => {
    setInputValueState(next);
    const trimmed = next.trim();
    if (trimmed.length === 0) {
      setValidationError(null);
      return;
    }
    if (!isValidGithubUsername(trimmed)) {
      setValidationError(validateGithubSearchInput(trimmed));
    } else {
      setValidationError(null);
    }
  }, []);

  const submitSearch = useCallback(
    (overrideValue?: string): boolean => {
      const target = (overrideValue ?? inputValue).trim();
      const error = validateGithubSearchInput(target);
      if (error) {
        setValidationError(error);
        return false;
      }
      setValidationError(null);
      setInputValueState(target);
      setSelectedUsername(target);
      return true;
    },
    [inputValue],
  );

  const selectDeveloper = useCallback((username: string) => {
    const cleaned = username.trim();
    if (!isValidGithubUsername(cleaned)) {
      setValidationError(validateGithubSearchInput(cleaned));
      return;
    }
    setValidationError(null);
    setInputValueState(cleaned);
    setSelectedUsername(cleaned);
  }, []);

  const clearSearch = useCallback(() => {
    setInputValueState("");
    setValidationError(null);
  }, []);

  const retryActiveProfile = useCallback(() => {
    if (selectedUsername) {
      void profileQuery.refetch();
      void reposQuery.refetch();
    } else if (searchQueryTerm) {
      void searchQuery.refetch();
    }
  }, [profileQuery, reposQuery, searchQuery, searchQueryTerm, selectedUsername]);

  const rateLimitInfo = useMemo<GithubRateLimitInfo | null>(() => {
    if (profileQuery.data?.staleRateLimited) {
      const resetAt = profileQuery.data.rateLimitResetAt;
      const resetTimeLabel = formatResetTime(resetAt);
      return {
        isRateLimited: true,
        resetAt,
        resetTimeLabel,
        isShowingCached: true,
        message: resetTimeLabel
          ? `Límite de peticiones de GitHub alcanzado. Mostrando perfil guardado en caché; se restablece aprox. a las ${resetTimeLabel}.`
          : "Límite de peticiones de GitHub alcanzado. Mostrando perfil guardado en caché.",
      };
    }

    const fromProfile = extractRateLimitError(profileQuery.error);
    const fromRepos = extractRateLimitError(reposQuery.error);
    const fromSearch = extractRateLimitError(searchQuery.error);
    const detected = fromProfile ?? fromRepos ?? fromSearch;

    if (!detected) return null;

    const resetTimeLabel = formatResetTime(detected.resetAt);
    return {
      isRateLimited: true,
      resetAt: detected.resetAt,
      resetTimeLabel,
      isShowingCached: Boolean(profileQuery.data?.profile),
      message: detected.message,
    };
  }, [
    profileQuery.data,
    profileQuery.error,
    reposQuery.error,
    searchQuery.error,
  ]);

  return {
    inputValue,
    setInputValue,
    selectedUsername,
    validationError,
    searchResults: searchQuery.data ?? [],
    isSearching: searchQuery.isFetching,
    searchError: searchQuery.error,
    profile: profileQuery.data?.profile,
    profileFromCache: profileQuery.data?.fromCache ?? false,
    repos: reposQuery.data?.repos ?? [],
    isProfileLoading: profileQuery.isLoading,
    isReposLoading: reposQuery.isLoading,
    profileError: profileQuery.error,
    reposError: reposQuery.error,
    rateLimitInfo,
    submitSearch,
    selectDeveloper,
    clearSearch,
    retryActiveProfile,
  };
}
