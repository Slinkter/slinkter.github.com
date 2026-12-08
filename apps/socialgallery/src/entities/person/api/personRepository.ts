import {
  AppError,
  createHttpClient,
  type HttpClient,
  type RequestOptions,
} from "@portfolio/shared";
import { JSONPLACEHOLDER_BASE_URL } from "@/shared";
import {
  PersonListSchema,
  PersonPostListSchema,
  PersonSchema,
} from "../model/schema";
import type { Person, PersonPost } from "../model/types";

/** Contrato del repositorio de personas y publicaciones. */
export interface PersonRepository {
  getUsers: (options?: RequestOptions) => Promise<Person[]>;
  getUserById: (id: number, options?: RequestOptions) => Promise<Person>;
  getUserPosts: (userId: number, options?: RequestOptions) => Promise<PersonPost[]>;
}

const assertValidId = (id: number, resourceLabel: string): void => {
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError("validation", `El identificador de ${resourceLabel} debe ser un entero positivo.`);
  }
};

/** Crea una instancia del repositorio de personas respaldada por JSONPlaceholder y Zod v4. */
export function createPersonRepository(httpClient?: HttpClient): PersonRepository {
  const client =
    httpClient ??
    createHttpClient({
      baseUrl: JSONPLACEHOLDER_BASE_URL,
      timeoutMs: 10_000,
    });

  return {
    async getUsers(options) {
      const raw = await client.get("users", options);
      const parsed = PersonListSchema.safeParse(raw);
      if (!parsed.success) {
        throw new AppError(
          "validation",
          "El directorio de personas recibido no cumple el formato esperado.",
        );
      }
      return parsed.data;
    },

    async getUserById(id, options) {
      assertValidId(id, "persona");
      const raw = await client.get(`users/${id}`, options);
      const parsed = PersonSchema.safeParse(raw);
      if (!parsed.success) {
        throw new AppError(
          "validation",
          "El perfil de la persona recibido no cumple el formato esperado.",
        );
      }
      return parsed.data;
    },

    async getUserPosts(userId, options) {
      assertValidId(userId, "persona");
      const raw = await client.get(`posts?userId=${userId}`, options);
      const parsed = PersonPostListSchema.safeParse(raw);
      if (!parsed.success) {
        throw new AppError(
          "validation",
          "Las publicaciones recibidas no cumplen el formato esperado.",
        );
      }
      return parsed.data;
    },
  };
}

/** Instancia por defecto del repositorio de personas. */
export const personRepository = createPersonRepository();
