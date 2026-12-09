import { z } from "zod";

/** Esquema Zod v4 para el bloque `current` de Open-Meteo. */
export const openMeteoCurrentSchema = z.object({
  time: z.string().min(1),
  temperature_2m: z.number(),
  apparent_temperature: z.number(),
  relative_humidity_2m: z.number(),
  wind_speed_10m: z.number(),
  weather_code: z.number(),
  is_day: z.union([z.literal(0), z.literal(1)]),
});

/** Esquema Zod v4 para el bloque `hourly` de Open-Meteo. */
export const openMeteoHourlySchema = z.object({
  time: z.array(z.string().min(1)),
  temperature_2m: z.array(z.number()),
  weather_code: z.array(z.number()),
  precipitation_probability: z.array(z.number().nullable()).optional(),
});

/** Esquema Zod v4 para la respuesta de `/v1/forecast` en Open-Meteo. */
export const openMeteoResponseSchema = z.object({
  latitude: z.number(),
  longitude: z.number(),
  timezone: z.string().min(1),
  current: openMeteoCurrentSchema,
  hourly: openMeteoHourlySchema,
});

/** Respuesta validada de Open-Meteo. */
export type OpenMeteoResponse = z.infer<typeof openMeteoResponseSchema>;
