import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Globe,
  HelpCircle,
  MapPin,
  Skull,
  Tv,
} from "lucide-react";
import { isAppError } from "@portfolio/shared";
import {
  Badge,
  Button,
  Card,
  CardBody,
  ErrorState,
  Skeleton,
  StateBoundary,
} from "@portfolio/ui";
import {
  getCharacterStatusLabel,
  getCharacterStatusTone,
  useCharacterDetail,
  type CharacterStatus,
} from "@/entities/character";
import {
  characterToCollectibleDraft,
  FavoriteToggleButton,
} from "@/features/collectibles-deck";

const INITIAL_EPISODES_LIMIT = 12;

function CharacterStatusIcon({ status }: { readonly status: CharacterStatus }) {
  switch (status) {
    case "Alive":
      return <CheckCircle2 className="size-3.5 shrink-0" aria-hidden="true" />;
    case "Dead":
      return <Skull className="size-3.5 shrink-0" aria-hidden="true" />;
    case "unknown":
      return <HelpCircle className="size-3.5 shrink-0" aria-hidden="true" />;
  }
}

function CharacterDetailSkeleton() {
  return (
    <div role="status" aria-label="Cargando detalle del personaje" className="space-y-6">
      <span className="sr-only">Cargando detalle del personaje…</span>
      <Skeleton className="h-9 w-40" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Skeleton className="aspect-square w-full rounded-card lg:col-span-5" />
        <div className="space-y-4 rounded-card border border-separator bg-surface-elevated p-6 lg:col-span-7">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-6 w-28" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    </div>
  );
}

/** Vista detallada de un personaje de Rick and Morty con origen, ubicación y episodios en lote. */
export function CharacterDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [showAllEpisodes, setShowAllEpisodes] = useState(false);
  const { data, isLoading, isError, error, refetch } = useCharacterDetail(id);

  const errorMessage = isAppError(error)
    ? error.code === "notFound"
      ? `No encontramos ningún personaje con el identificador "${id ?? ""}".`
      : error.message
    : "No se pudo cargar el detalle del personaje.";

  const visibleEpisodes = data
    ? showAllEpisodes
      ? data.episodes
      : data.episodes.slice(0, INITIAL_EPISODES_LIMIT)
    : [];

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/multiverse"
          className="inline-flex min-h-10 items-center gap-2 rounded-control px-3 py-1.5 text-sm font-medium text-content-muted transition-colors hover:bg-surface-elevated hover:text-content-main"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Volver al Multiverso
        </Link>
      </div>

      <StateBoundary
        isLoading={isLoading}
        isError={isError || !data}
        loadingFallback={<CharacterDetailSkeleton />}
        errorFallback={
          <ErrorState
            title="Personaje no disponible"
            message={errorMessage}
            onRetry={() => void refetch()}
          />
        }
      >
        {data ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <Card className="overflow-hidden lg:col-span-5">
                <img
                  src={data.imageUrl}
                  alt={`Retrato de ${data.name}`}
                  width={480}
                  height={480}
                  className="aspect-square h-full w-full object-cover"
                />
              </Card>

              <Card className="lg:col-span-7">
                <CardBody className="space-y-6 p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-2">
                      <h1 className="text-3xl font-bold tracking-tight text-content-main">
                        {data.name}
                      </h1>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone={getCharacterStatusTone(data.status)}>
                          <CharacterStatusIcon status={data.status} />
                          <span>{getCharacterStatusLabel(data.status)}</span>
                        </Badge>
                        <Badge tone="neutral">{data.species}</Badge>
                        <Badge tone="neutral">{data.gender}</Badge>
                      </div>
                    </div>

                    <FavoriteToggleButton
                      draft={characterToCollectibleDraft(data)}
                      showLabel
                    />
                  </div>

                  <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-control border border-separator bg-surface-elevated p-3.5">
                      <dt className="flex items-center gap-1.5 text-xs font-medium text-content-muted">
                        <Globe className="size-3.5 text-brand-primary" aria-hidden="true" />
                        Planeta de origen
                      </dt>
                      <dd className="mt-1 text-sm font-semibold text-content-main">
                        {data.origin.name}
                      </dd>
                    </div>

                    <div className="rounded-control border border-separator bg-surface-elevated p-3.5">
                      <dt className="flex items-center gap-1.5 text-xs font-medium text-content-muted">
                        <MapPin className="size-3.5 text-brand-primary" aria-hidden="true" />
                        Última ubicación conocida
                      </dt>
                      <dd className="mt-1 text-sm font-semibold text-content-main">
                        {data.location.name}
                      </dd>
                    </div>
                  </dl>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="flex items-center gap-2 text-lg font-semibold text-content-main">
                        <Tv className="size-4 text-brand-primary" aria-hidden="true" />
                        Episodios ({data.episodeIds.length})
                      </h2>
                    </div>

                    {visibleEpisodes.length > 0 ? (
                      <>
                        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {visibleEpisodes.map((episode) => (
                            <li
                              key={episode.id}
                              className="flex flex-col rounded-control border border-separator bg-surface-elevated px-3 py-2"
                            >
                              <span className="text-xs font-semibold text-brand-primary">
                                {episode.episodeCode}
                              </span>
                              <span className="text-sm font-medium text-content-main">
                                {episode.name}
                              </span>
                              {episode.airDate ? (
                                <span className="text-xs text-content-muted">
                                  {episode.airDate}
                                </span>
                              ) : null}
                            </li>
                          ))}
                        </ul>

                        {data.episodes.length > INITIAL_EPISODES_LIMIT ? (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => setShowAllEpisodes((prev) => !prev)}
                          >
                            {showAllEpisodes
                              ? "Mostrar menos episodios"
                              : `Ver los ${data.episodes.length} episodios`}
                          </Button>
                        ) : null}
                      </>
                    ) : (
                      <p className="text-sm text-content-muted">
                        Aparece en {data.episodeIds.length} episodio(s) registrados.
                      </p>
                    )}
                  </div>
                </CardBody>
              </Card>
            </div>
          </div>
        ) : null}
      </StateBoundary>
    </div>
  );
}
