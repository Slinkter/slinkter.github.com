import { CharacterCatalogWidget } from "@/widgets/character-catalog";

/** Página exploradora de personajes de Rick and Morty (`/multiverse`). */
export function MultiversePage() {
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-content-main sm:text-4xl">
          Explorador del Multiverso
        </h1>
        <p className="max-w-2xl text-sm text-content-muted sm:text-base">
          Busca personajes de Rick and Morty, filtra por estado vital y guarda tus favoritos junto a tus Pokémon en una colección unificada.
        </p>
      </header>

      <CharacterCatalogWidget />
    </div>
  );
}
