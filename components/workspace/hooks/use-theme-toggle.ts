"use client";

import { useState } from "react";
import { applyTheme, getStoredTheme, type ThemeMode } from "@/lib/theme";

export function useThemeToggle() {
  const [theme, setTheme] = useState<ThemeMode>(() => getStoredTheme());
  const isDark = theme === "dark";

  const handleToggleTheme = () => {
    const next: ThemeMode = theme === "dark" ? "light" : "dark";
    setTheme(next);
    applyTheme(next);
  };

  return { theme, isDark, handleToggleTheme };
}
