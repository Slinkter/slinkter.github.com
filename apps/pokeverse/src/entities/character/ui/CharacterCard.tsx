import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, HelpCircle, MapPin, Skull } from "lucide-react";
import { Badge, Card, CardBody } from "@portfolio/ui";
import {
  getCharacterStatusLabel,
  getCharacterStatusTone,
  type CharacterStatus,
  type CharacterSummary,
} from "../model/types";

/** Props de `CharacterCard`. */
export interface CharacterCardProps {
  readonly character: CharacterSummary;
  readonly actionSlot?: ReactNode;
}

function StatusIcon({ status }: { status: CharacterStatus }) {
  switch (status) {
    case "Alive":
      return <CheckCircle2 className="size-3.5 shrink-0" aria-hidden="true" />;
    case "Dead":
      return <Skull className="size-3.5 shrink-0" aria-hidden="true" />;
    case "unknown":
      return <HelpCircle className="size-3.5 shrink-0" aria-hidden="true" />;
  }
}

/** Tarjeta de catálogo para un personaje del Multiverso con badge semántico accesible. */
export function CharacterCard({ character, actionSlot }: CharacterCardProps) {
  const statusLabel = getCharacterStatusLabel(character.status);
  const statusTone = getCharacterStatusTone(character.status);

  return (
    <Card className="group flex flex-col overflow-hidden transition-colors hover:border-content-muted">
      <div className="relative aspect-square w-full overflow-hidden bg-surface-elevated">
        {actionSlot ? (
          <div className="absolute top-2.5 right-2.5 z-10">{actionSlot}</div>
        ) : null}

        <Link
          to={`/character/${character.id}`}
          aria-label={`Ver detalles de ${character.name}`}
          className="block h-full w-full"
        >
          <img
            src={character.imageUrl}
            alt={`Retrato de ${character.name}`}
            loading="lazy"
            decoding="async"
            width={300}
            height={300}
            className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105"
          />
        </Link>
      </div>

      <CardBody className="flex flex-1 flex-col gap-2.5 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={statusTone}>
            <StatusIcon status={character.status} />
            <span>{statusLabel}</span>
          </Badge>
          <span className="text-xs font-medium text-content-muted">{character.species}</span>
        </div>

        <h3 className="text-base font-semibold text-content-main">
          <Link
            to={`/character/${character.id}`}
            className="hover:text-brand-primary hover:underline"
          >
            {character.name}
          </Link>
        </h3>

        <p className="mt-auto flex items-center gap-1.5 text-xs text-content-muted">
          <MapPin className="size-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
          <span className="truncate">{character.locationName}</span>
        </p>
      </CardBody>
    </Card>
  );
}
