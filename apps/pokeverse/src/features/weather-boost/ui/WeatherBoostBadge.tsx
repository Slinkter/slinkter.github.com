import { Sparkles } from "lucide-react";
import { Badge } from "@portfolio/ui";

/** Props de `WeatherBoostBadge`. */
export interface WeatherBoostBadgeProps {
  readonly label?: string;
}

/** Indicador compacto para señalar que un Pokémon está potenciado por el clima actual. */
export function WeatherBoostBadge({
  label = "Potenciado por clima",
}: WeatherBoostBadgeProps) {
  return (
    <Badge tone="accent" className="gap-1">
      <Sparkles className="size-3 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </Badge>
  );
}
