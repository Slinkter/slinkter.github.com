import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import type {
  PokemonDetailResult,
  PokemonListQuery,
  PokemonListResult,
} from "../model/types";
import { pokemonRepository, type PokemonRepository } from "./pokemonRepository";

/** Consulta paginada y filtrable del catálogo Pokémon con TanStack Query v5. */
export function usePokemonList(
  query: PokemonListQuery,
  repository: PokemonRepository = pokemonRepository,
): UseQueryResult<PokemonListResult> {
  const normalizedTypes = query.types ? [...query.types].sort() : [];
  const normalizedSearch = query.search?.trim().toLowerCase() ?? "";

  return useQuery<PokemonListResult>({
    queryKey: [
      "pokeverse",
      "pokemon",
      "list",
      query.limit,
      query.offset,
      normalizedSearch,
      normalizedTypes.join(","),
    ],
    queryFn: ({ signal }) => repository.getPokemonList(query, signal),
  });
}

/** Consulta de detalle individual de un Pokémon por ID o nombre. */
export function usePokemonDetail(
  idOrName: string | undefined,
  repository: PokemonRepository = pokemonRepository,
): UseQueryResult<PokemonDetailResult> {
  const normalized = idOrName?.trim().toLowerCase() ?? "";

  return useQuery<PokemonDetailResult>({
    queryKey: ["pokeverse", "pokemon", "detail", normalized],
    queryFn: ({ signal }) => repository.getPokemonByIdOrName(normalized, signal),
    enabled: normalized.length > 0,
  });
}
