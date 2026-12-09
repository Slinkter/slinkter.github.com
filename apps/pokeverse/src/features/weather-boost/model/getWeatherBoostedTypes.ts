import type { WeatherCondition, WeatherSnapshot } from "@portfolio/weather";
import type { PokemonTypeName } from "@/entities/pokemon";

const WEATHER_BOOST_MAP: Readonly<Record<WeatherCondition, readonly PokemonTypeName[]>> = {
  clear: ["fire", "grass", "ground"],
  rain: ["water", "electric", "bug"],
  storm: ["water", "electric", "bug"],
  cloudy: ["normal", "fairy"],
  fog: ["ghost", "dark"],
  wind: ["flying", "dragon", "psychic"],
  snow: ["ice", "steel"],
};

const CONDITION_LABEL_MAP: Readonly<Record<WeatherCondition, string>> = {
  clear: "Despejado",
  rain: "Lluvia",
  storm: "Tormenta",
  cloudy: "Nublado",
  fog: "Niebla",
  wind: "Viento",
  snow: "Nieve",
};

/** Condición o lectura del clima; admite que aún no exista. */
export type WeatherBoostInput =
  | WeatherCondition
  | Pick<WeatherSnapshot, "condition">
  | null
  | undefined;

/**
 * Función pura y determinista que retorna los tipos Pokémon potenciados según el clima actual.
 */
export function getWeatherBoostedTypes(
  weather: WeatherBoostInput,
): readonly PokemonTypeName[] {
  if (!weather) return [];
  const condition: WeatherCondition =
    typeof weather === "string" ? weather : weather.condition;
  return WEATHER_BOOST_MAP[condition];
}

/** Determina si al menos uno de los tipos del Pokémon coincide con los tipos potenciados. */
export function isPokemonWeatherBoosted(
  pokemonTypes: readonly PokemonTypeName[],
  boostedTypes: readonly PokemonTypeName[],
): boolean {
  if (boostedTypes.length === 0) return false;
  return pokemonTypes.some((pokemonType) => boostedTypes.includes(pokemonType));
}

/** Retorna la etiqueta legible en español de una condición climática semántica. */
export function getWeatherConditionLabel(condition: WeatherCondition): string {
  return CONDITION_LABEL_MAP[condition];
}
