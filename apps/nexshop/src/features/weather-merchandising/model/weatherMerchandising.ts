import type { WeatherCondition, WeatherSnapshot } from "@portfolio/weather";
import type { Product } from "@/entities/product";

/** Gravedad del aviso de envío. */
export type ShippingNoticeSeverity = "success" | "warning" | "neutral";

/** Aviso logístico de envío adaptado a las condiciones meteorológicas actuales. */
export interface ShippingWeatherNoticeInfo {
  severity: ShippingNoticeSeverity;
  title: string;
  message: string;
  estimatedWindow: string;
  hasDelayRisk: boolean;
}

/** Resultado completo del motor puro de merchandising climático. */
export interface WeatherMerchandisingResult {
  condition: WeatherCondition | "unknown";
  headline: string;
  subtitle: string;
  reasonBadge: string;
  recommendedCategories: readonly string[];
  keywords: readonly string[];
  shippingNotice: ShippingWeatherNoticeInfo;
  recommendedProducts: Product[];
}

interface MerchandisingProfile {
  headline: string;
  subtitle: string;
  reasonBadge: string;
  categories: readonly string[];
  keywords: readonly string[];
}

const SUNNY_WARM_PROFILE: MerchandisingProfile = {
  headline: "Día soleado y cálido: esenciales frescos y protección",
  subtitle:
    "Seleccionamos gafas, fragancias ligeras y prendas transpirables para disfrutar el sol.",
  reasonBadge: "Ideal para día soleado",
  categories: [
    "sunglasses",
    "fragrances",
    "mens-shirts",
    "womens-dresses",
    "skin-care",
  ],
  keywords: ["sol", "sun", "uv", "gafas", "verano", "perfum", "lino", "fresco"],
};

const RAIN_STORM_PROFILE: MerchandisingProfile = {
  headline: "Clima lluvioso: confort en casa y cuidado esencial",
  subtitle:
    "Aprovecha el día en interiores con básicos para el hogar, abrigo ligero y cuidado personal.",
  reasonBadge: "Ideal para día lluvioso",
  categories: [
    "home-decoration",
    "furniture",
    "beauty",
    "skin-care",
    "groceries",
    "laptops",
  ],
  keywords: ["hogar", "home", "abrigo", "lluvia", "hidrat", "sofa", "cafe"],
};

const COLD_SNOW_PROFILE: MerchandisingProfile = {
  headline: "Ambiente frío: calidez para tu hogar y rutina de piel",
  subtitle:
    "Productos pensados para mantener confort térmico y proteger tu piel frente al frío.",
  reasonBadge: "Recomendado para clima frío",
  categories: [
    "home-decoration",
    "furniture",
    "skin-care",
    "beauty",
    "groceries",
  ],
  keywords: ["frio", "calido", "abrigo", "hidrat", "hogar", "aroma"],
};

const WINDY_PROFILE: MerchandisingProfile = {
  headline: "Jornada ventosa: esenciales urbanos y protección ligera",
  subtitle:
    "Opciones versátiles de cuidado personal, gafas y moda práctica para días con viento.",
  reasonBadge: "Práctico para clima ventoso",
  categories: [
    "sunglasses",
    "skin-care",
    "mens-shirts",
    "fragrances",
    "beauty",
  ],
  keywords: ["viento", "gafas", "hidrat", "camisa", "fragancia"],
};

const CLOUDY_FOG_PROFILE: MerchandisingProfile = {
  headline: "Cielo nublado: esenciales versátiles para tu día",
  subtitle:
    "Descubre artículos de cuidado diario, tecnología y detalles para tu espacio.",
  reasonBadge: "Destacado para hoy",
  categories: [
    "beauty",
    "fragrances",
    "home-decoration",
    "smartphones",
    "groceries",
  ],
  keywords: ["nublado", "hogar", "beauty", "serum", "tecnologia"],
};

const FALLBACK_PROFILE: MerchandisingProfile = {
  headline: "Selección destacada de temporada en NexShop",
  subtitle:
    "Explora los productos mejor valorados del catálogo con despacho garantizado.",
  reasonBadge: "Mejor valorado",
  categories: ["sunglasses", "fragrances", "beauty", "home-decoration"],
  keywords: [],
};

const ADVERSE_SHIPPING_CONDITIONS: ReadonlySet<WeatherCondition> = new Set([
  "rain",
  "storm",
  "snow",
  "fog",
]);

function buildShippingNotice(
  weather: WeatherSnapshot | undefined,
): ShippingWeatherNoticeInfo {
  if (!weather) {
    return {
      severity: "neutral",
      title: "Envío estándar estimado (24–48 h)",
      message:
        "Despacho regular a todo el país. Envío gratis automático en compras desde $50.",
      estimatedWindow: "24–48 h",
      hasDelayRisk: false,
    };
  }

  if (ADVERSE_SHIPPING_CONDITIONS.has(weather.condition)) {
    const label = weather.conditionLabel.toLowerCase();
    return {
      severity: "warning",
      title: "Posible demora de 24 h por clima",
      message: `Clima actual (${label}) en ${weather.location.label}: el envío estándar podría demorar hasta 24 h adicionales.`,
      estimatedWindow: "48–72 h",
      hasDelayRisk: true,
    };
  }

  return {
    severity: "success",
    title: "Envío estándar rápido disponible (24–48 h)",
    message: `Condiciones favorables (${weather.conditionLabel.toLowerCase()}) en ${weather.location.label} para despacho rápido.`,
    estimatedWindow: "24–48 h",
    hasDelayRisk: false,
  };
}

function selectProfile(
  weather: WeatherSnapshot | undefined,
): MerchandisingProfile {
  if (!weather) {
    return FALLBACK_PROFILE;
  }

  if (weather.condition === "rain" || weather.condition === "storm") {
    return RAIN_STORM_PROFILE;
  }

  if (weather.condition === "snow" || weather.temperatureC <= 14) {
    return COLD_SNOW_PROFILE;
  }

  if (weather.condition === "clear") {
    return SUNNY_WARM_PROFILE;
  }

  if (weather.condition === "wind") {
    return WINDY_PROFILE;
  }

  return CLOUDY_FOG_PROFILE;
}

function scoreProductForProfile(
  product: Product,
  profile: MerchandisingProfile,
): number {
  let score = 0;
  const catIndex = profile.categories.indexOf(product.category.toLowerCase());
  if (catIndex >= 0) {
    score += 20 - catIndex * 2;
  }

  const haystack =
    `${product.title} ${product.description} ${product.tags.join(" ")}`.toLowerCase();

  for (const keyword of profile.keywords) {
    if (haystack.includes(keyword)) {
      score += 4;
    }
  }

  return score;
}

/**
 * Función pura que transforma la instantánea climática de `@portfolio/weather`
 * en categorías recomendadas, hasta 4 productos sugeridos del catálogo activo
 * y un aviso logístico dinámico de envío.
 */
export function getWeatherMerchandising(
  weather: WeatherSnapshot | undefined,
  products: readonly Product[] = [],
  limit = 4,
): WeatherMerchandisingResult {
  const profile = selectProfile(weather);
  const shippingNotice = buildShippingNotice(weather);
  const activeWithStock = products.filter(
    (product) => product.active && product.stock > 0,
  );

  const ranked = [...activeWithStock].sort((a, b) => {
    const scoreDiff =
      scoreProductForProfile(b, profile) - scoreProductForProfile(a, profile);
    if (scoreDiff !== 0) return scoreDiff;
    return b.rating - a.rating;
  });

  return {
    condition: weather?.condition ?? "unknown",
    headline: profile.headline,
    subtitle: profile.subtitle,
    reasonBadge: profile.reasonBadge,
    recommendedCategories: profile.categories,
    keywords: profile.keywords,
    shippingNotice,
    recommendedProducts: ranked.slice(0, Math.max(0, limit)),
  };
}
