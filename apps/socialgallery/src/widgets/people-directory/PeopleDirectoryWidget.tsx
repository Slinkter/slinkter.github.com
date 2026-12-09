import { useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  Building2,
  ExternalLink,
  FileText,
  Globe,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  Search,
  UserRound,
  X,
} from "lucide-react";
import { cn, isAppError } from "@portfolio/shared";
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  EmptyState,
  ErrorState,
  Input,
  Skeleton,
  StateBoundary,
} from "@portfolio/ui";
import {
  getPersonInitials,
  normalizeWebsiteUrl,
  personRepository,
  resolvePersonLocation,
  type Person,
} from "@/entities/person";
import { useDirectorySearch } from "@/features/directory-search";
import { PersonLocationWeatherBadge } from "@/features/person-location-weather";
import { DIRECTORY_STALE_TIME_MS } from "@/shared";

/** Props de `PeopleDirectoryWidget`. */
export interface PeopleDirectoryWidgetProps {
  /** ID de persona proveniente de la ruta (`/person/:id`), si existe. */
  selectedPersonId?: number | null;
  /** Callback para sincronizar la navegación cuando el usuario elige una persona. */
  onSelectPerson?: (personId: number) => void;
  /** Callback para volver al listado principal ante un ID inexistente. */
  onResetSelection?: () => void;
}

function DirectoryListSkeleton() {
  return (
    <div className="space-y-2.5" aria-label="Cargando directorio de personas">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="flex items-center gap-3 rounded-control border border-separator bg-surface-elevated p-3"
        >
          <Skeleton className="size-10 shrink-0 rounded-full" />
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}

function ProfileSkeleton() {
  return (
    <Card>
      <CardBody className="space-y-5">
        <div className="flex items-center gap-4">
          <Skeleton className="size-14 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-6 w-52" />
            <Skeleton className="h-4 w-36" />
          </div>
        </div>
        <Skeleton className="h-11 w-full" />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      </CardBody>
    </Card>
  );
}

function PostsSkeleton() {
  return (
    <div className="space-y-3" aria-label="Cargando publicaciones">
      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={index}
          className="space-y-2 rounded-control border border-separator bg-surface-elevated p-4"
        >
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-5/6" />
        </div>
      ))}
    </div>
  );
}

function PersonProfilePanel({
  personId,
  onResetSelection,
}: {
  personId: number;
  onResetSelection?: () => void;
}) {
  const isValidId = Number.isInteger(personId) && personId > 0;

  // Consultas paralelas en TanStack Query v5: ninguna bloquea a la otra.
  const personQuery = useQuery({
    queryKey: ["socialgallery", "person", personId],
    queryFn: ({ signal }) => personRepository.getUserById(personId, { signal }),
    staleTime: DIRECTORY_STALE_TIME_MS,
    enabled: isValidId,
  });

  const postsQuery = useQuery({
    queryKey: ["socialgallery", "posts", personId],
    queryFn: ({ signal }) => personRepository.getUserPosts(personId, { signal }),
    staleTime: DIRECTORY_STALE_TIME_MS,
    enabled: isValidId,
  });

  if (!isValidId) {
    return (
      <EmptyState
        title="Identificador no válido"
        description="Selecciona una persona del directorio o ingresa un ID entero positivo."
        action={
          onResetSelection ? (
            <Button variant="secondary" size="sm" onClick={onResetSelection}>
              Volver al directorio
            </Button>
          ) : undefined
        }
      />
    );
  }

  if (personQuery.isLoading) {
    return <ProfileSkeleton />;
  }

  if (personQuery.isError) {
    const isNotFound =
      isAppError(personQuery.error) && personQuery.error.code === "notFound";

    if (isNotFound) {
      return (
        <EmptyState
          title="Persona no encontrada"
          description={`No existe un perfil registrado con el identificador #${personId}.`}
          icon={<UserRound className="size-6" />}
          action={
            onResetSelection ? (
              <Button variant="secondary" size="sm" onClick={onResetSelection}>
                Ver primera persona
              </Button>
            ) : undefined
          }
        />
      );
    }

    return (
      <ErrorState
        title="No se pudo cargar el perfil"
        message={
          personQuery.error instanceof Error
            ? personQuery.error.message
            : "Ocurrió un problema de red al consultar la persona."
        }
        onRetry={() => void personQuery.refetch()}
        retryLabel="Reintentar perfil"
      />
    );
  }

  const person: Person | undefined = personQuery.data;
  if (!person) {
    return null;
  }

  const safeWebsiteUrl = normalizeWebsiteUrl(person.website);
  const posts = postsQuery.data ?? [];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex-wrap">
          <div className="flex items-center gap-3.5">
            <div
              aria-hidden="true"
              className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-primary font-display text-base font-bold text-brand-on"
            >
              {getPersonInitials(person.name)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-xl font-bold text-content-main">
                  {person.name}
                </h2>
                <Badge tone="neutral" className="tabular-nums">
                  #{person.id}
                </Badge>
              </div>
              <p className="text-sm text-content-muted">@{person.username}</p>
            </div>
          </div>

          <Badge tone="accent">{person.company.name}</Badge>
        </CardHeader>

        <CardBody className="space-y-5">
          {/* Hora local + clima en vivo junto a la ubicación de la persona */}
          <PersonLocationWeatherBadge person={person} />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2.5 rounded-control border border-separator bg-surface-elevated/60 p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-content-muted">
                Contacto
              </h3>
              <dl className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-content-main">
                  <Mail className="size-4 shrink-0 text-brand-primary" aria-hidden="true" />
                  <dt className="sr-only">Correo electrónico</dt>
                  <dd className="truncate">
                    <a
                      href={`mailto:${person.email}`}
                      className="hover:text-brand-primary hover:underline"
                    >
                      {person.email}
                    </a>
                  </dd>
                </div>

                {person.phone && (
                  <div className="flex items-center gap-2 text-content-main">
                    <Phone className="size-4 shrink-0 text-brand-primary" aria-hidden="true" />
                    <dt className="sr-only">Teléfono</dt>
                    <dd className="truncate tabular-nums">{person.phone}</dd>
                  </div>
                )}

                {safeWebsiteUrl && (
                  <div className="flex items-center gap-2 text-content-main">
                    <Globe className="size-4 shrink-0 text-brand-primary" aria-hidden="true" />
                    <dt className="sr-only">Sitio web</dt>
                    <dd className="truncate">
                      <a
                        href={safeWebsiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-brand-primary hover:underline"
                      >
                        <span>{person.website}<span className="sr-only"> (se abre en una pestaña nueva)</span></span>
                        <ExternalLink className="size-3.5 shrink-0" aria-hidden="true" />
                      </a>
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            <div className="space-y-2.5 rounded-control border border-separator bg-surface-elevated/60 p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-content-muted">
                Organización y dirección
              </h3>
              <div className="space-y-2 text-sm text-content-main">
                <p className="flex items-start gap-2">
                  <Building2
                    className="mt-0.5 size-4 shrink-0 text-brand-primary"
                    aria-hidden="true"
                  />
                  <span>
                    <strong className="font-semibold">{person.company.name}</strong>
                    {person.company.catchPhrase ? (
                      <span className="block text-xs text-content-muted">
                        “{person.company.catchPhrase}”
                      </span>
                    ) : null}
                  </span>
                </p>

                <p className="flex items-start gap-2 text-content-muted">
                  <MapPin
                    className="mt-0.5 size-4 shrink-0 text-brand-primary"
                    aria-hidden="true"
                  />
                  <span>
                    {[person.address.street, person.address.suite]
                      .filter(Boolean)
                      .join(", ")}
                    {person.address.street ? " · " : ""}
                    {person.address.city}
                    {person.address.zipcode ? ` (${person.address.zipcode})` : ""}
                  </span>
                </p>
              </div>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Publicaciones cargadas en paralelo con degradación elegante si fallan */}
      <section aria-labelledby="person-posts-heading" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FileText className="size-5 text-brand-primary" aria-hidden="true" />
            <h3
              id="person-posts-heading"
              className="font-display text-lg font-bold text-content-main"
            >
              Publicaciones recientes
            </h3>
          </div>
          {!postsQuery.isLoading && !postsQuery.isError && (
            <Badge tone="neutral" className="tabular-nums">
              {posts.length} {posts.length === 1 ? "publicación" : "publicaciones"}
            </Badge>
          )}
        </div>

        {postsQuery.isLoading ? (
          <PostsSkeleton />
        ) : postsQuery.isError ? (
          <div
            role="status"
            aria-live="polite"
            className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-line-danger bg-surface-elevated p-4"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle
                className="mt-0.5 size-5 shrink-0 text-danger-content"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-semibold text-content-main">
                  No se pudieron cargar las publicaciones de {person.name}
                </p>
                <p className="text-xs text-content-muted">
                  El perfil sigue disponible. Puedes reintentar únicamente las publicaciones.
                </p>
              </div>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => void postsQuery.refetch()}
            >
              <RefreshCw className="size-4" aria-hidden="true" />
              Reintentar publicaciones
            </Button>
          </div>
        ) : posts.length === 0 ? (
          <EmptyState
            title="Sin publicaciones"
            description="Esta persona aún no tiene publicaciones registradas."
          />
        ) : (
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {posts.map((post) => (
              <li
                key={post.id}
                className="rounded-card border border-separator bg-surface-elevated p-4 shadow-xs"
              >
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <Badge tone="neutral" className="tabular-nums">
                    Post #{post.id}
                  </Badge>
                </div>
                <h4 className="font-semibold capitalize text-content-main">
                  {post.title}
                </h4>
                <p className="mt-1.5 text-sm leading-relaxed text-content-muted">
                  {post.body}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

/**
 * Widget principal del directorio de personas: panel buscable con índice O(1),
 * ficha detallada con clima/hora local y carga paralela resiliente de publicaciones.
 */
export function PeopleDirectoryWidget({
  selectedPersonId,
  onSelectPerson,
  onResetSelection,
}: PeopleDirectoryWidgetProps) {
  const [localSelectedId, setLocalSelectedId] = useState<number | null>(null);
  const [jumpFeedback, setJumpFeedback] = useState<string | null>(null);

  const usersQuery = useQuery({
    queryKey: ["socialgallery", "users"],
    queryFn: ({ signal }) => personRepository.getUsers({ signal }),
    staleTime: DIRECTORY_STALE_TIME_MS,
  });

  const users = usersQuery.data ?? [];
  const {
    query,
    setQuery,
    clearQuery,
    filteredPeople,
    exactMatch,
    resolveQuery,
  } = useDirectorySearch(users);

  const effectivePersonId =
    selectedPersonId !== undefined && selectedPersonId !== null
      ? selectedPersonId
      : (localSelectedId ?? users[0]?.id ?? null);

  const selectPerson = (personId: number) => {
    setJumpFeedback(null);
    if (onSelectPerson) {
      onSelectPerson(personId);
    } else {
      setLocalSelectedId(personId);
    }
  };

  const handleQuickJump = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (trimmed.length === 0) return;

    const matched = resolveQuery(trimmed);
    if (matched) {
      selectPerson(matched.id);
      setJumpFeedback(`Seleccionado en O(1): ${matched.name} (@${matched.username})`);
      return;
    }

    if (filteredPeople.length === 1 && filteredPeople[0]) {
      selectPerson(filteredPeople[0].id);
      setJumpFeedback(`Seleccionado: ${filteredPeople[0].name}`);
      return;
    }

    setJumpFeedback("No hay una coincidencia exacta por ID o @username.");
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Panel izquierdo: Directorio buscable */}
      <section
        aria-labelledby="directory-panel-heading"
        className="space-y-4 lg:col-span-5 xl:col-span-4"
      >
        <Card>
          <CardHeader className="flex-wrap">
            <div>
              <h2
                id="directory-panel-heading"
                className="font-display text-lg font-bold text-content-main"
              >
                Directorio
              </h2>
              <p className="text-xs text-content-muted">
                Filtro instantáneo y salto O(1) por ID o @username
              </p>
            </div>
            <Badge tone="neutral" className="tabular-nums">
              {filteredPeople.length} / {users.length}
            </Badge>
          </CardHeader>

          <CardBody className="space-y-4">
            <form onSubmit={handleQuickJump} className="space-y-2" role="search">
              <div className="relative">
                <Input
                  id="directory-search-input"
                  label="Buscar persona"
                  type="search"
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setJumpFeedback(null);
                  }}
                  placeholder="Nombre, @username, correo o ID (ej. demo1, 4)…"
                  hint="Presiona Enter para saltar en O(1) a un ID o username exacto."
                />
                {query.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      clearQuery();
                      setJumpFeedback(null);
                    }}
                    aria-label="Limpiar búsqueda"
                    className="absolute right-2.5 top-9 inline-flex size-7 cursor-pointer items-center justify-center rounded-control text-content-muted hover:bg-surface-elevated hover:text-content-main focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
                  >
                    <X className="size-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              {exactMatch && (
                <div className="flex items-center justify-between gap-2 rounded-control border border-separator bg-surface-elevated px-3 py-2 text-xs">
                  <span className="truncate text-content-main">
                    Coincidencia O(1): <strong>{exactMatch.name}</strong> (@{exactMatch.username})
                  </span>
                  <Button
                    type="submit"
                    size="sm"
                    variant="primary"
                    className="min-h-8 shrink-0 px-2.5 py-1 text-xs"
                  >
                    <Search className="size-3.5" aria-hidden="true" />
                    Ir
                  </Button>
                </div>
              )}

              <p role="status" aria-live="polite" className="text-xs text-content-muted">
                {jumpFeedback ??
                  (usersQuery.isLoading
                    ? "Cargando directorio…"
                    : `${filteredPeople.length} ${
                        filteredPeople.length === 1 ? "persona encontrada" : "personas encontradas"
                      }`)}
              </p>
            </form>

            <StateBoundary
              isLoading={usersQuery.isLoading}
              isError={usersQuery.isError}
              isEmpty={filteredPeople.length === 0}
              loadingFallback={<DirectoryListSkeleton />}
              errorFallback={
                <ErrorState
                  title="Error al cargar el directorio"
                  message={
                    usersQuery.error instanceof Error
                      ? usersQuery.error.message
                      : "No se pudo cargar el directorio."
                  }
                  onRetry={() => void usersQuery.refetch()}
                />
              }
              emptyFallback={
                <EmptyState
                  title="Sin coincidencias"
                  description="Ninguna persona coincide con el término ingresado."
                  action={
                    <Button variant="secondary" size="sm" onClick={clearQuery}>
                      Limpiar filtro
                    </Button>
                  }
                />
              }
            >
              <ul
                aria-label="Lista de personas"
                className="max-h-[34rem] space-y-2 overflow-y-auto pr-1"
              >
                {filteredPeople.map((person) => {
                  const isSelected = effectivePersonId === person.id;
                  const resolvedLocation = resolvePersonLocation(person);

                  return (
                    <li key={person.id}>
                      <button
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => selectPerson(person.id)}
                        className={cn(
                          "flex w-full cursor-pointer items-start gap-3 rounded-control border p-3 text-left motion-safe:transition-colors",
                          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary",
                          isSelected
                            ? "border-brand-primary bg-brand-primary text-brand-on"
                            : "border-separator bg-surface-elevated text-content-main hover:bg-surface-elevated",
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            "flex size-10 shrink-0 items-center justify-center rounded-full font-display text-xs font-bold",
                            isSelected
                              ? "bg-surface-elevated text-content-main"
                              : "bg-surface-elevated text-content-main",
                          )}
                        >
                          {getPersonInitials(person.name)}
                        </span>

                        <span className="min-w-0 flex-1">
                          <span className="flex items-center justify-between gap-2">
                            <span className="truncate font-semibold">{person.name}</span>
                            <span
                              className={cn(
                                "shrink-0 text-xs tabular-nums",
                                isSelected ? "text-brand-on/80" : "text-content-muted",
                              )}
                            >
                              #{person.id}
                            </span>
                          </span>
                          <span
                            className={cn(
                              "block truncate text-xs",
                              isSelected ? "text-brand-on/85" : "text-content-muted",
                            )}
                          >
                            @{person.username} · {person.email}
                          </span>
                          <span
                            className={cn(
                              "mt-1 inline-flex items-center gap-1 text-xs",
                              isSelected ? "text-brand-on/85" : "text-content-muted",
                            )}
                          >
                            <MapPin className="size-3 shrink-0" aria-hidden="true" />
                            <span className="truncate">{resolvedLocation.cityLabel}</span>
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </StateBoundary>
          </CardBody>
        </Card>
      </section>

      {/* Panel derecho: Perfil seleccionado + Clima/hora local + Publicaciones */}
      <section
        aria-label="Perfil y publicaciones de la persona seleccionada"
        className="lg:col-span-7 xl:col-span-8"
      >
        {effectivePersonId !== null ? (
          <PersonProfilePanel
            personId={effectivePersonId}
            onResetSelection={() => {
              if (onResetSelection) {
                onResetSelection();
              } else if (users[0]) {
                setLocalSelectedId(users[0].id);
              }
            }}
          />
        ) : usersQuery.isLoading ? (
          <ProfileSkeleton />
        ) : (
          <EmptyState
            title="Selecciona una persona"
            description="Elige cualquier perfil del directorio para ver su ubicación con clima simulado y sus publicaciones."
          />
        )}
      </section>
    </div>
  );
}
