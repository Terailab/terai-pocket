"use client";

import type { SummarySnapshot } from "@/lib/schema";
import { AppMenu } from "./AppMenu";
import { SwapNav } from "./SwapNav";
import type { ActiveTab } from "./types";

function PocketsBrandMark() {
  return (
    <span
      role="img"
      aria-label="Pockets"
      data-app-logo
      className="app-logo flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] border border-line-strong bg-background text-ink sm:h-10 sm:w-10"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 512 512"
        fill="none"
        className="h-[22px] w-[22px] sm:h-6 sm:w-6"
      >
        <path
          d="M 198 256 L 284.2 256 A 74.8 74.8 0 1 0 231.3 128.3 L 131.4 228.1 A 27.3 27.3 0 0 0 123.4 247.4 L 123.4 273.1 A 132.6 132.6 0 0 0 388.6 273.1 L 388.6 256"
          stroke="currentColor"
          strokeWidth="38"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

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
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-2 px-3.5 sm:gap-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <PocketsBrandMark />
          <div className="hidden min-w-0 sm:block">
            <span className="block truncate text-base font-semibold leading-tight tracking-tight text-ink">
              Pockets
            </span>
            <span className="block truncate text-caption font-medium leading-tight text-muted">
              {summary.monthLabel}
            </span>
          </div>
        </div>

        <SwapNav
          activeTab={activeTab}
          onSelectTab={onSelectTab}
          draftCount={summary.draftCount}
          className="shrink-0"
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
