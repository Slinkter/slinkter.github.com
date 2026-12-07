import { describe, expect, it } from "vitest";
import type { WeatherSnapshot } from "@portfolio/weather";
import { FALLBACK_PRODUCTS } from "@/entities/product";
import { getWeatherMerchandising } from "./model/weatherMerchandising";

function buildWeather(
  condition: WeatherSnapshot["condition"],
  temperatureC: number,
  conditionLabel: string,
): WeatherSnapshot {
  return {
    location: {
      latitude: -12.0464,
      longitude: -77.0428,
      label: "Lima, Perú",
      timezone: "America/Lima",
    },
    temperatureC,
    apparentTemperatureC: temperatureC,
    humidityPercent: 60,
    windSpeedKmh: condition === "wind" ? 42 : 12,
    weatherCode: 0,
    condition,
    conditionLabel,
    isDay: true,
    localTimeLabel: "14:00",
    timezone: "America/Lima",
    hourly: [],
  };
}

describe("getWeatherMerchandising", () => {
  it("recomienda gafas/fragancias y envío rápido cuando está soleado", () => {
    const result = getWeatherMerchandising(
      buildWeather("clear", 27, "Despejado"),
      FALLBACK_PRODUCTS,
    );

    expect(result.recommendedCategories).toContain("sunglasses");
    expect(result.recommendedCategories).toContain("fragrances");
    expect(result.shippingNotice.severity).toBe("success");
    expect(result.shippingNotice.hasDelayRisk).toBe(false);
    expect(result.recommendedProducts).toHaveLength(4);
    expect(result.recommendedProducts[0]?.category).toBe("sunglasses");
  });

  it("recomienda hogar/belleza y avisa posible demora 24 h en lluvia o tormenta", () => {
    const rainResult = getWeatherMerchandising(
      buildWeather("rain", 17, "Lluvia moderada"),
      FALLBACK_PRODUCTS,
    );
    expect(rainResult.recommendedCategories).toContain("home-decoration");
    expect(rainResult.recommendedCategories).toContain("beauty");
    expect(rainResult.shippingNotice.severity).toBe("warning");
    expect(rainResult.shippingNotice.hasDelayRisk).toBe(true);
    expect(rainResult.shippingNotice.message).toMatch(/24 h/i);

    const stormResult = getWeatherMerchandising(
      buildWeather("storm", 15, "Tormenta eléctrica"),
      FALLBACK_PRODUCTS,
    );
    expect(stormResult.shippingNotice.severity).toBe("warning");
    expect(stormResult.shippingNotice.hasDelayRisk).toBe(true);
  });

  it("adapta sugerencias para nieve/frío, viento, nublado y niebla", () => {
    const snowResult = getWeatherMerchandising(
      buildWeather("snow", 2, "Nieve ligera"),
      FALLBACK_PRODUCTS,
    );
    expect(snowResult.shippingNotice.hasDelayRisk).toBe(true);
    expect(snowResult.reasonBadge).toMatch(/frío/i);

    const windResult = getWeatherMerchandising(
      buildWeather("wind", 20, "Ventoso"),
      FALLBACK_PRODUCTS,
    );
    expect(windResult.shippingNotice.severity).toBe("success");
    expect(windResult.reasonBadge).toMatch(/ventoso/i);

    const cloudyResult = getWeatherMerchandising(
      buildWeather("cloudy", 19, "Nublado"),
      FALLBACK_PRODUCTS,
    );
    expect(cloudyResult.shippingNotice.severity).toBe("success");
    expect(cloudyResult.headline).toMatch(/nublado/i);

    const warmCloudyResult = getWeatherMerchandising(
      buildWeather("cloudy", 26, "Nublado"),
      FALLBACK_PRODUCTS,
    );
    expect(warmCloudyResult.headline).toMatch(/nublado/i);
    expect(warmCloudyResult.headline).not.toMatch(/soleado/i);
    expect(warmCloudyResult.reasonBadge).not.toMatch(/soleado/i);

    const fogResult = getWeatherMerchandising(
      buildWeather("fog", 16, "Niebla"),
      FALLBACK_PRODUCTS,
    );
    expect(fogResult.shippingNotice.hasDelayRisk).toBe(true);
  });

  it("degrada limpiamente cuando el clima es undefined sin bloquear la tienda", () => {
    const fallback = getWeatherMerchandising(undefined, FALLBACK_PRODUCTS);
    expect(fallback.condition).toBe("unknown");
    expect(fallback.shippingNotice.severity).toBe("neutral");
    expect(fallback.shippingNotice.hasDelayRisk).toBe(false);
    expect(fallback.recommendedProducts).toHaveLength(4);
  });
});
