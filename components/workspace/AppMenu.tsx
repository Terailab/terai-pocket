"use client";

import { useState } from "react";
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
        type="button"
        onClick={() => setMenuOpen((prev) => !prev)}
        className="inline-flex h-9 w-9 items-center justify-center rounded-full text-zinc-500 transition hover:bg-zinc-200/60 hover:text-zinc-900 active:scale-95 cursor-pointer sm:h-10 sm:w-10 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
        aria-label="Menu lainnya"
        aria-expanded={menuOpen}
      >
        <MoreHorizontal className="h-5 w-5" />
      </button>

      {menuOpen && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setMenuOpen(false)}
          />
          <div className="absolute right-0 z-20 mt-1.5 w-56 rounded-xl border border-zinc-200 bg-white p-1.5 shadow-lg dark:border-zinc-800 dark:bg-[#18181f] dark:shadow-black/40">
            <button
              type="button"
              role="switch"
              aria-checked={isDark}
              onClick={onToggleTheme}
              className="flex min-h-[42px] w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-[13px] text-zinc-700 transition hover:bg-zinc-50 cursor-pointer dark:text-zinc-200 dark:hover:bg-zinc-800/80"
            >
              <span className="flex items-center gap-2">
                {isDark ? (
                  <Moon className="h-3.5 w-3.5 text-[#9f91ff]" />
                ) : (
                  <Sun className="h-3.5 w-3.5 text-amber-500" />
                )}
                <span>Mode gelap</span>
              </span>
              <span
                aria-hidden="true"
                className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-200 ${
                  isDark ? "bg-brand-600" : "bg-zinc-300"
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform duration-200 ${
                    isDark ? "translate-x-[19px]" : "translate-x-[3px]"
                  }`}
                />
              </span>
            </button>

            <div className="my-1 border-t border-zinc-100 dark:border-zinc-800" />

            <button
              type="button"
              onClick={handleOpenOnboarding}
              className="flex min-h-[40px] w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[13px] text-zinc-700 transition hover:bg-zinc-50 cursor-pointer dark:text-zinc-200 dark:hover:bg-zinc-800/80"
            >
              <BookOpen className="h-3.5 w-3.5 text-zinc-500 dark:text-zinc-400" />
              Lihat panduan singkat
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="flex min-h-[40px] w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[13px] text-zinc-700 transition hover:bg-zinc-50 cursor-pointer dark:text-zinc-200 dark:hover:bg-zinc-800/80"
            >
              <RotateCcw className="h-3.5 w-3.5 text-zinc-500 dark:text-zinc-400" />
              Muat data contoh
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="flex min-h-[40px] w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[13px] text-rose-600 transition hover:bg-rose-50 cursor-pointer dark:text-rose-400 dark:hover:bg-rose-500/15"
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
