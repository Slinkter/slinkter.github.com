import { useCallback, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import type { VisitorWeatherState } from "@portfolio/weather";
import { useDessertRecipesQuery } from "@/entities/recipe";
import { FavoriteToggleButton } from "@/features/recommendations";
import { WeatherDessertBanner } from "@/features/weather-pairing";
import { DeveloperBentoWidget } from "@/widgets/developer-bento";
import { RecipeExplorerWidget } from "@/widgets/recipe-explorer";

/** Props de `HomePage`. */
export interface HomePageProps {
  weatherState: VisitorWeatherState;
}

/** Página principal de DevBites: maridaje por clima, perfil GitHub Bento y explorador de postres. */
export function HomePage({ weatherState }: HomePageProps) {
  const { username = "" } = useParams<{ username?: string }>();
  const [, setSearchParams] = useSearchParams();
  const [recipeQueryOverride, setRecipeQueryOverride] = useState<{
    query: string;
    nonce: number;
  } | null>(null);
  const dessertsQuery = useDessertRecipesQuery();

  const scrollToRecipes = useCallback(() => {
    const section = document.getElementById("recipe-explorer");
    section?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const handleWeatherQuerySelect = useCallback(
    (query: string) => {
      setSearchParams({ q: query }, { replace: true });
      setRecipeQueryOverride((prev) => ({
        query,
        nonce: (prev?.nonce ?? 0) + 1,
      }));
      scrollToRecipes();
    },
    [scrollToRecipes, setSearchParams],
  );

  return (
    <div className="space-y-10">
      <section className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-brand-primary">
          Perfiles GitHub · Catálogo de Postres · Demo local
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-content-main sm:text-4xl">
          DevBites: código abierto y postres para cada clima
        </h1>
        <p className="max-w-2xl text-sm text-content-muted sm:text-base">
          Inspecciona perfiles de ejemplo al estilo GitHub, descubre postres de
          la demo adaptados a la temperatura actual y guarda recomendaciones
          personalizadas para tu equipo.
        </p>
      </section>

      <WeatherDessertBanner
        weatherState={weatherState}
        desserts={dessertsQuery.data ?? []}
        isDessertsLoading={dessertsQuery.isLoading}
        onSelectQuery={handleWeatherQuerySelect}
        renderRecipeActions={(recipe) => (
          <FavoriteToggleButton recipe={recipe} size="sm" />
        )}
      />

      <DeveloperBentoWidget
        key={username || "default-dev"}
        initialUsername={username}
        onExploreRecipes={scrollToRecipes}
      />

      <RecipeExplorerWidget
        key={recipeQueryOverride?.nonce ?? 0}
        initialQuery={recipeQueryOverride?.query}
      />
    </div>
  );
}
