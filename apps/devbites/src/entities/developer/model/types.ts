/** Resumen mínimo de un desarrollador obtenido desde búsqueda o selección. */
export interface DeveloperSummary {
  id: number;
  login: string;
  avatarUrl: string;
  profileUrl: string;
}

/** Perfil completo normalizado de un desarrollador de GitHub. */
export interface DeveloperProfile {
  id: number;
  login: string;
  name: string | null;
  avatarUrl: string;
  profileUrl: string;
  bio: string | null;
  company: string | null;
  location: string | null;
  blogUrl: string | null;
  publicRepos: number;
  publicGists: number;
  followers: number;
  following: number;
  createdAt: string;
}

/** Repositorio público normalizado de GitHub. */
export interface DeveloperRepo {
  id: number;
  name: string;
  fullName: string;
  description: string | null;
  htmlUrl: string;
  language: string | null;
  stargazersCount: number;
  forksCount: number;
  updatedAt: string;
  topics: string[];
}

/** Resultado de consulta de perfil con metadatos de caché y rate-limit. */
export interface DeveloperProfileResult {
  profile: DeveloperProfile;
  fromCache: boolean;
  staleRateLimited: boolean;
  rateLimitResetAt?: number;
}

/** Resultado de consulta de repositorios con metadatos de caché y rate-limit. */
export interface DeveloperReposResult {
  repos: DeveloperRepo[];
  fromCache: boolean;
  staleRateLimited: boolean;
  rateLimitResetAt?: number;
}

/** Opciones de solicitud para el repositorio de desarrolladores. */
export interface DeveloperRequestOptions {
  signal?: AbortSignal;
  forceRefresh?: boolean;
}

/** Contrato público del repositorio de perfiles de GitHub. */
export interface DeveloperRepository {
  searchUsers: (
    query: string,
    options?: DeveloperRequestOptions,
  ) => Promise<DeveloperSummary[]>;
  getProfile: (
    username: string,
    options?: DeveloperRequestOptions,
  ) => Promise<DeveloperProfileResult>;
  getRepos: (
    username: string,
    options?: DeveloperRequestOptions,
  ) => Promise<DeveloperReposResult>;
}
