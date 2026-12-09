import { useCallback, useEffect, useState } from "react";

/** Tema de la interfaz. */
export type ThemeMode = "light" | "dark";

const STORAGE_KEY = "slinkter-portfolio-theme";
// Clave que usaba la portada original: se lee como respaldo para no perder la preferencia.
const LEGACY_STORAGE_KEY = "theme";

const resolveInitialTheme = (): ThemeMode => {
  if (typeof window === "undefined") return "light";
  try {
    const stored =
      window.localStorage.getItem(STORAGE_KEY) ?? window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (stored === "light" || stored === "dark") return stored;
  } catch {
    // storage unavailable
  }
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};

/** Gestiona el tema y lo recuerda; sin preferencia guardada usa la del sistema. */
export function useTheme() {
  const [theme, setTheme] = useState<ThemeMode>(resolveInitialTheme);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  return { theme, setTheme, toggleTheme };
}
