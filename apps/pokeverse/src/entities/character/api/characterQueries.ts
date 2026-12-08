import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import type {
  CharacterDetail,
  CharacterListQuery,
  CharacterListResult,
} from "../model/types";
import { characterRepository, type CharacterRepository } from "./characterRepository";

/** Consulta paginada con búsqueda y filtro de estado para personajes de Rick and Morty. */
export function useCharacterList(
  query: CharacterListQuery,
  repository: CharacterRepository = characterRepository,
): UseQueryResult<CharacterListResult> {
  const normalizedName = query.name?.trim().toLowerCase() ?? "";
  const normalizedStatus = query.status ?? "all";

  return useQuery<CharacterListResult>({
    queryKey: [
      "pokeverse",
      "character",
      "list",
      query.page,
      normalizedName,
      normalizedStatus,
    ],
    queryFn: ({ signal }) => repository.getCharacters(query, signal),
  });
}

/** Consulta individual de un personaje y sus episodios asociados en lote. */
export function useCharacterDetail(
  id: string | undefined,
  repository: CharacterRepository = characterRepository,
): UseQueryResult<CharacterDetail> {
  const normalized = id?.trim() ?? "";

  return useQuery<CharacterDetail>({
    queryKey: ["pokeverse", "character", "detail", normalized],
    queryFn: ({ signal }) => repository.getCharacterById(normalized, signal),
    enabled: normalized.length > 0,
  });
}
