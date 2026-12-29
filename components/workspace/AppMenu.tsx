"use client";

import { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  Moon,
  MoreHorizontal,
  RotateCcw,
  Sun,
  Trash2,
} from "lucide-react";

interface AppMenuProps {
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenOnboarding: () => void;
  onResetDemo: () => void;
  onClearAll: () => void;
}

export function AppMenu({
  isDark,
  onToggleTheme,
  onOpenOnboarding,
  onResetDemo,
  onClearAll,
}: AppMenuProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  const handleOpenOnboarding = () => {
    onOpenOnboarding();
    setMenuOpen(false);
  };

  const handleReset = () => {
    onResetDemo();
    setMenuOpen(false);
  };

  const handleClear = () => {
    onClearAll();
    setMenuOpen(false);
  };

  return (
    <div className="relative shrink-0">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setMenuOpen((prev) => !prev)}
        className="inline-flex h-11 w-11 items-center justify-center rounded-full text-muted transition hover:bg-surface-muted hover:text-ink active:scale-95 cursor-pointer"
        aria-label="Menu lainnya"
        aria-expanded={menuOpen}
        aria-haspopup="menu"
        aria-controls={menuOpen ? "app-menu-panel" : undefined}
      >
        <MoreHorizontal className="h-5 w-5" />
      </button>

      {menuOpen && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setMenuOpen(false)}
          />
          <div
            id="app-menu-panel"
            className="absolute right-0 z-20 mt-1.5 w-56 rounded-2xl border border-line bg-surface p-1.5 shadow-float"
          >
            <button
              type="button"
              role="switch"
              aria-checked={isDark}
              onClick={onToggleTheme}
              className="flex min-h-11 w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-label text-ink transition hover:bg-surface-muted cursor-pointer"
            >
              <span className="flex items-center gap-2">
                {isDark ? (
                  <Moon className="h-3.5 w-3.5 text-brand-400" />
                ) : (
                  <Sun className="h-3.5 w-3.5 text-warning" />
                )}
                <span>Mode gelap</span>
              </span>
              <span
                aria-hidden="true"
                className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-200 ${
                  isDark ? "bg-brand-600" : "bg-line-strong"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-card transition-transform duration-200 ${
                    isDark ? "translate-x-[19px]" : "translate-x-[3px]"
                  }`}
                />
              </span>
            </button>

            <div className="my-1 border-t border-line" />

            <button
              type="button"
              onClick={handleOpenOnboarding}
              className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-label text-ink transition hover:bg-surface-muted cursor-pointer"
            >
              <BookOpen className="h-3.5 w-3.5 text-muted" />
              Lihat panduan singkat
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-label text-ink transition hover:bg-surface-muted cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5 text-muted" />
              Muat data contoh
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-label text-danger transition hover:bg-danger-soft cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Hapus semua
            </button>
          </div>
        </>
      )}
    </div>
  );
}
