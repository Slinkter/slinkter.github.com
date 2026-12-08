import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Heart, HeartHandshake, Trash2, User } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  EmptyState,
} from "@portfolio/ui";
import { RecipeCard } from "@/entities/recipe";
import {
  FavoriteToggleButton,
  RecommendRecipeControl,
  useRecommendationsStore,
  type DeveloperRecommendation,
} from "@/features/recommendations";
import { formatShortDate } from "@/shared";

/** Página de favoritos y recomendaciones agrupadas por desarrollador GitHub (`/favorites`). */
export function FavoritesPage() {
  const favorites = useRecommendationsStore((state) => state.favorites);
  const recommendations = useRecommendationsStore(
    (state) => state.recommendations,
  );
  const clearFavorites = useRecommendationsStore(
    (state) => state.clearFavorites,
  );
  const removeRecommendation = useRecommendationsStore(
    (state) => state.removeRecommendation,
  );

  const [announcement, setAnnouncement] = useState<string>("");

  const groupedByDeveloper = useMemo(() => {
    const groups = new Map<string, DeveloperRecommendation[]>();
    for (const item of recommendations) {
      const key = item.recommendedBy.toLowerCase();
      const existing = groups.get(key) ?? [];
      existing.push(item);
      groups.set(key, existing);
    }
    return Array.from(groups.entries());
  }, [recommendations]);

  const isAllEmpty = favorites.length === 0 && recommendations.length === 0;

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="font-display text-3xl font-bold text-content-main">
          Favoritos y recomendaciones
        </h1>
        <p className="text-sm text-content-muted">
          Tus postres guardados y recomendaciones asociadas a perfiles de GitHub
          permanecen persistidos localmente en tu navegador.
        </p>
      </div>

      <div aria-live="polite" className="sr-only">
        {announcement}
      </div>

      {isAllEmpty ? (
        <EmptyState
          icon={<Heart className="size-6" />}
          title="Aún no tienes favoritos ni recomendaciones"
          description="Explora el catálogo de postres para guardar tus recetas preferidas o recomiéndalas desde cualquier perfil de GitHub."
          action={
            <Link
              to="/"
              className="inline-flex min-h-11 items-center justify-center rounded-control bg-brand-primary px-4 py-2 text-sm font-medium text-brand-on transition-colors hover:bg-brand-primary/90"
            >
              Explorar postres y perfiles
            </Link>
          }
        />
      ) : (
        <>
          <section
            aria-labelledby="saved-favorites-heading"
            className="space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Heart className="size-5 text-brand-primary" aria-hidden="true" />
                <h2
                  id="saved-favorites-heading"
                  className="font-display text-xl font-bold text-content-main"
                >
                  Recetas favoritas
                </h2>
                <Badge tone="accent">{favorites.length}</Badge>
              </div>

              {favorites.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    clearFavorites();
                    setAnnouncement("Se vació la lista de recetas favoritas.");
                  }}
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                  <span>Vaciar favoritos</span>
                </Button>
              )}
            </div>

            {favorites.length === 0 ? (
              <Card>
                <CardBody className="text-sm text-content-muted">
                  No tienes recetas marcadas como favoritas todavía.
                </CardBody>
              </Card>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {favorites.map((fav) => {
                  const summary = {
                    id: fav.recipeId,
                    title: fav.title,
                    thumbnail: fav.thumbnail,
                    category: fav.category,
                  };
                  return (
                    <RecipeCard
                      key={fav.recipeId}
                      recipe={summary}
                      actions={
                        <>
                          <FavoriteToggleButton
                            recipe={summary}
                            onToggle={(added) => {
                              if (!added) {
                                setAnnouncement(
                                  `Se quitó ${fav.title} de favoritos.`,
                                );
                              }
                            }}
                          />
                          <RecommendRecipeControl recipe={summary} />
                        </>
                      }
                    />
                  );
                })}
              </div>
            )}
          </section>

          <section
            aria-labelledby="dev-recommendations-heading"
            className="space-y-4"
          >
            <div className="flex items-center gap-2">
              <HeartHandshake
                className="size-5 text-brand-primary"
                aria-hidden="true"
              />
              <h2
                id="dev-recommendations-heading"
                className="font-display text-xl font-bold text-content-main"
              >
                Recomendaciones por desarrollador
              </h2>
              <Badge tone="neutral">{recommendations.length}</Badge>
            </div>

            {groupedByDeveloper.length === 0 ? (
              <Card>
                <CardBody className="text-sm text-content-muted">
                  Todavía no has asociado recomendaciones a ningún desarrollador
                  de GitHub.
                </CardBody>
              </Card>
            ) : (
              <div className="space-y-4">
                {groupedByDeveloper.map(([username, items]) => (
                  <Card key={username}>
                    <CardHeader>
                      <Link
                        to={`/dev/${encodeURIComponent(username)}`}
                        className="inline-flex items-center gap-2 font-display text-base font-semibold text-content-main hover:text-brand-primary hover:underline"
                      >
                        <User className="size-4 text-brand-primary" aria-hidden="true" />
                        <span>@{username}</span>
                      </Link>
                      <Badge tone="neutral">
                        {items.length}{" "}
                        {items.length === 1 ? "postre" : "postres"}
                      </Badge>
                    </CardHeader>
                    <CardBody>
                      <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        {items.map((item) => (
                          <li
                            key={`${item.recommendedBy}-${item.recipeId}`}
                            className="flex items-start gap-3.5 rounded-control border border-separator bg-surface-elevated p-3"
                          >
                            <Link
                              to={`/recipe/${encodeURIComponent(item.recipeId)}`}
                              className="shrink-0 overflow-hidden rounded-control"
                            >
                              <img
                                src={item.thumbnail}
                                alt={item.title}
                                loading="lazy"
                                width={72}
                                height={72}
                                className="size-18 object-cover"
                              />
                            </Link>
                            <div className="min-w-0 flex-1 space-y-1">
                              <Link
                                to={`/recipe/${encodeURIComponent(item.recipeId)}`}
                                className="block truncate font-semibold text-content-main hover:text-brand-primary hover:underline"
                              >
                                {item.title}
                              </Link>
                              <p className="text-xs text-content-muted">
                                {item.category} ·{" "}
                                {formatShortDate(item.createdAt)}
                              </p>
                              {item.note && (
                                <p className="text-xs text-content-main">
                                  “{item.note}”
                                </p>
                              )}
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              aria-label={`Quitar ${item.title} de las recomendaciones de @${item.recommendedBy}`}
                              onClick={() => {
                                removeRecommendation(
                                  item.recommendedBy,
                                  item.recipeId,
                                );
                                setAnnouncement(
                                  `Se quitó la recomendación ${item.title} de @${item.recommendedBy}.`,
                                );
                              }}
                            >
                              <Trash2
                                className="size-4 text-danger-content"
                                aria-hidden="true"
                              />
                              <span>Quitar</span>
                            </Button>
                          </li>
                        ))}
                      </ul>
                    </CardBody>
                  </Card>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
