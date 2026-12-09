import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Badge, Card, CardBody } from "@portfolio/ui";
import {
  formatPokemonId,
  formatPokemonName,
  getPokemonTypeTone,
  POKEMON_TYPE_LABELS,
  type PokemonSummary,
} from "../model/types";

/** Props de `PokemonCard`. */
export interface PokemonCardProps {
  readonly pokemon: PokemonSummary;
  readonly boostBadge?: ReactNode;
  readonly actionSlot?: ReactNode;
}

/** Tarjeta accesible de catálogo para un Pokémon, desacoplada de features superiores. */
export function PokemonCard({ pokemon, boostBadge, actionSlot }: PokemonCardProps) {
  const displayName = formatPokemonName(pokemon.name);
  const formattedId = formatPokemonId(pokemon.id);

  return (
    <Card className="group flex flex-col overflow-hidden transition-colors hover:border-content-muted">
      <div className="relative flex aspect-4/3 items-center justify-center bg-surface-elevated p-4">
        <span className="absolute top-3 left-3 rounded-full bg-surface-elevated/90 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-content-muted">
          {formattedId}
        </span>

        {actionSlot ? (
          <div className="absolute top-2.5 right-2.5 z-10">{actionSlot}</div>
        ) : null}

        <Link
          to={`/pokemon/${pokemon.id}`}
          aria-label={`Ver detalles de ${displayName} (${formattedId})`}
          className="flex h-full w-full items-center justify-center rounded-control"
        >
          <img
            src={pokemon.spriteUrl}
            alt={`Ilustración oficial de ${displayName}`}
            loading="lazy"
            decoding="async"
            width={160}
            height={160}
            className="h-32 w-32 object-contain motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105"
          />
        </Link>
      </div>

      <CardBody className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base font-semibold text-content-main">
            <Link
              to={`/pokemon/${pokemon.id}`}
              className="hover:text-brand-primary hover:underline"
            >
              {displayName}
            </Link>
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {pokemon.types.map((typeName) => (
            <Badge key={typeName} tone={getPokemonTypeTone(typeName)}>
              {POKEMON_TYPE_LABELS[typeName]}
            </Badge>
          ))}
        </div>

        {boostBadge ? <div className="mt-auto pt-1">{boostBadge}</div> : null}
      </CardBody>
    </Card>
  );
}
