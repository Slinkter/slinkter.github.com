import { useId, type FormEvent } from "react";
import { Search, Sparkles, X } from "lucide-react";
import { Button, Input, Spinner } from "@portfolio/ui";
import type { DeveloperSummary } from "@/entities/developer";
import { SUGGESTED_DEVELOPERS } from "../model/useGithubSearch";

/** Props de `GithubSearchBar`. */
export interface GithubSearchBarProps {
  inputValue: string;
  onInputChange: (value: string) => void;
  onSubmit: () => void;
  onClear: () => void;
  onSelectDeveloper: (username: string) => void;
  validationError: string | null;
  searchResults: DeveloperSummary[];
  isSearching: boolean;
  selectedUsername: string;
}

/** Barra de búsqueda de desarrolladores GitHub con debounce, validación regex y sugerencias rápidas. */
export function GithubSearchBar({
  inputValue,
  onInputChange,
  onSubmit,
  onClear,
  onSelectDeveloper,
  validationError,
  searchResults,
  isSearching,
  selectedUsername,
}: GithubSearchBarProps) {
  const inputId = useId();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit();
  };

  const trimmed = inputValue.trim();
  const showResultsList =
    trimmed.length >= 2 &&
    !validationError &&
    searchResults.length > 0 &&
    trimmed.toLowerCase() !== selectedUsername.toLowerCase();

  return (
    <div className="space-y-3">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-3 sm:flex-row sm:items-end"
      >
        <div className="relative flex-1">
          <Input
            id={inputId}
            type="search"
            label="Buscar desarrollador en GitHub"
            placeholder="Ej. slinkter, ada-demo…"
            value={inputValue}
            onChange={(event) => onInputChange(event.target.value)}
            error={validationError ?? undefined}
            hint="Sin token ni credenciales. Validamos el formato del usuario antes de consultar GitHub."
            autoComplete="off"
            spellCheck={false}
          />
          {inputValue.length > 0 && (
            <button
              type="button"
              onClick={onClear}
              aria-label="Limpiar búsqueda de desarrollador"
              className="absolute top-[2.15rem] right-2.5 inline-flex size-8 items-center justify-center rounded-control text-content-muted transition-colors hover:bg-surface-elevated hover:text-content-main"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <Button type="submit" variant="primary" className="sm:mb-5">
          <Search className="size-4" aria-hidden="true" />
          <span>Consultar perfil</span>
        </Button>
      </form>

      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1 text-xs font-medium text-content-muted">
          <Sparkles className="size-3.5 text-brand-primary" aria-hidden="true" />
          <span>Perfiles sugeridos:</span>
        </span>
        {SUGGESTED_DEVELOPERS.map((dev) => {
          const isSelected = selectedUsername.toLowerCase() === dev.toLowerCase();
          return (
            <button
              key={dev}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectDeveloper(dev)}
              className={`inline-flex min-h-9 cursor-pointer items-center rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                isSelected
                  ? "border-transparent bg-brand-primary text-brand-on"
                  : "border-separator bg-surface-elevated text-content-main hover:bg-surface-elevated"
              }`}
            >
              @{dev}
            </button>
          );
        })}
      </div>

      <div aria-live="polite" className="min-h-5">
        {isSearching && (
          <Spinner label="Buscando perfiles en GitHub…" />
        )}
        {!isSearching && showResultsList && (
          <p className="sr-only">
            Se encontraron {searchResults.length} perfiles coincidentes en GitHub.
          </p>
        )}
      </div>

      {showResultsList && (
        <ul
          aria-label="Resultados de búsqueda en GitHub"
          className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4"
        >
          {searchResults.map((dev) => (
            <li key={dev.id}>
              <button
                type="button"
                onClick={() => onSelectDeveloper(dev.login)}
                className="flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-control border border-separator bg-surface-elevated px-3 py-2 text-left transition-colors hover:bg-surface-elevated"
              >
                <img
                  src={dev.avatarUrl}
                  alt={`Avatar de ${dev.login}`}
                  width={36}
                  height={36}
                  className="size-9 shrink-0 rounded-full border border-separator bg-surface-elevated object-cover"
                />
                <span className="truncate text-sm font-medium text-content-main">
                  @{dev.login}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
