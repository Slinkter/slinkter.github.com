import { useCallback, useMemo, useState } from "react";
import type { Person } from "@/entities/person";
import {
  buildDirectoryIndex,
  filterDirectoryPeople,
  resolvePersonFromIndex,
  type DirectoryIndex,
} from "./directorySearch";

/** Estado y utilidades de la búsqueda en el directorio. */
export interface UseDirectorySearchResult {
  query: string;
  setQuery: (nextQuery: string) => void;
  clearQuery: () => void;
  filteredPeople: Person[];
  index: DirectoryIndex;
  exactMatch: Person | undefined;
  resolveQuery: (input: string) => Person | undefined;
}

/**
 * Hook de búsqueda instantánea y resolución O(1) sobre el directorio de personas.
 */
export function useDirectorySearch(
  people: readonly Person[],
): UseDirectorySearchResult {
  const [query, setQuery] = useState("");

  const index = useMemo(() => buildDirectoryIndex(people), [people]);

  const filteredPeople = useMemo(
    () => filterDirectoryPeople(people, query),
    [people, query],
  );

  const exactMatch = useMemo(
    () => resolvePersonFromIndex(query, index),
    [query, index],
  );

  const clearQuery = useCallback(() => {
    setQuery("");
  }, []);

  const resolveQuery = useCallback(
    (input: string) => resolvePersonFromIndex(input, index),
    [index],
  );

  return {
    query,
    setQuery,
    clearQuery,
    filteredPeople,
    index,
    exactMatch,
    resolveQuery,
  };
}
