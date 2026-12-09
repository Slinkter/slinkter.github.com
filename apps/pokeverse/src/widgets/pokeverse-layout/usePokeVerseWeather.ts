import { useOutletContext } from "react-router-dom";
import type { VisitorWeatherState } from "@portfolio/weather";

/** Lee el estado compartido de clima provisto por `PokeVerseLayout` vía `Outlet`. */
export function usePokeVerseWeather(): VisitorWeatherState {
  return useOutletContext<VisitorWeatherState>();
}
