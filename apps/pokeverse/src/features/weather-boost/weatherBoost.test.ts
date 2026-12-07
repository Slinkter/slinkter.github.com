import { describe, expect, it } from "vitest";
import type { WeatherCondition } from "@portfolio/weather";
import {
  getWeatherBoostedTypes,
  getWeatherConditionLabel,
  isPokemonWeatherBoosted,
} from "./model/getWeatherBoostedTypes";

describe("features/weather-boost — Mapeo puro de clima a tipos Pokémon", () => {
  const cases: ReadonlyArray<readonly [WeatherCondition, readonly string[]]> = [
    ["clear", ["fire", "grass", "ground"]],
    ["rain", ["water", "electric", "bug"]],
    ["storm", ["water", "electric", "bug"]],
    ["cloudy", ["normal", "fairy"]],
    ["fog", ["ghost", "dark"]],
    ["wind", ["flying", "dragon", "psychic"]],
    ["snow", ["ice", "steel"]],
  ];

  it.each(cases)(
    "mapea la condición %s a los tipos potenciados %j",
    (condition, expected) => {
      expect(getWeatherBoostedTypes(condition)).toEqual(expected);
      expect(getWeatherBoostedTypes({ condition })).toEqual(expected);
      expect(getWeatherConditionLabel(condition).length).toBeGreaterThan(0);
    },
  );

  it("retorna lista vacía ante clima ausente y detecta correctamente si un Pokémon está potenciado", () => {
    expect(getWeatherBoostedTypes(null)).toEqual([]);
    expect(getWeatherBoostedTypes(undefined)).toEqual([]);

    const clearTypes = getWeatherBoostedTypes("clear");
    expect(isPokemonWeatherBoosted(["grass", "poison"], clearTypes)).toBe(true);
    expect(isPokemonWeatherBoosted(["water"], clearTypes)).toBe(false);
    expect(isPokemonWeatherBoosted(["fire"], [])).toBe(false);
  });
});
