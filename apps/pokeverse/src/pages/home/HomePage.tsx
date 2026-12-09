import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { isPokemonTypeName, type PokemonTypeName } from "@/entities/pokemon";
import {
  getWeatherBoostedTypes,
  WeatherBoostBanner,
} from "@/features/weather-boost";
import { PokemonCatalogWidget } from "@/widgets/pokemon-catalog";
import { usePokeVerseWeather } from "@/widgets/pokeverse-layout";

/** Página principal de PokeVerse: Pokédex conectada a los tipos potenciados por el clima. */
export function HomePage() {
  const weatherState = usePokeVerseWeather();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialParam = searchParams.get("type");
  const [activeTypes, setActiveTypes] = useState<readonly PokemonTypeName[]>(() =>
    initialParam && isPokemonTypeName(initialParam) ? [initialParam] : [],
  );

  const boostedTypes = getWeatherBoostedTypes(weatherState.weather);

  const syncQueryParam = (nextTypes: readonly PokemonTypeName[]) => {
    setActiveTypes(nextTypes);
    if (nextTypes.length === 1 && nextTypes[0]) {
      setSearchParams({ type: nextTypes[0] }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  const handleSelectType = (type: PokemonTypeName) => {
    const isOnlyActive = activeTypes.length === 1 && activeTypes[0] === type;
    syncQueryParam(isOnlyActive ? [] : [type]);
  };

  const handleSelectSingleType = (type: PokemonTypeName | null) => {
    syncQueryParam(type ? [type] : []);
  };

  const handleApplyBoostedTypes = (types: readonly PokemonTypeName[]) => {
    syncQueryParam([...types]);
  };

  const handleClearTypes = () => {
    syncQueryParam([]);
  };

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-content-main sm:text-4xl">
          Pokédex del Multiverso
        </h1>
        <p className="max-w-2xl text-sm text-content-muted sm:text-base">
          Explora Pokémon con caché LRU real, respaldo offline para Gen 1 y potenciadores dinámicos según el clima actual.
        </p>
      </header>

      <WeatherBoostBanner
        weatherState={weatherState}
        activeTypes={activeTypes}
        onSelectType={handleSelectType}
        onApplyBoostedTypes={handleApplyBoostedTypes}
        onClearFilter={handleClearTypes}
      />

      <PokemonCatalogWidget
        activeTypes={activeTypes}
        boostedTypes={boostedTypes}
        onSelectSingleType={handleSelectSingleType}
        onClearTypes={handleClearTypes}
      />
    </div>
  );
}
