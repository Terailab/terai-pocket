"use client";

import type { SummarySnapshot } from "@/lib/schema";
import { AppMenu } from "./AppMenu";
import { SwapNav } from "./SwapNav";
import type { ActiveTab } from "./types";

interface TopHeaderProps {
  summary: SummarySnapshot;
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenOnboarding: () => void;
  onResetDemo: () => void;
  onClearAll: () => void;
}

export function TopHeader({
  summary,
  activeTab,
  onSelectTab,
  isDark,
  onToggleTheme,
  onOpenOnboarding,
  onResetDemo,
  onClearAll,
}: TopHeaderProps) {
  return (
    <header>
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <img src="/pockets-logo-v2.svg" alt="Pockets" className="h-10 w-10" />
          <div className="min-w-0">
            <span className="block truncate text-[15px] font-semibold leading-tight tracking-tight text-zinc-900 dark:text-zinc-100">
              Pockets
            </span>
            <span className="block truncate text-[11px] font-medium leading-tight text-zinc-500 dark:text-zinc-400">
              {summary.monthLabel}
            </span>
          </div>
        </div>

        <SwapNav
          activeTab={activeTab}
          onSelectTab={onSelectTab}
          draftCount={summary.draftCount}
          className="hidden sm:grid"
        />

        <AppMenu
          isDark={isDark}
          onToggleTheme={onToggleTheme}
          onOpenOnboarding={onOpenOnboarding}
          onResetDemo={onResetDemo}
          onClearAll={onClearAll}
        />
      </div>
    </header>
  );
}
