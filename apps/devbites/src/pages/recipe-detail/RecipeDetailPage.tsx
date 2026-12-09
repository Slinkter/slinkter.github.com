import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CheckSquare,
  ExternalLink,
  RotateCcw,
  UtensilsCrossed,
  Video,
} from "lucide-react";
import { isAppError } from "@portfolio/shared";
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  EmptyState,
  ErrorState,
  Skeleton,
} from "@portfolio/ui";
import { useRecipeDetailQuery } from "@/entities/recipe";
import {
  FavoriteToggleButton,
  RecommendRecipeControl,
} from "@/features/recommendations";

/** Página de detalle de receta (`/recipe/:id`) con checklist interactiva de ingredientes y enlaces seguros. */
export function RecipeDetailPage() {
  const { id = "" } = useParams<{ id: string }>();
  const detailQuery = useRecipeDetailQuery(id);
  const [checkedByRecipe, setCheckedByRecipe] = useState<
    Record<string, string[]>
  >({});

  const checkedIds = checkedByRecipe[id] ?? [];

  const toggleIngredient = (ingredientId: string) => {
    setCheckedByRecipe((prev) => {
      const current = prev[id] ?? [];
      const exists = current.includes(ingredientId);
      const next = exists
        ? current.filter((item) => item !== ingredientId)
        : [...current, ingredientId];
      return { ...prev, [id]: next };
    });
  };

  const resetChecklist = () => {
    setCheckedByRecipe((prev) => ({ ...prev, [id]: [] }));
  };

  if (detailQuery.isLoading) {
    return (
      <div className="space-y-6" role="status" aria-live="polite">
        <span className="sr-only">Cargando detalle de la receta…</span>
        <Skeleton className="h-9 w-36" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <Skeleton className="aspect-video w-full rounded-card" />
            <Skeleton className="h-44 w-full rounded-card" />
          </div>
          <div className="space-y-4 lg:col-span-7">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-64 w-full rounded-card" />
          </div>
        </div>
      </div>
    );
  }

  if (detailQuery.isError) {
    const isNotFound =
      isAppError(detailQuery.error) && detailQuery.error.code === "notFound";

    return (
      <div className="space-y-6">
        <Link
          to="/"
          className="inline-flex min-h-10 items-center gap-2 rounded-control border border-separator bg-surface-elevated px-3.5 py-2 text-sm font-medium text-content-main transition-colors hover:bg-surface-elevated"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          <span>Volver al explorador</span>
        </Link>

        {isNotFound ? (
          <EmptyState
            icon={<UtensilsCrossed className="size-6" />}
            title="Receta no encontrada"
            description="No encontramos ninguna receta con ese identificador en el catálogo demo."
            action={
              <Link
                to="/"
                className="inline-flex min-h-10 items-center justify-center rounded-control bg-brand-primary px-4 py-2 text-sm font-medium text-brand-on hover:bg-brand-primary/90"
              >
                Explorar postres
              </Link>
            }
          />
        ) : (
          <ErrorState
            title="No se pudo cargar la receta"
            message={
              detailQuery.error instanceof Error
                ? detailQuery.error.message
                : "Hubo un error al obtener el detalle de la receta."
            }
            onRetry={() => void detailQuery.refetch()}
          />
        )}
      </div>
    );
  }

  const recipe = detailQuery.data;
  if (!recipe) return null;

  const totalIngredients = recipe.ingredients.length;
  const checkedCount = recipe.ingredients.filter((ing) =>
    checkedIds.includes(ing.id),
  ).length;
  const progressPercent =
    totalIngredients > 0
      ? Math.round((checkedCount / totalIngredients) * 100)
      : 0;

  return (
    <article className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex min-h-10 items-center gap-2 rounded-control border border-separator bg-surface-elevated px-3.5 py-2 text-sm font-medium text-content-main transition-colors hover:bg-surface-elevated"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          <span>Volver al explorador</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {recipe.sourceUrl && (
            <a
              href={recipe.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-control border border-separator bg-surface-elevated px-3.5 py-2 text-sm font-medium text-brand-primary transition-colors hover:bg-surface-elevated hover:underline"
            >
              <span>Ver fuente original</span>
              <ExternalLink className="size-4" aria-hidden="true" />
              <span className="sr-only">(abre en una nueva pestaña)</span>
            </a>
          )}
          {recipe.videoUrl && (
            <a
              href={recipe.videoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-control border border-separator bg-surface-elevated px-3.5 py-2 text-sm font-medium text-content-main transition-colors hover:bg-surface-elevated"
            >
              <Video className="size-4 text-brand-primary" aria-hidden="true" />
              <span>Ver video</span>
              <span className="sr-only">(abre en una nueva pestaña)</span>
            </a>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-5">
          <Card className="overflow-hidden">
            <div className="aspect-video w-full overflow-hidden bg-surface-elevated">
              {recipe.thumbnail ? (
                <img
                  src={recipe.thumbnail}
                  alt={recipe.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-content-muted">
                  <UtensilsCrossed className="size-10" aria-hidden="true" />
                </div>
              )}
            </div>
            <CardBody className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <Badge tone="accent">{recipe.category}</Badge>
                {recipe.area && <Badge tone="neutral">{recipe.area}</Badge>}
                {recipe.tags.map((tag) => (
                  <Badge key={tag} tone="neutral">
                    #{tag}
                  </Badge>
                ))}
              </div>

              <h1 className="font-display text-2xl font-bold text-content-main sm:text-3xl">
                {recipe.title}
              </h1>

              <div className="flex flex-wrap items-start gap-2.5 pt-1">
                <FavoriteToggleButton recipe={recipe} size="md" />
                <RecommendRecipeControl recipe={recipe} compact={false} />
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <CheckSquare
                  className="size-5 text-brand-primary"
                  aria-hidden="true"
                />
                <h2 className="font-display text-base font-semibold text-content-main">
                  Checklist de ingredientes
                </h2>
              </div>
              {checkedCount > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={resetChecklist}
                  aria-label="Reiniciar checklist de ingredientes"
                >
                  <RotateCcw className="size-3.5" aria-hidden="true" />
                  <span>Reiniciar</span>
                </Button>
              )}
            </CardHeader>
            <CardBody className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-medium text-content-muted">
                  <span aria-live="polite">
                    {checkedCount} de {totalIngredients} ingredientes listos
                  </span>
                  <span className="tabular-nums">{progressPercent}%</span>
                </div>
                <div
                  role="progressbar"
                  aria-label="Progreso de ingredientes listos"
                  aria-valuenow={checkedCount}
                  aria-valuemin={0}
                  aria-valuemax={totalIngredients}
                  className="h-2 w-full overflow-hidden rounded-full bg-surface-elevated"
                >
                  <div
                    className="h-full rounded-full bg-success transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              {totalIngredients === 0 ? (
                <p className="text-sm text-content-muted">
                  Esta receta no detalla ingredientes individuales.
                </p>
              ) : (
                <ul className="space-y-2">
                  {recipe.ingredients.map((ingredient) => {
                    const isChecked = checkedIds.includes(ingredient.id);
                    const checkboxId = `ingredient-${ingredient.id}`;
                    return (
                      <li key={ingredient.id}>
                        <label
                          htmlFor={checkboxId}
                          className={`flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-control border px-3 py-2 text-sm transition-colors ${
                            isChecked
                              ? "border-separator bg-surface-elevated/60 text-content-muted line-through"
                              : "border-separator bg-surface-elevated text-content-main hover:bg-surface-elevated"
                          }`}
                        >
                          <span className="flex items-center gap-3">
                            <input
                              id={checkboxId}
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => toggleIngredient(ingredient.id)}
                              className="size-4 shrink-0 cursor-pointer accent-brand-primary"
                            />
                            <span className="font-medium">
                              {ingredient.name}
                            </span>
                          </span>
                          <span className="shrink-0 text-xs text-content-muted">
                            {ingredient.measure}
                          </span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardBody>
          </Card>
        </div>

        <div className="lg:col-span-7">
          <Card>
            <CardHeader>
              <h2 className="font-display text-lg font-semibold text-content-main">
                Preparación paso a paso
              </h2>
              <Badge tone="neutral">{recipe.instructions.length} pasos</Badge>
            </CardHeader>
            <CardBody>
              {recipe.instructions.length === 0 ? (
                <p className="text-sm text-content-muted">
                  No hay instrucciones detalladas disponibles para esta receta.
                </p>
              ) : (
                <ol className="space-y-4">
                  {recipe.instructions.map((step, index) => (
                    <li
                      key={`${recipe.id}-step-${index}`}
                      className="flex gap-3.5 rounded-control border border-separator bg-surface-elevated/50 p-4"
                    >
                      <span
                        className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-primary text-xs font-bold tabular-nums text-brand-on"
                        aria-hidden="true"
                      >
                        {index + 1}
                      </span>
                      <p className="text-sm leading-relaxed text-content-main">
                        {step}
                      </p>
                    </li>
                  ))}
                </ol>
              )}
            </CardBody>
          </Card>
        </div>
      </div>
    </article>
  );
}
