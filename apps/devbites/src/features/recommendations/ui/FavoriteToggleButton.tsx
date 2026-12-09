import { Heart } from "lucide-react";
import { Button, type ButtonSize } from "@portfolio/ui";
import type { RecipeSummary } from "@/entities/recipe";
import { useRecommendationsStore } from "../model/useRecommendationsStore";

/** Props de `FavoriteToggleButton`. */
export interface FavoriteToggleButtonProps {
  recipe: RecipeSummary;
  size?: ButtonSize;
  onToggle?: (isNowFavorite: boolean) => void;
}

/** Botón accesible para guardar o quitar una receta de favoritos. */
export function FavoriteToggleButton({
  recipe,
  size = "sm",
  onToggle,
}: FavoriteToggleButtonProps) {
  const isFav = useRecommendationsStore((state) =>
    state.favorites.some((item) => item.recipeId === recipe.id),
  );
  const toggleFavorite = useRecommendationsStore(
    (state) => state.toggleFavorite,
  );

  const handleClick = () => {
    const added = toggleFavorite(recipe);
    onToggle?.(added);
  };

  return (
    <Button
      variant={isFav ? "primary" : "secondary"}
      size={size}
      aria-pressed={isFav}
      aria-label={
        isFav
          ? `Quitar ${recipe.title} de favoritos`
          : `Agregar ${recipe.title} a favoritos`
      }
      onClick={handleClick}
    >
      <Heart
        className={`size-4 ${isFav ? "fill-current" : ""}`}
        aria-hidden="true"
      />
      <span>{isFav ? "En favoritos" : "Favorito"}</span>
    </Button>
  );
}
