import { Heart } from "lucide-react";
import { cn } from "@portfolio/shared";
import { useCollectiblesStore } from "../model/collectiblesStore";
import { toCollectibleKey, type CollectibleDraft } from "../model/types";

/** Props de `FavoriteToggleButton`. */
export interface FavoriteToggleButtonProps {
  readonly draft: CollectibleDraft;
  readonly showLabel?: boolean;
  readonly className?: string;
}

/** Botón accesible para añadir o quitar un elemento de la colección unificada. */
export function FavoriteToggleButton({
  draft,
  showLabel = false,
  className,
}: FavoriteToggleButtonProps) {
  const key = toCollectibleKey(draft.universe, draft.id);
  const collected = useCollectiblesStore((state) =>
    state.items.some((item) => item.key === key),
  );
  const toggleCollectible = useCollectiblesStore((state) => state.toggleCollectible);

  const label = collected
    ? `Quitar a ${draft.name} de tu colección`
    : `Añadir a ${draft.name} a tu colección`;

  return (
    <button
      type="button"
      aria-pressed={collected}
      aria-label={label}
      onClick={() => toggleCollectible(draft)}
      className={cn(
        "inline-flex cursor-pointer items-center justify-center gap-2 rounded-control border text-sm font-medium transition-colors",
        showLabel ? "min-h-11 px-4 py-2" : "min-h-10 min-w-10 p-2",
        collected
          ? "border-transparent bg-danger text-on-danger hover:bg-danger-hover"
          : "border-separator bg-surface-elevated/95 text-content-main hover:bg-surface-elevated",
        className,
      )}
    >
      <Heart
        className={cn("size-4 shrink-0", collected && "fill-current")}
        aria-hidden="true"
      />
      {showLabel ? (
        <span>{collected ? "En tu colección" : "Coleccionar"}</span>
      ) : null}
    </button>
  );
}
