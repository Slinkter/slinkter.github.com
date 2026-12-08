import { useState } from "react";
import { Link } from "react-router-dom";
import { Bookmark, Compass, Sparkles, Trash2 } from "lucide-react";
import { cn } from "@portfolio/shared";
import { Badge, Button, Card, CardBody, EmptyState } from "@portfolio/ui";
import {
  useCollectiblesStore,
  type CollectibleUniverse,
} from "@/features/collectibles-deck";

type UniverseFilter = "all" | CollectibleUniverse;

/** Página dedicada `/collection` para gestionar favoritos unificados de Pokémon y Rick and Morty. */
export function CollectionPage() {
  const items = useCollectiblesStore((state) => state.items);
  const removeCollectible = useCollectiblesStore((state) => state.removeCollectible);
  const clearByUniverse = useCollectiblesStore((state) => state.clearByUniverse);
  const clearAll = useCollectiblesStore((state) => state.clearAll);

  const [filter, setFilter] = useState<UniverseFilter>("all");
  const [confirmingClear, setConfirmingClear] = useState(false);

  const pokemonCount = items.filter((item) => item.universe === "pokemon").length;
  const characterCount = items.filter((item) => item.universe === "character").length;

  const visibleItems =
    filter === "all" ? items : items.filter((item) => item.universe === filter);

  const handleConfirmClear = () => {
    if (filter === "all") {
      clearAll();
    } else {
      clearByUniverse(filter);
    }
    setConfirmingClear(false);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <h1 className="text-3xl font-bold tracking-tight text-content-main sm:text-4xl">
            Mi Colección
          </h1>
          <p className="max-w-2xl text-sm text-content-muted sm:text-base">
            Tus Pokémon y personajes de Rick and Morty guardados localmente sin colisiones de IDs entre universos.
          </p>
        </div>

        {visibleItems.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2">
            {confirmingClear ? (
              <>
                <Button variant="danger" size="sm" onClick={handleConfirmClear}>
                  Confirmar vaciado
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setConfirmingClear(false)}
                >
                  Cancelar
                </Button>
              </>
            ) : (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setConfirmingClear(true)}
              >
                <Trash2 className="size-4" aria-hidden="true" />
                {filter === "all"
                  ? "Vaciar colección"
                  : filter === "pokemon"
                    ? "Limpiar Pokémon"
                    : "Limpiar Rick & Morty"}
              </Button>
            )}
          </div>
        ) : null}
      </header>

      <div
        role="group"
        aria-label="Filtrar colección por universo"
        className="flex flex-wrap gap-2"
      >
        {(
          [
            { value: "all", label: "Todos", count: items.length },
            { value: "pokemon", label: "Pokémon", count: pokemonCount },
            { value: "character", label: "Rick & Morty", count: characterCount },
          ] as const
        ).map((tab) => {
          const isSelected = filter === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              aria-pressed={isSelected}
              onClick={() => {
                setFilter(tab.value);
                setConfirmingClear(false);
              }}
              className={cn(
                "inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-control border px-3.5 py-1.5 text-sm font-medium transition-colors",
                isSelected
                  ? "border-transparent bg-brand-primary text-brand-on"
                  : "border-separator bg-surface-elevated text-content-main hover:bg-surface-elevated",
              )}
            >
              <span>{tab.label}</span>
              <span className="rounded-full bg-surface-elevated px-2 py-0.5 text-xs font-semibold tabular-nums text-content-main">
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {visibleItems.length === 0 ? (
        <EmptyState
          icon={<Bookmark className="size-6" />}
          title={
            items.length === 0
              ? "Tu colección está vacía"
              : "No hay coleccionables en esta categoría"
          }
          description={
            items.length === 0
              ? "Marca como favoritos tus Pokémon o personajes favoritos del Multiverso para consultarlos aquí al instante."
              : "Cambia el filtro o explora este universo para añadir nuevos coleccionables."
          }
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Link
                to="/"
                className="inline-flex min-h-11 items-center gap-2 rounded-control bg-brand-primary px-4 py-2 text-sm font-medium text-brand-on hover:bg-brand-primary/90"
              >
                <Sparkles className="size-4" aria-hidden="true" />
                Explorar Pokédex
              </Link>
              <Link
                to="/multiverse"
                className="inline-flex min-h-11 items-center gap-2 rounded-control border border-separator bg-surface-section px-4 py-2 text-sm font-medium text-content-main hover:bg-separator"
              >
                <Compass className="size-4" aria-hidden="true" />
                Explorar Multiverso
              </Link>
            </div>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visibleItems.map((item) => {
            const detailPath =
              item.universe === "pokemon"
                ? `/pokemon/${item.id}`
                : `/character/${item.id}`;

            return (
              <Card
                key={item.key}
                className="flex flex-col overflow-hidden transition-colors hover:border-content-muted"
              >
                <div className="relative flex aspect-4/3 items-center justify-center overflow-hidden bg-surface-elevated">
                  <Badge
                    tone={item.universe === "pokemon" ? "accent" : "success"}
                    className="absolute top-3 left-3 z-10"
                  >
                    {item.universe === "pokemon" ? "Pokémon" : "Rick & Morty"}
                  </Badge>

                  <Link
                    to={detailPath}
                    aria-label={`Abrir ficha de ${item.name}`}
                    className="flex h-full w-full items-center justify-center"
                  >
                    <img
                      src={item.imageUrl}
                      alt={`Imagen de ${item.name}`}
                      loading="lazy"
                      decoding="async"
                      width={240}
                      height={180}
                      className={
                        item.universe === "pokemon"
                          ? "h-32 w-32 object-contain"
                          : "h-full w-full object-cover"
                      }
                    />
                  </Link>
                </div>

                <CardBody className="flex flex-1 flex-col gap-3 p-4">
                  <div>
                    <h2 className="text-base font-semibold text-content-main">
                      <Link to={detailPath} className="hover:text-brand-primary hover:underline">
                        {item.name}
                      </Link>
                    </h2>
                    <p className="text-xs text-content-muted">{item.subtitle}</p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {item.badges.map((badge) => (
                      <Badge key={badge} tone="neutral">
                        {badge}
                      </Badge>
                    ))}
                  </div>

                  <div className="mt-auto pt-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`Quitar a ${item.name} de tu colección`}
                      onClick={() => removeCollectible(item.key)}
                      className="w-full justify-center text-danger-content hover:bg-surface-elevated"
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                      Quitar
                    </Button>
                  </div>
                </CardBody>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
