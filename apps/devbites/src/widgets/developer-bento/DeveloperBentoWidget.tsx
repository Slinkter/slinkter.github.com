import { useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Code2,
  ExternalLink,
  GitFork,
  HeartHandshake,
  Star,
  Trash2,
  UserSearch,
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
import { DeveloperProfileCard } from "@/entities/developer";
import {
  GithubSearchBar,
  RateLimitBanner,
  useGithubSearch,
} from "@/features/github-search";
import { useRecommendationsStore } from "@/features/recommendations";
import { formatShortDate } from "@/shared";

/** Props de `DeveloperBentoWidget`. */
export interface DeveloperBentoWidgetProps {
  initialUsername?: string;
  onExploreRecipes?: () => void;
}

/** Widget Bento Grid de perfil GitHub, repositorios recientes y postres recomendados. */
export function DeveloperBentoWidget({
  initialUsername = "",
  onExploreRecipes,
}: DeveloperBentoWidgetProps) {
  const {
    inputValue,
    setInputValue,
    selectedUsername,
    validationError,
    searchResults,
    isSearching,
    profile,
    profileFromCache,
    repos,
    isProfileLoading,
    isReposLoading,
    profileError,
    rateLimitInfo,
    submitSearch,
    selectDeveloper,
    clearSearch,
    retryActiveProfile,
  } = useGithubSearch(initialUsername);

  const setActiveDeveloper = useRecommendationsStore(
    (state) => state.setActiveDeveloper,
  );
  const allRecommendations = useRecommendationsStore(
    (state) => state.recommendations,
  );
  const removeRecommendation = useRecommendationsStore(
    (state) => state.removeRecommendation,
  );

  useEffect(() => {
    if (!profile) return;
    setActiveDeveloper({
      login: profile.login,
      name: profile.name,
      avatarUrl: profile.avatarUrl,
    });
  }, [profile, setActiveDeveloper]);

  const devRecommendations = profile
    ? allRecommendations.filter(
        (item) =>
          item.recommendedBy.toLowerCase() === profile.login.toLowerCase(),
      )
    : [];

  const isNotFoundError =
    isAppError(profileError) && profileError.code === "notFound";
  const isRateLimitOnlyError =
    isAppError(profileError) && profileError.code === "rateLimit";

  return (
    <section
      aria-labelledby="developer-bento-heading"
      className="space-y-5"
    >
      <div className="space-y-1">
        <h2
          id="developer-bento-heading"
          className="font-display text-xl font-bold text-content-main sm:text-2xl"
        >
          Perfil de GitHub y repositorios recientes
        </h2>
        <p className="text-sm text-content-muted">
          Consulta perfiles de ejemplo en formato Bento Grid y asocia sus
          postres favoritos para compartir recomendaciones.
        </p>
      </div>

      <Card>
        <CardBody>
          <GithubSearchBar
            inputValue={inputValue}
            onInputChange={setInputValue}
            onSubmit={() => submitSearch()}
            onClear={clearSearch}
            onSelectDeveloper={selectDeveloper}
            validationError={validationError}
            searchResults={searchResults}
            isSearching={isSearching}
            selectedUsername={selectedUsername}
          />
        </CardBody>
      </Card>

      {rateLimitInfo && (
        <RateLimitBanner
          info={rateLimitInfo}
          onRetry={retryActiveProfile}
          onExploreRecipes={onExploreRecipes}
        />
      )}

      {!selectedUsername && !isProfileLoading && (
        <EmptyState
          icon={<UserSearch className="size-6" />}
          title="Explora un perfil de GitHub"
          description="Escribe un nombre de usuario o selecciona uno de los perfiles sugeridos para inspeccionar sus métricas, repositorios recientes y postres recomendados."
        />
      )}

      {selectedUsername && isProfileLoading && (
        <div
          role="status"
          aria-live="polite"
          className="grid grid-cols-1 gap-5 lg:grid-cols-12"
        >
          <span className="sr-only">Cargando perfil de GitHub…</span>
          <Card className="lg:col-span-12">
            <CardBody className="space-y-5">
              <div className="flex items-center gap-4">
                <Skeleton className="size-20 rounded-card" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-6 w-48" />
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-4 w-72 max-w-full" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <Skeleton className="h-20" />
                <Skeleton className="h-20" />
                <Skeleton className="h-20" />
                <Skeleton className="h-20" />
              </div>
            </CardBody>
          </Card>
          <Card className="lg:col-span-8">
            <CardBody className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Skeleton className="h-28" />
              <Skeleton className="h-28" />
              <Skeleton className="h-28" />
              <Skeleton className="h-28" />
            </CardBody>
          </Card>
          <Card className="lg:col-span-4">
            <CardBody className="space-y-3">
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-24" />
            </CardBody>
          </Card>
        </div>
      )}

      {selectedUsername && !isProfileLoading && Boolean(profileError) && !profile && (
        <>
          {isNotFoundError ? (
            <EmptyState
              icon={<UserSearch className="size-6" />}
              title={`No encontramos a @${selectedUsername}`}
              description="Ese nombre de usuario no existe en GitHub o fue renombrado. Verifica la escritura o prueba con uno de los perfiles sugeridos."
              action={
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => selectDeveloper("slinkter")}
                >
                  Probar con @slinkter
                </Button>
              }
            />
          ) : !isRateLimitOnlyError ? (
            <ErrorState
              title="No se pudo cargar el perfil de GitHub"
              message={
                profileError instanceof Error
                  ? profileError.message
                  : "Ocurrió un error al consultar la API pública de GitHub."
              }
              onRetry={retryActiveProfile}
            />
          ) : null}
        </>
      )}

      {profile && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="lg:col-span-12">
            <DeveloperProfileCard
              profile={profile}
              fromCache={profileFromCache}
            />
          </div>

          <Card className="lg:col-span-8">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Code2 className="size-5 text-brand-primary" aria-hidden="true" />
                <h3 className="font-display text-base font-semibold text-content-main">
                  Repositorios recientes
                </h3>
              </div>
              <Badge tone="neutral">{repos.length} mostrados</Badge>
            </CardHeader>
            <CardBody>
              {isReposLoading ? (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Skeleton className="h-28" />
                  <Skeleton className="h-28" />
                  <Skeleton className="h-28" />
                  <Skeleton className="h-28" />
                </div>
              ) : repos.length === 0 ? (
                <p className="text-sm text-content-muted">
                  Este perfil no tiene repositorios públicos recientes visibles.
                </p>
              ) : (
                <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {repos.map((repo) => (
                    <li
                      key={repo.id}
                      className="flex flex-col justify-between gap-3 rounded-control border border-separator bg-surface-elevated p-3.5"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <a
                            href={repo.htmlUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-semibold text-content-main hover:text-brand-primary hover:underline"
                          >
                            <span className="break-all">{repo.name}</span>
                            <ExternalLink
                              className="size-3.5 shrink-0"
                              aria-hidden="true"
                            />
                            <span className="sr-only">
                              (abre en una nueva pestaña)
                            </span>
                          </a>
                          {repo.language && (
                            <Badge tone="neutral" className="shrink-0">
                              {repo.language}
                            </Badge>
                          )}
                        </div>
                        {repo.description && (
                          <p className="line-clamp-2 text-xs text-content-muted">
                            {repo.description}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-content-muted">
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Star className="size-3.5 text-brand-primary" aria-hidden="true" />
                          <span>{repo.stargazersCount}</span>
                          <span className="sr-only">estrellas</span>
                        </span>
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <GitFork className="size-3.5" aria-hidden="true" />
                          <span>{repo.forksCount}</span>
                          <span className="sr-only">forks</span>
                        </span>
                        {repo.updatedAt && (
                          <span className="ml-auto">
                            Act. {formatShortDate(repo.updatedAt)}
                          </span>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardBody>
          </Card>

          <Card className="lg:col-span-4">
            <CardHeader>
              <div className="flex items-center gap-2">
                <HeartHandshake
                  className="size-5 text-brand-primary"
                  aria-hidden="true"
                />
                <h3 className="font-display text-base font-semibold text-content-main">
                  Postres de @{profile.login}
                </h3>
              </div>
              <Badge tone="accent">{devRecommendations.length}</Badge>
            </CardHeader>
            <CardBody className="space-y-3">
              {devRecommendations.length === 0 ? (
                <div className="space-y-3 rounded-control border border-dashed border-separator bg-surface-elevated/50 p-4 text-center">
                  <p className="text-sm text-content-muted">
                    Aún no hay postres recomendados para @{profile.login}.
                  </p>
                  <p className="text-xs text-content-muted">
                    Explora el catálogo inferior y pulsa “Recomendar como @
                    {profile.login}” en cualquier postre.
                  </p>
                  {onExploreRecipes && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={onExploreRecipes}
                    >
                      Ir al explorador de postres
                    </Button>
                  )}
                </div>
              ) : (
                <ul className="space-y-2.5">
                  {devRecommendations.map((item) => (
                    <li
                      key={`${item.recommendedBy}-${item.recipeId}`}
                      className="flex items-start gap-3 rounded-control border border-separator bg-surface-elevated p-2.5"
                    >
                      <img
                        src={item.thumbnail}
                        alt={item.title}
                        loading="lazy"
                        width={56}
                        height={56}
                        className="size-14 shrink-0 rounded-control object-cover"
                      />
                      <div className="min-w-0 flex-1 space-y-1">
                        <Link
                          to={`/recipe/${encodeURIComponent(item.recipeId)}`}
                          className="block truncate text-sm font-semibold text-content-main hover:text-brand-primary hover:underline"
                        >
                          {item.title}
                        </Link>
                        {item.note && (
                          <p className="line-clamp-2 text-xs text-content-muted">
                            “{item.note}”
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          removeRecommendation(item.recommendedBy, item.recipeId)
                        }
                        aria-label={`Quitar recomendación ${item.title} de @${item.recommendedBy}`}
                        className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-control text-content-muted transition-colors hover:bg-surface-elevated hover:text-danger-content"
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </CardBody>
          </Card>
        </div>
      )}
    </section>
  );
}
