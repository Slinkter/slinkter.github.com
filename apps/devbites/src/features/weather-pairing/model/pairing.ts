import type { WeatherCondition, WeatherSnapshot } from "@portfolio/weather";
import type { RecipeSummary } from "@/entities/recipe";

/** Umbral térmico (°C) que separa postres frescos de postres horneados/reconfortantes. */
export const FRESH_DESSERT_THRESHOLD_C = 23;

const COZY_CONDITIONS = new Set<WeatherCondition>([
  "rain",
  "storm",
  "snow",
  "fog",
]);

/** Estilo de postre según el clima: fresco o reconfortante. */
export type WeatherPairingMode = "fresh" | "cozy";

/** Textos y términos de búsqueda que sugiere el clima. */
export interface WeatherPairingProfile {
  mode: WeatherPairingMode;
  badgeLabel: string;
  headline: string;
  description: string;
  suggestedQuery: string;
  suggestedQueries: readonly string[];
  keywords: readonly string[];
}

/** Datos del clima necesarios para sugerir un postre. */
export type WeatherPairingInput = Pick<
  WeatherSnapshot,
  "temperatureC" | "condition" | "conditionLabel" | "location"
>;

const FRESH_KEYWORDS = [
  "ice cream",
  "ice",
  "cheesecake",
  "tart",
  "mousse",
  "lemon",
  "berry",
  "fruit",
  "tiramisu",
  "pavlova",
  "sorbet",
  "meringue",
] as const;

const COZY_KEYWORDS = [
  "chocolate",
  "brownie",
  "cake",
  "crumble",
  "pie",
  "pudding",
  "apple",
  "cinnamon",
  "cookie",
  "fudge",
  "pancake",
] as const;

/**
 * Determina el perfil de maridaje de postres según temperatura y condición climática actual.
 * - `>= 23 °C` (sin lluvia, tormenta, nieve ni niebla) -> postres fríos/frescos (`ice cream` / `cheesecake`).
 * - `< 23 °C` o lluvia/tormenta/nieve/niebla -> postres horneados/reconfortantes (`chocolate` / `cake`).
 */
export function getDessertPairingForWeather(
  weather: WeatherPairingInput,
): WeatherPairingProfile {
  const roundedTemp = Math.round(weather.temperatureC);
  const city = weather.location.label;
  const conditionText = weather.conditionLabel.toLowerCase();

  const isCozyWeather =
    weather.temperatureC < FRESH_DESSERT_THRESHOLD_C ||
    COZY_CONDITIONS.has(weather.condition);

  if (!isCozyWeather) {
    return {
      mode: "fresh",
      badgeLabel: "Fresco y ligero",
      headline: "Postres fríos y refrescantes para hoy",
      description: `${roundedTemp} °C (${conditionText}) en ${city}: clima ideal para un postre fresco como helado o cheesecake.`,
      suggestedQuery: "cheesecake",
      suggestedQueries: ["ice cream", "cheesecake"],
      keywords: FRESH_KEYWORDS,
    };
  }

  return {
    mode: "cozy",
    badgeLabel: "Horneado y reconfortante",
    headline: "Postres horneados y reconfortantes para hoy",
    description: `${roundedTemp} °C (${conditionText}) en ${city}: momento perfecto para un postre cálido de chocolate o pastel horneado.`,
    suggestedQuery: "chocolate",
    suggestedQueries: ["chocolate", "cake"],
    keywords: COZY_KEYWORDS,
  };
}

/**
 * Selecciona de forma determinista el postre del catálogo que mejor coincide con el perfil climático.
 */
export function pickWeatherSuggestedRecipe(
  recipes: readonly RecipeSummary[],
  profile: WeatherPairingProfile,
): RecipeSummary | null {
  if (recipes.length === 0) return null;

  for (const keyword of profile.keywords) {
    const match = recipes.find((recipe) =>
      recipe.title.toLowerCase().includes(keyword),
    );
    if (match) return match;
  }

  // Fallback determinista para evitar respuestas vacías si no hubo coincidencia literal.
  const fallbackIndex = profile.mode === "fresh" ? 0 : recipes.length - 1;
  return recipes[fallbackIndex] ?? recipes[0] ?? null;
}
