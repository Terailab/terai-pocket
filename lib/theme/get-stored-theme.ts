import { THEME_STORAGE_KEY } from "./theme-storage-key";
import type { ThemeMode } from "./theme-mode";

export function getStoredTheme(): ThemeMode {
  if (typeof window === "undefined") return "light";
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) === "dark"
      ? "dark"
      : "light";
  } catch {
    return "light";
  }
}
