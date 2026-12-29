import { THEME_STORAGE_KEY } from "./theme-storage-key";
import type { ThemeMode } from "./theme-mode";

export function applyTheme(mode: ThemeMode): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (mode === "dark") {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // Ignore storage errors in private/restricted browsers.
  }
}
