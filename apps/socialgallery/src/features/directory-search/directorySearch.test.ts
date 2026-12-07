import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MOCK_USERS } from "@/test/handlers";
import {
  buildDirectoryIndex,
  filterDirectoryPeople,
  resolvePersonFromIndex,
} from "./model/directorySearch";
import { useDirectorySearch } from "./model/useDirectorySearch";

describe("features/directory-search — índice O(1) y filtrado instantáneo", () => {
  it("construye mapas O(1) por ID y por username normalizado", () => {
    const index = buildDirectoryIndex(MOCK_USERS);

    expect(index.byId.get(1)?.name).toBe("Leanne Graham");
    expect(index.byId.get(4)?.username).toBe("Karianne");
    expect(index.byUsername.get("bret")?.id).toBe(1);
    expect(index.byUsername.get("karianne")?.id).toBe(4);
  });

  it("resuelve consultas exactas en O(1) por ID numérico, #ID, username o @username", () => {
    const index = buildDirectoryIndex(MOCK_USERS);

    expect(resolvePersonFromIndex("4", index)?.name).toBe("Patricia Lebsack");
    expect(resolvePersonFromIndex("#2", index)?.name).toBe("Ervin Howell");
    expect(resolvePersonFromIndex("Karianne", index)?.id).toBe(4);
    expect(resolvePersonFromIndex("  @BRET ", index)?.id).toBe(1);
    expect(resolvePersonFromIndex("", index)).toBeUndefined();
    expect(resolvePersonFromIndex("@@@", index)).toBeUndefined();
    expect(resolvePersonFromIndex("inexistente", index)).toBeUndefined();
  });

  it("filtra instantáneamente por nombre, username y correo electrónico", () => {
    expect(filterDirectoryPeople(MOCK_USERS, "")).toHaveLength(3);
    expect(filterDirectoryPeople(MOCK_USERS, "leanne")).toHaveLength(1);
    expect(filterDirectoryPeople(MOCK_USERS, "@antonette")[0]?.id).toBe(2);
    expect(filterDirectoryPeople(MOCK_USERS, "kory.org")[0]?.id).toBe(4);
    expect(filterDirectoryPeople(MOCK_USERS, "#1")[0]?.id).toBe(1);
    expect(filterDirectoryPeople(MOCK_USERS, "sin-coincidencias")).toHaveLength(0);
  });

  it("mantiene el índice O(1) memoizado en useDirectorySearch y permite limpiar el filtro", () => {
    const { result, rerender } = renderHook(
      ({ people }) => useDirectorySearch(people),
      { initialProps: { people: MOCK_USERS } },
    );

    const firstIndexRef = result.current.index;
    expect(result.current.filteredPeople).toHaveLength(3);

    act(() => {
      result.current.setQuery("karianne");
    });

    expect(result.current.index).toBe(firstIndexRef);
    expect(result.current.filteredPeople).toHaveLength(1);
    expect(result.current.exactMatch?.id).toBe(4);
    expect(result.current.resolveQuery("2")?.name).toBe("Ervin Howell");

    rerender({ people: MOCK_USERS });
    expect(result.current.index).toBe(firstIndexRef);

    act(() => {
      result.current.clearQuery();
    });
    expect(result.current.query).toBe("");
    expect(result.current.filteredPeople).toHaveLength(3);
  });
});
