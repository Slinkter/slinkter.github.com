import { z } from "zod";
import { isSafeHttpUrl, isSafeImageUrl } from "@portfolio/shared";
import type {
  DeveloperProfile,
  DeveloperRepo,
  DeveloperSummary,
} from "./types";

/** Expresión regular oficial de GitHub para nombres de usuario (1-39 caracteres, sin guiones consecutivos ni extremos). */
export const GITHUB_USERNAME_REGEX = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;

/** Valida sintácticamente un nombre de usuario de GitHub antes de consultar la API. */
export function isValidGithubUsername(raw: string): boolean {
  const trimmed = raw.trim();
  if (trimmed.length === 0) return false;
  return GITHUB_USERNAME_REGEX.test(trimmed);
}

/** Esquema Zod v4 para cada usuario devuelto por `GET /search/users`. */
export const GitHubSearchItemSchema = z.object({
  id: z.number().int().nonnegative(),
  login: z.string().min(1),
  avatar_url: z.string().min(1),
  html_url: z.string().min(1),
});

/** Esquema Zod v4 para la respuesta de `GET /search/users`. */
export const GitHubSearchResponseSchema = z.object({
  total_count: z.number().int().nonnegative(),
  items: z.array(GitHubSearchItemSchema),
});

/** Esquema Zod v4 para un perfil completo devuelto por `GET /users/:username`. */
export const GitHubUserSchema = z.object({
  id: z.number().int().nonnegative(),
  login: z.string().min(1),
  name: z.string().nullable().optional().default(null),
  avatar_url: z.string().min(1),
  html_url: z.string().min(1),
  bio: z.string().nullable().optional().default(null),
  company: z.string().nullable().optional().default(null),
  location: z.string().nullable().optional().default(null),
  blog: z.string().nullable().optional().default(null),
  public_repos: z.number().int().nonnegative().default(0),
  public_gists: z.number().int().nonnegative().default(0),
  followers: z.number().int().nonnegative().default(0),
  following: z.number().int().nonnegative().default(0),
  created_at: z.string().default(""),
});

/** Esquema Zod v4 para un repositorio público devuelto por `GET /users/:username/repos`. */
export const GitHubRepoSchema = z.object({
  id: z.number().int().nonnegative(),
  name: z.string().min(1),
  full_name: z.string().min(1),
  description: z.string().nullable().optional().default(null),
  html_url: z.string().min(1),
  language: z.string().nullable().optional().default(null),
  stargazers_count: z.number().int().nonnegative().default(0),
  forks_count: z.number().int().nonnegative().default(0),
  updated_at: z.string().default(""),
  topics: z.array(z.string()).optional().default([]),
});

/** Esquema Zod v4 para el listado de repositorios. */
export const GitHubReposResponseSchema = z.array(GitHubRepoSchema);

const sanitizeOptionalUrl = (raw: string | null | undefined): string | null => {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  return isSafeHttpUrl(trimmed) ? trimmed : null;
};

/** Adapta un resultado de búsqueda de GitHub al modelo de dominio. */
export function toDeveloperSummary(
  raw: z.infer<typeof GitHubSearchItemSchema>,
): DeveloperSummary {
  return {
    id: raw.id,
    login: raw.login,
    avatarUrl: isSafeImageUrl(raw.avatar_url) ? raw.avatar_url : "",
    profileUrl: isSafeHttpUrl(raw.html_url)
      ? raw.html_url
      : `https://github.com/${encodeURIComponent(raw.login)}`,
  };
}

/** Adapta el payload crudo de `/users/:username` al perfil de dominio. */
export function toDeveloperProfile(
  raw: z.infer<typeof GitHubUserSchema>,
): DeveloperProfile {
  return {
    id: raw.id,
    login: raw.login,
    name: raw.name?.trim() ? raw.name.trim() : null,
    avatarUrl: isSafeImageUrl(raw.avatar_url) ? raw.avatar_url : "",
    profileUrl: isSafeHttpUrl(raw.html_url)
      ? raw.html_url
      : `https://github.com/${encodeURIComponent(raw.login)}`,
    bio: raw.bio?.trim() ? raw.bio.trim() : null,
    company: raw.company?.trim() ? raw.company.trim() : null,
    location: raw.location?.trim() ? raw.location.trim() : null,
    blogUrl: sanitizeOptionalUrl(raw.blog),
    publicRepos: raw.public_repos,
    publicGists: raw.public_gists,
    followers: raw.followers,
    following: raw.following,
    createdAt: raw.created_at,
  };
}

/** Adapta un repositorio crudo de GitHub al modelo de dominio. */
export function toDeveloperRepo(
  raw: z.infer<typeof GitHubRepoSchema>,
): DeveloperRepo {
  return {
    id: raw.id,
    name: raw.name,
    fullName: raw.full_name,
    description: raw.description?.trim() ? raw.description.trim() : null,
    htmlUrl: isSafeHttpUrl(raw.html_url)
      ? raw.html_url
      : `https://github.com/${encodeURIComponent(raw.full_name)}`,
    language: raw.language?.trim() ? raw.language.trim() : null,
    stargazersCount: raw.stargazers_count,
    forksCount: raw.forks_count,
    updatedAt: raw.updated_at,
    topics: raw.topics,
  };
}
